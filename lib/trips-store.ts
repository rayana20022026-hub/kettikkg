/**
 * Client-side in-memory trips store.
 * Production apps would fetch from the DB; this gives us real interactivity
 * without a backend roundtrip for the demo/MVP.
 */

export type Trip = {
  id: string;
  from: string;
  to: string;
  time: string;
  date: string; // ISO YYYY-MM-DD
  driver: string;
  initials: string;
  rating: number;
  totalTrips: number;
  car: string;
  seats: number;        // available seats (mutable)
  totalSeats: number;
  price: number;
  verified: boolean;
};

/** Seed data — ordered newest first by id */
const seed: Trip[] = [
  { id: "t1", from: "Бишкек", to: "Каракол",     time: "08:00", date: "2026-11-25", driver: "Азамат",  initials: "А", rating: 4.9, totalTrips: 218, car: "Toyota Prius",        seats: 3, totalSeats: 4, price: 700,  verified: true  },
  { id: "t2", from: "Бишкек", to: "Чолпон-Ата",  time: "09:30", date: "2026-11-25", driver: "Эрлан",   initials: "Э", rating: 4.8, totalTrips: 96,  car: "Hyundai Sonata",      seats: 2, totalSeats: 4, price: 600,  verified: true  },
  { id: "t3", from: "Бишкек", to: "Ош",           time: "06:00", date: "2026-11-26", driver: "Нурлан",  initials: "Н", rating: 5.0, totalTrips: 142, car: "Mitsubishi Delica",   seats: 4, totalSeats: 6, price: 1200, verified: true  },
  { id: "t4", from: "Бишкек", to: "Балыкчы",      time: "14:00", date: "2026-11-25", driver: "Жылдыз", initials: "Ж", rating: 4.7, totalTrips: 54,  car: "Toyota Camry",        seats: 3, totalSeats: 4, price: 400,  verified: true  },
  { id: "t5", from: "Бишкек", to: "Нарын",        time: "07:00", date: "2026-11-26", driver: "Марат",   initials: "М", rating: 4.6, totalTrips: 38,  car: "Nissan X-Trail",      seats: 3, totalSeats: 4, price: 800,  verified: false },
  { id: "t6", from: "Бишкек", to: "Талас",        time: "10:00", date: "2026-11-27", driver: "Бекжан",  initials: "Б", rating: 4.8, totalTrips: 71,  car: "Honda CR-V",          seats: 2, totalSeats: 4, price: 750,  verified: true  },
  { id: "t7", from: "Талас",  to: "Ош",           time: "08:30", date: "2026-11-26", driver: "Санжар",  initials: "С", rating: 4.5, totalTrips: 29,  car: "Mercedes Sprinter",   seats: 6, totalSeats: 8, price: 900,  verified: true  },
  { id: "t8", from: "Ош",     to: "Жалал-Абад",   time: "11:00", date: "2026-11-25", driver: "Улан",    initials: "У", rating: 4.9, totalTrips: 103, car: "Toyota Land Cruiser", seats: 2, totalSeats: 3, price: 350,  verified: true  },
];

// Clone to allow mutation within the session
let _trips: Trip[] = seed.map((t) => ({ ...t }));
let _nextId = 100;

export function getTrips(): Trip[] {
  return [..._trips];
}

export function addTrip(data: Omit<Trip, "id" | "rating" | "totalTrips" | "initials" | "verified">): Trip {
  const trip: Trip = {
    ...data,
    id: `u${_nextId++}`,
    rating: 0,
    totalTrips: 0,
    initials: (data.driver.trim().charAt(0) || "?").toUpperCase(),
    verified: false,
  };
  _trips = [trip, ..._trips];
  return trip;
}

export function bookSeats(tripId: string, count: number): boolean {
  const idx = _trips.findIndex((t) => t.id === tripId);
  if (idx === -1) return false;
  const trip = _trips[idx];
  if (trip.seats < count) return false;
  _trips[idx] = { ...trip, seats: trip.seats - count };
  return true;
}
