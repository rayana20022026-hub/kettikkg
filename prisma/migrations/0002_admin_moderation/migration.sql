ALTER TABLE "users"
ADD COLUMN "is_blocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "rejection_reason" TEXT;
