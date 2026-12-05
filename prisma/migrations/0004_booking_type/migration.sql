-- Booking type: passenger seat or parcel delivery
ALTER TABLE "bookings"
ADD COLUMN IF NOT EXISTS "booking_type" TEXT NOT NULL DEFAULT 'PASSENGER';
