// Shared "now" for trip listings — all dates and times are in Bishkek time.

/** How many days ahead the public /trips page lists driver trips. */
export const TRIPS_WINDOW_DAYS = 30;

const pad = (n: number) => String(n).padStart(2, "0");

export function bishkekNow() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bishkek" }));
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return { todayIso, time };
}

export function addDaysIso(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** A trip is current until its departure time has passed. */
export function isUpcoming(trip: { date: string; departureTime: string }, now = bishkekNow()) {
  return trip.date > now.todayIso || (trip.date === now.todayIso && trip.departureTime > now.time);
}
