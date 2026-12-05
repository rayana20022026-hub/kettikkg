"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// ─────────────────────────────────────────────────────────────────────────────
// Driver: add balance (legacy top-up via fixed buttons)
// ─────────────────────────────────────────────────────────────────────────────
export async function addDriverBalance(formData: FormData) {
  const session = await getSession();
  const lang    = String(formData.get("lang") || "kg");
  const amount  = Number(formData.get("amount"));
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);
  if (![500, 1000, 2000].includes(amount)) redirect(`/${lang}/create-trip?error=balance`);
  await prisma.user.update({
    where: { id: session.userId },
    data:  { balance: { increment: amount } },
  });
  revalidatePath(`/${lang}/create-trip`);
  revalidatePath(`/${lang}/driver-trips`);
  redirect(`/${lang}/create-trip`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Driver: create a trip
// ─────────────────────────────────────────────────────────────────────────────
export async function createTrip(formData: FormData) {
  const session = await getSession();
  const lang    = String(formData.get("lang") || "ru");
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);

  const driver = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!driver || driver.role !== "DRIVER") redirect(`/${lang}/auth`);
  if (!driver.verified)   redirect(`/${lang}/create-trip?error=approval`);
  if (driver.balance <= 0) redirect(`/${lang}/create-trip?error=balance`);

  const fromCity      = String(formData.get("fromCity")      || "").trim();
  const toCity        = String(formData.get("toCity")        || "").trim();
  const date          = String(formData.get("date")          || "").trim();
  const departureTime = String(formData.get("departureTime") || "").trim();
  const totalSeats    = Number(formData.get("totalSeats"));
  const price         = Number(formData.get("price"));
  const parcelPrice   = Number(formData.get("parcelPrice") || Math.ceil(price * 0.7));
  const pickupPoint   = String(formData.get("pickupPoint") || "").trim();
  const vehicleType   = String(formData.get("vehicleType") || "").trim();
  const comment       = String(formData.get("comment")     || "").trim();
  const seatMap       = String(formData.get("seatMap")     || "SEDAN");
  const urgent        = formData.get("urgent") === "on";

  if (
    !fromCity || !toCity || !date || !departureTime ||
    !Number.isInteger(totalSeats) || totalSeats < 1 ||
    !Number.isInteger(price)      || price < 1 ||
    comment.length > 500
  ) {
    redirect(`/${lang}/create-trip?error=validation`);
  }

  await prisma.trip.create({
    data: {
      driverId:       driver.id,
      fromCity,
      toCity,
      date,
      departureTime,
      totalSeats,
      availableSeats: totalSeats,
      price,
      status:         "ACTIVE",
      parcelPrice,
      pickupPoint:    pickupPoint  || "Батыш автобекети",
      vehicleType:    vehicleType  || "Седан",
      comment:        comment      || null,
      seatMap,
      urgent,
    },
  });

  revalidatePath(`/${lang}`);
  revalidatePath(`/${lang}/trips`);
  revalidatePath(`/${lang}/driver-trips`);
  redirect(`/${lang}/driver-trips`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Passenger: book a seat
//
// Real trips  → DB booking with status PENDING_DRIVER (waits for driver)
// Demo/local  → redirect to my-tickets (localStorage handled client-side)
// ─────────────────────────────────────────────────────────────────────────────
export async function payForTrip(formData: FormData) {
  const session     = await getSession();
  const lang        = String(formData.get("lang")        || "ru");
  const tripId      = String(formData.get("tripId")      || "");
  const seatNumbers = String(formData.get("seatNumbers") || "[]");
  const type        = String(formData.get("bookingType") || "PASSENGER");

  let seats: number[] = [];
  try { seats = JSON.parse(seatNumbers) as number[]; } catch { seats = []; }

  if (seats.length < 1) redirect(`/${lang}/trips?error=seat`);
  if (!session)         redirect(`/${lang}/auth`);
  if (session.role !== "PASSENGER") redirect(`/${lang}/auth`);

  // Demo / local trips — client handles localStorage; just redirect
  if (tripId.startsWith("demo-") || tripId.startsWith("local-")) {
    revalidatePath(`/${lang}/my-tickets`);
    redirect(`/${lang}/my-tickets`);
  }

  // Real trip — persist in database
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip || trip.status !== "ACTIVE" || trip.availableSeats < seats.length) {
    redirect(`/${lang}/trips?error=unavailable`);
  }

  const totalPrice =
    type === "PARCEL"
      ? trip.parcelPrice * seats.length
      : trip.price      * seats.length;

  await prisma.booking.create({
    data: {
      tripId:      trip.id,
      passengerId: session.userId,
      seatsCount:  seats.length,
      totalPrice,
      ticketCode:  `GTK-${randomUUID().slice(0, 8).toUpperCase()}`,
      status:      "PENDING_DRIVER",
      seatNumbers: JSON.stringify(seats),
      bookingType: type === "PARCEL" ? "PARCEL" : "PASSENGER",
    },
  });

  revalidatePath(`/${lang}/my-tickets`);
  revalidatePath(`/${lang}/trips`);
  redirect(`/${lang}/my-tickets`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Driver: approve booking → APPROVED_FOR_PAYMENT
// ─────────────────────────────────────────────────────────────────────────────
export async function approveBooking(formData: FormData) {
  const session   = await getSession();
  const lang      = String(formData.get("lang")      || "ru");
  const bookingId = String(formData.get("bookingId") || "");
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);

  const driver = await prisma.user.findUnique({
    where:  { id: session.userId },
    select: { verified: true },
  });
  if (!driver?.verified) redirect(`/${lang}/driver-trips?approval=pending`);

  const booking = await prisma.booking.findUnique({
    where:   { id: bookingId },
    include: { trip: { select: { driverId: true, availableSeats: true } } },
  });

  if (
    !booking ||
    booking.trip.driverId !== session.userId ||
    booking.status !== "PENDING_DRIVER"
  ) {
    redirect(`/${lang}/driver-trips?error=booking`);
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data:  { status: "APPROVED_FOR_PAYMENT" },
  });

  revalidatePath(`/${lang}/driver-trips`);
  revalidatePath(`/${lang}/my-tickets`);
  redirect(`/${lang}/driver-trips`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Driver: reject booking → REJECTED
// ─────────────────────────────────────────────────────────────────────────────
export async function rejectBooking(formData: FormData) {
  const session   = await getSession();
  const lang      = String(formData.get("lang")      || "ru");
  const bookingId = String(formData.get("bookingId") || "");
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);

  const driver = await prisma.user.findUnique({
    where:  { id: session.userId },
    select: { verified: true },
  });
  if (!driver?.verified) redirect(`/${lang}/driver-trips?approval=pending`);

  const booking = await prisma.booking.findUnique({
    where:   { id: bookingId },
    include: { trip: { select: { driverId: true } } },
  });

  if (
    !booking ||
    booking.trip.driverId !== session.userId ||
    // Allow reject from both pending and approved states
    !["PENDING_DRIVER", "APPROVED_FOR_PAYMENT"].includes(booking.status)
  ) {
    redirect(`/${lang}/driver-trips?error=booking`);
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data:  { status: "REJECTED" },
  });

  revalidatePath(`/${lang}/driver-trips`);
  revalidatePath(`/${lang}/my-tickets`);
  redirect(`/${lang}/driver-trips`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Legacy: confirmBooking (kept for backward compat with WAITING_CONFIRMATION)
// ─────────────────────────────────────────────────────────────────────────────
export async function confirmBooking(formData: FormData) {
  const session   = await getSession();
  const lang      = String(formData.get("lang")      || "ru");
  const bookingId = String(formData.get("bookingId") || "");
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);

  const driver = await prisma.user.findUnique({
    where:  { id: session.userId },
    select: { verified: true },
  });
  if (!driver?.verified) redirect(`/${lang}/driver-trips?approval=pending`);

  await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where:   { id: bookingId },
      include: { trip: true },
    });
    if (
      !booking ||
      booking.status !== "WAITING_CONFIRMATION" ||
      booking.trip.driverId !== session.userId
    ) throw new Error("Cannot confirm this booking");

    if (booking.trip.availableSeats < booking.seatsCount) {
      throw new Error("Not enough seats");
    }

    const commission = Math.floor((booking.totalPrice * 10) / 100);

    await tx.booking.update({ where: { id: booking.id }, data: { status: "CONFIRMED" } });
    await tx.trip.update({
      where: { id: booking.tripId },
      data:  { availableSeats: { decrement: booking.seatsCount } },
    });
    await tx.user.update({
      where: { id: session.userId },
      data:  { balance: { decrement: commission } },
    });
  });

  revalidatePath(`/${lang}/driver-trips`);
  revalidatePath(`/${lang}/my-tickets`);
  revalidatePath(`/${lang}`);
  redirect(`/${lang}/driver-trips`);
}
