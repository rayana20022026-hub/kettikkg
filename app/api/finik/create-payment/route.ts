// app/api/finik/create-payment/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createFinikPayment, FINIK_TOP_UP_AMOUNT } from "@/lib/finik";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

type RequestBody = {
  lang?:      string;
  bookingId?: string; // present when paying for a trip booking
};

/**
 * POST /api/finik/create-payment
 *
 * Two modes:
 *   1. bookingId present → passenger pays for an approved booking
 *   2. no bookingId       → driver tops up balance (5 сом)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body      = (await request.json()) as RequestBody;
    const lang      = typeof body.lang      === "string" ? body.lang      : "ru";
    const bookingId = typeof body.bookingId === "string" ? body.bookingId : null;

    // ── Mode 1: booking payment ──────────────────────────────────────────────
    if (bookingId) {
      if (session.role !== "PASSENGER") {
        return NextResponse.json({ error: "Only passengers can pay for bookings" }, { status: 403 });
      }

      const booking = await prisma.booking.findUnique({
        where:   { id: bookingId },
        include: { trip: true },
      });

      if (!booking) {
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }
      if (booking.passengerId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (booking.status !== "APPROVED_FOR_PAYMENT") {
        return NextResponse.json(
          { error: `Booking is not approved for payment (status: ${booking.status})` },
          { status: 400 },
        );
      }

      const route = `${booking.trip.fromCity} → ${booking.trip.toCity}`;

      // TEST MODE: when FINIK_TEST_AMOUNT is set, charge that amount instead
      const testAmount = process.env.FINIK_TEST_AMOUNT ? parseInt(process.env.FINIK_TEST_AMOUNT, 10) : null;
      const chargeAmount = testAmount && testAmount > 0 ? testAmount : booking.totalPrice;

      const paymentUrl = await createFinikPayment({
        amount:    chargeAmount,
        workId:    bookingId,
        workTopic: `Оплата поездки ${route}`,
        userId:    session.userId,
        bookingId,
        lang,
      });

      // Store the Finik paymentId reference on the booking
      await prisma.booking.update({
        where: { id: bookingId },
        data:  { finikPaymentId: paymentUrl }, // store URL as ref until webhook confirms
      });

      return NextResponse.json({
        success:    true,
        paymentUrl,
        amount:     chargeAmount,
        bookingId,
      });
    }

    // ── Mode 2: balance top-up ───────────────────────────────────────────────
    if (session.role !== "DRIVER") {
      return NextResponse.json({ error: "Only drivers can top up balance" }, { status: 403 });
    }

    const paymentUrl = await createFinikPayment({
      amount:    FINIK_TOP_UP_AMOUNT,
      workId:    session.userId,
      workTopic: "Пополнение баланса GETTIK",
      userId:    session.userId,
      lang,
    });

    return NextResponse.json({
      success:    true,
      paymentUrl,
      amount:     FINIK_TOP_UP_AMOUNT,
    });
  } catch (error) {
    console.error("[finik/create-payment] Error:", error);
    return NextResponse.json(
      {
        error:   "Failed to create payment",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
