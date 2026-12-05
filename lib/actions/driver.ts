"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { requireApprovedDriverSession as requireApprovedDriver } from "@/lib/driver-access";

const LANGS = ["ru", "kg", "en"] as const;

/** Refresh every page that shows trips, bookings or the driver dashboard. */
function revalidateDriverPages() {
  for (const lang of LANGS) {
    revalidatePath(`/${lang}`);
    revalidatePath(`/${lang}/trips`);
    revalidatePath(`/${lang}/my-tickets`);
    revalidatePath(`/${lang}/driver`, "layout");
  }
}

// ── Create trip ───────────────────────────────────────────────────────────────

export type CreateTripState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function driverCreateTrip(
  _state: CreateTripState,
  formData: FormData,
): Promise<CreateTripState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");

  const fromCity      = String(formData.get("fromCity")      || "").trim();
  const toCity        = String(formData.get("toCity")        || "").trim();
  const date          = String(formData.get("date")          || "").trim();
  const departureTime = String(formData.get("departureTime") || "").trim();
  const seatCount     = Number(formData.get("seatCount"));
  const price         = Number(formData.get("price"));
  const parcelPrice   = Number(formData.get("parcelPrice")   || Math.ceil(price * 0.7));
  const pickupPoint   = String(formData.get("pickupPoint")   || "").trim();
  const vehicleType   = String(formData.get("vehicleType")   || "Седан").trim();
  const vehicleModel  = String(formData.get("vehicleModel")  || "").trim();
  const comment       = String(formData.get("comment")       || "").trim();
  const hasParcel     = formData.get("hasParcel") === "on";
  const hasLuggage    = formData.get("hasLuggage") === "on";
  const hasAC         = formData.get("hasAC") === "on";
  const urgent        = formData.get("urgent") === "on";

  const seatMapMap: Record<string, string> = {
    "Седан": "SEDAN",
    "Минивэн": "MINIVAN",
    "Sprinter": "SPRINTER",
    "Автобус": "BUS",
  };
  const seatMap = seatMapMap[vehicleType] ?? "SEDAN";
  const maxSeatsMap: Record<string, number> = {
    SEDAN: 4,
    MINIVAN: 6,
    SPRINTER: 15,
    BUS: 30,
  };
  const maxSeats = maxSeatsMap[seatMap] ?? 4;
  const seats =
    Number.isInteger(seatCount) && seatCount >= 1 && seatCount <= maxSeats
      ? seatCount
      : maxSeats;

  if (!fromCity || !toCity || !date || !departureTime) {
    return { error: "Заполните все обязательные поля" };
  }
  if (!Number.isInteger(price) || price < 1) {
    return { error: "Укажите корректную цену" };
  }

  // Validate date is not in the past (Bishkek timezone)
  const bishkekNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bishkek" }));
  const todayIso = `${bishkekNow.getFullYear()}-${String(bishkekNow.getMonth() + 1).padStart(2, "0")}-${String(bishkekNow.getDate()).padStart(2, "0")}`;
  const nowTime = `${String(bishkekNow.getHours()).padStart(2, "0")}:${String(bishkekNow.getMinutes()).padStart(2, "0")}`;
  if (date < todayIso || (date === todayIso && departureTime <= nowTime)) {
    return { error: "Дата и время выезда не могут быть в прошлом" };
  }

  // If a new vehicle model is provided, update the driver's profile so the
  // public trip card always shows the current car.
  const driver = await prisma.user.findUnique({
    where:  { id: session.userId },
    select: { carModel: true },
  }).catch(() => null);

  if (vehicleModel && vehicleModel !== driver?.carModel) {
    await prisma.user.update({
      where: { id: session.userId },
      data:  { carModel: vehicleModel },
    }).catch(() => null);
  }

  // Build a comment string with amenities
  const amenities: string[] = [];
  if (hasParcel) amenities.push("Посылки");
  if (hasLuggage) amenities.push("Багаж");
  if (hasAC) amenities.push("Кондиционер");
  const fullComment = [comment, amenities.length ? amenities.join(", ") : ""]
    .filter(Boolean)
    .join(" · ");

  await prisma.trip.create({
    data: {
      driverId:       session.userId,
      fromCity,
      toCity,
      date,
      departureTime,
      totalSeats:     seats,
      availableSeats: seats,
      price,
      parcelPrice:    hasParcel ? parcelPrice : 0,
      pickupPoint:    pickupPoint || "Батыш автобекети",
      vehicleType,
      comment:        fullComment || null,
      seatMap,
      urgent,
      status: "ACTIVE",
    },
  });

  // Revalidate every locale so the trip appears on /trips immediately
  revalidateDriverPages();

  return { ok: true };
}

// ── Accept booking (approve + decrement seat) ─────────────────────────────────

export type BookingActionState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function driverAcceptBooking(
  _state: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");

  const bookingId = String(formData.get("bookingId") || "");
  if (!bookingId) return { error: "Не указан ID заявки" };

  const booking = await prisma.booking.findUnique({
    where:   { id: bookingId },
    include: { trip: { select: { driverId: true, availableSeats: true, id: true } } },
  }).catch(() => null);

  if (!booking || booking.trip.driverId !== session.userId) {
    return { error: "Заявка не найдена или не принадлежит вам" };
  }
  if (booking.status !== "PENDING_DRIVER") {
    return { error: "Заявка уже обработана" };
  }
  if (booking.trip.availableSeats < booking.seatsCount) {
    return { error: "Недостаточно свободных мест" };
  }

  await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data:  { status: "APPROVED_FOR_PAYMENT" },
    }),
    prisma.trip.update({
      where: { id: booking.trip.id },
      data:  { availableSeats: { decrement: booking.seatsCount } },
    }),
  ]);

  revalidateDriverPages();

  return { ok: true };
}

