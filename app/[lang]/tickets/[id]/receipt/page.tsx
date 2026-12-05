import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ReceiptClient } from "@/components/ReceiptClient";
import type { Prisma } from "@prisma/client";

export const instant = false;

type BookingFull = Prisma.BookingGetPayload<{
  include: {
    trip: { include: { driver: true } };
    payment: true;
  };
}>;

const copy = {
  ru: { notFound: "Бронь не найдена." },
  kg: { notFound: "Брондоо табылган жок." },
  en: { notFound: "Booking not found." },
};

export default async function ReceiptPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; id: string }>;
  searchParams: Promise<{ status?: string; paymentId?: string }>;
}) {
  const { lang, id } = await params;
  const sp = await searchParams;
  if (!hasLocale(lang)) notFound();
  const locale = lang as Locale;
  const c = copy[locale];

  const session = await getSession();
  if (!session) {
    redirect(
      `/${lang}/auth?mode=login&open=1&next=${encodeURIComponent(`/${lang}/tickets/${id}/receipt`)}`,
    );
  }

  let booking: BookingFull | null = null;
  try {
    booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        trip: { include: { driver: true } },
        payment: true,
      },
    });
  } catch (err) {
    console.error("[receipt] DB error:", err);
    return (
      <main className="flex min-h-[calc(100vh-70px)] items-center justify-center px-4">
        <p className="text-[var(--muted)]">{c.notFound}</p>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="flex min-h-[calc(100vh-70px)] items-center justify-center px-4">
        <p className="text-[var(--muted)]">{c.notFound}</p>
      </main>
    );
  }

  if (booking.passengerId !== session.userId) {
    redirect(`/${lang}/my-tickets`);
  }

  // Finik redirects here with ?status=succeeded before the webhook arrives.
  // Mark the booking PAID immediately so the receipt shows without polling delay.
  const finikSaysSucceeded = sp?.status === "succeeded" || sp?.status === "SUCCEEDED";

  if (
    finikSaysSucceeded &&
    (booking.status === "APPROVED_FOR_PAYMENT" || booking.status === "PENDING_DRIVER")
  ) {
    try {
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: "PAID",
          finikTxId: sp?.paymentId ?? null,
          finikPaymentId: sp?.paymentId ?? null,
        },
      });
      // Decrement available seats if not already done
      await prisma.trip.update({
        where: { id: booking.tripId },
        data: { availableSeats: { decrement: booking.seatsCount } },
      }).catch(() => { /* idempotent — ignore if already decremented */ });

      // Re-fetch with updated status
      booking = await prisma.booking.findUnique({
        where: { id },
        include: { trip: { include: { driver: true } }, payment: true },
      });
    } catch (err) {
      console.error("[receipt] Failed to mark PAID from redirect:", err);
    }
  }

  if (!booking) {
    return (
      <main className="flex min-h-[calc(100vh-70px)] items-center justify-center px-4">
        <p className="text-[var(--muted)]">{c.notFound}</p>
      </main>
    );
  }

  const isPaid = booking.status === "PAID" || booking.status === "CONFIRMED";
  const awaitingWebhook = booking.status === "APPROVED_FOR_PAYMENT";

  // Only allow receipt view for paid or awaiting-webhook bookings
  if (!isPaid && !awaitingWebhook) {
    redirect(`/${lang}/my-tickets`);
  }

  // Generate QR server-side when already paid
  let qrSvg = "";
  if (isPaid) {
    try {
      qrSvg = await QRCode.toString(
        `GETTIK:${booking.ticketCode}:${booking.passengerId}:${booking.tripId}`,
        { type: "svg", width: 180, margin: 1 },
      );
    } catch (err) {
      console.error("[receipt] QR generation failed:", err);
    }
  }

  let seats: number[] = [];
  try { seats = JSON.parse(booking.seatNumbers) as number[]; } catch { seats = []; }

  const paidAt = booking.payment?.createdAt ?? booking.createdAt;

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <ReceiptClient
        locale={locale}
        bookingId={booking.id}
        ticketCode={booking.ticketCode}
        route={`${booking.trip.fromCity} → ${booking.trip.toCity}`}
        date={booking.trip.date}
        departureTime={booking.trip.departureTime}
        seats={seats}
        passengerName={session.fullName}
        passengerPhone={session.phone ?? ""}
        driverPhone={booking.trip.driver.phone}
        carModel={booking.trip.driver.carModel}
        carNumber={booking.trip.driver.carNumber}
        totalPrice={booking.totalPrice}
        finikTxId={booking.finikTxId ?? booking.payment?.finikTxId ?? sp?.paymentId ?? null}
        paidAt={paidAt.toISOString()}
        qrSvg={qrSvg}
        initialStatus={booking.status}
      />
    </main>
  );
}
