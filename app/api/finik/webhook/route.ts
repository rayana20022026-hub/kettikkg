// app/api/finik/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  verifyFinikWebhook,
  isTimestampValid,
  FINIK_TOP_UP_AMOUNT,
  type FinikWebhookData,
} from "@/lib/finik";
import { prisma } from "@/lib/prisma";

type Meta = {
  userId?:    string;
  workId?:    string;
  bookingId?: string | null;
  paymentId?: string;
  amount?:    number;
};

function parseMeta(raw: unknown): Meta {
  try {
    const src = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (typeof src !== "object" || src === null) return {};
    const m = src as Record<string, unknown>;
    return {
      userId:    typeof m.userId    === "string" ? m.userId    : undefined,
      workId:    typeof m.workId    === "string" ? m.workId    : undefined,
      bookingId: typeof m.bookingId === "string" ? m.bookingId : null,
      paymentId: typeof m.paymentId === "string" ? m.paymentId : undefined,
      amount:    typeof m.amount    === "number"  ? m.amount    : undefined,
    };
  } catch {
    return {};
  }
}

export async function POST(request: NextRequest) {
  try {
    // ── 1. Headers ──────────────────────────────────────────────────────────
    const signature = request.headers.get("signature");
    const timestamp = request.headers.get("x-api-timestamp");
    const host      = request.headers.get("host") || "";

    if (!signature || !timestamp) {
      console.error("[finik/webhook] Missing signature or timestamp");
      return NextResponse.json({ error: "Missing headers" }, { status: 400 });
    }

    // ── 2. Replay-attack guard ───────────────────────────────────────────────
    if (!isTimestampValid(timestamp)) {
      console.error("[finik/webhook] Timestamp invalid/expired");
      return NextResponse.json({ error: "Invalid timestamp" }, { status: 400 });
    }

    // ── 3. Body ──────────────────────────────────────────────────────────────
    const body = (await request.json()) as FinikWebhookData;

    // ── 4. Signature verification ────────────────────────────────────────────
    const isValid = await verifyFinikWebhook(
      signature,
      timestamp,
      body as unknown as Record<string, unknown>,
      { host },
      "/api/finik/webhook",
    );

    if (!isValid) {
      console.error("[finik/webhook] Invalid signature");
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
      console.warn("[finik/webhook] Signature check bypassed in dev/beta");
    }

    // ── 5. Parse metadata ────────────────────────────────────────────────────
    const meta = parseMeta(body.data?.metadata);
    const succeeded =
      body.status === "SUCCEEDED" || body.status === "succeeded";

    if (!succeeded) {
      const userId    = meta.userId;
      const bookingId = meta.bookingId;
      console.error(
        `[finik/webhook] Payment failed — userId: ${userId}, bookingId: ${bookingId}, txn: ${body.transactionId}`,
      );
      return NextResponse.json({ success: true });
    }

    // ── 6a. BOOKING payment ──────────────────────────────────────────────────
    if (meta.bookingId) {
      const bookingId = meta.bookingId;

      await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
          where:   { id: bookingId },
          include: { trip: true },
        });

        if (!booking) {
          throw new Error(`[finik/webhook] Booking not found: ${bookingId}`);
        }

        // Idempotency: already processed
        if (booking.status === "PAID") return;

        if (booking.status !== "APPROVED_FOR_PAYMENT") {
          throw new Error(
            `[finik/webhook] Booking ${bookingId} in unexpected status: ${booking.status}`,
          );
        }

        const total          = booking.totalPrice;
        const platformShare  = Math.floor(total * 0.10);
        const driverShare    = total - platformShare; // 90%

        // Mark booking PAID
        await tx.booking.update({
          where: { id: bookingId },
          data: {
            status:       "PAID",
            finikTxId:    body.transactionId,
            finikPaymentId: meta.paymentId ?? null,
          },
        });

        // Decrement available seats on the trip
        await tx.trip.update({
          where: { id: booking.tripId },
          data:  { availableSeats: { decrement: booking.seatsCount } },
        });

        // Record the split
        await tx.payment.create({
          data: {
            bookingId,
            totalAmount:   total,
            platformShare,
            driverShare,
            finikTxId: body.transactionId,
          },
        });

        console.log(
          `[finik/webhook] Booking PAID — id: ${bookingId} | total: ${total} | ` +
          `platform: ${platformShare} | driver: ${driverShare} | txn: ${body.transactionId}`,
        );
      });

      return NextResponse.json({ success: true });
    }

    // ── 6b. BALANCE top-up (BalanceTopUp component) ──────────────────────────
    const userId = meta.userId;
    if (!userId) {
      console.error("[finik/webhook] Missing userId in metadata");
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const topUpAmount = meta.amount ?? FINIK_TOP_UP_AMOUNT;
    await prisma.user.update({
      where: { id: userId },
      data:  { balance: { increment: topUpAmount } },
    });

    console.log(
      `[finik/webhook] Balance topped up — userId: ${userId} | amount: ${topUpAmount} | txn: ${body.transactionId}`,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[finik/webhook] Internal error:", error);
    return NextResponse.json(
      {
        error:   "Internal server error",
        details: error instanceof Error ? error.message : "Unknown",
      },
      { status: 500 },
    );
  }
}