// ── Decline booking ────────────────────────────────────────────────────────────

export async function driverDeclineBooking(
  _state: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");

  const bookingId = String(formData.get("bookingId") || "");
  if (!bookingId) return { error: "Не указан ID заявки" };

  const booking = await prisma.booking.findUnique({
    where:   { id: bookingId },
    include: { trip: { select: { driverId: true, id: true } } },
  }).catch(() => null);

  if (!booking || booking.trip.driverId !== session.userId) {
    return { error: "Заявка не найдена или не принадлежит вам" };
  }
  if (!["PENDING_DRIVER", "APPROVED_FOR_PAYMENT"].includes(booking.status)) {
    return { error: "Заявка уже обработана" };
  }

  if (booking.status === "APPROVED_FOR_PAYMENT") {
    // Seats were taken when the booking was accepted — give them back.
    await prisma.$transaction([
      prisma.booking.update({ where: { id: bookingId }, data: { status: "REJECTED" } }),
      prisma.trip.update({
        where: { id: booking.trip.id },
        data:  { availableSeats: { increment: booking.seatsCount } },
      }),
    ]);
  } else {
    await prisma.booking.update({
      where: { id: bookingId },
      data:  { status: "REJECTED" },
    });
  }

  revalidateDriverPages();

  return { ok: true };
}

// ── Delete trip ───────────────────────────────────────────────────────────────

export type DeleteTripState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function driverDeleteTrip(
  _state: DeleteTripState,
  formData: FormData,
): Promise<DeleteTripState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");

  const tripId = String(formData.get("tripId") || "");
  if (!tripId) return { error: "Не указан ID поездки" };

  const trip = await prisma.trip.findUnique({
    where:  { id: tripId },
    select: { driverId: true },
  }).catch(() => null);

  if (!trip || trip.driverId !== session.userId) {
    return { error: "Поездка не найдена или не принадлежит вам" };
  }

  await prisma.trip.update({
    where: { id: tripId },
    data:  { status: "CANCELLED" },
  });

  revalidateDriverPages();

  return { ok: true };
}

// ── Edit trip ─────────────────────────────────────────────────────────────────

export type EditTripState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function driverEditTrip(
  _state: EditTripState,
  formData: FormData,
): Promise<EditTripState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");

  const tripId        = String(formData.get("tripId")        || "");
  const price         = Number(formData.get("price"));
  const pickupPoint   = String(formData.get("pickupPoint")   || "").trim();
  const departureTime = String(formData.get("departureTime") || "").trim();
  const comment       = String(formData.get("comment")       || "").trim();

  if (!tripId) return { error: "Не указан ID поездки" };
  if (!Number.isInteger(price) || price < 1) return { error: "Укажите корректную цену" };

  const trip = await prisma.trip.findUnique({
    where:  { id: tripId },
    select: { driverId: true },
  }).catch(() => null);

  if (!trip || trip.driverId !== session.userId) {
    return { error: "Поездка не найдена или не принадлежит вам" };
  }

  await prisma.trip.update({
    where: { id: tripId },
    data: {
      price,
      pickupPoint: pickupPoint || undefined,
      departureTime: departureTime || undefined,
      comment:   comment || null,
    },
  });

  revalidateDriverPages();

  return { ok: true };
}


// ── Update driver profile (car + contacts) ───────────────────────────────────

export type UpdateProfileState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function driverUpdateProfile(
  _state: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const session = await requireApprovedDriver();
  if (!session) redirect("/");
  if (session.userId.startsWith("local-")) {
    return { error: "Демо-аккаунт нельзя редактировать" };
  }

  // Phone is stored as typed (login looks it up verbatim); email is the login
  // for email-registered accounts, so it is not editable here.
  const phone      = String(formData.get("phone")      || "").trim();
  const carModel   = String(formData.get("carModel")   || "").trim();
  const carNumber  = String(formData.get("carNumber")  || "").trim().toUpperCase();
  const totalSeats = Number(formData.get("totalSeats") || 0);
  const about      = String(formData.get("about")      || "").trim();

  const phoneDigits = phone.replace(/\D/g, "");
  if (!/^[\d\s()+-]+$/.test(phone)|| phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { error: "phone" };
  }
  if (!carModel || !carNumber) return { error: "car" };
  if (!Number.isInteger(totalSeats) || totalSeats < 1 || totalSeats > 50) return { error: "seats" };
  if (carModel.length > 80 || carNumber.length > 20 || about.length > 500) return { error: "length" };

  const taken = await prisma.user.findFirst({
    where:  { id: { not: session.userId }, phone },
    select: { id: true },
  });
  if (taken) return { error: "phoneTaken" };

  await prisma.user.update({
    where: { id: session.userId },
    data: {
      phone,
      carModel,
      carNumber,
      totalSeats,
      about:      about || null,
    },
  });

  // Keep the session (shown in the header) in sync with the new contacts.
  await createSession({ ...session, phone });

  revalidateDriverPages();
  return { ok: true };
}
