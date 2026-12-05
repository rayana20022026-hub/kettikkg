-- Add email field (unique, nullable) and password-reset token fields

ALTER TABLE "users"
ADD COLUMN IF NOT EXISTS "email" TEXT,
ADD COLUMN IF NOT EXISTS "reset_token" TEXT,
ADD COLUMN IF NOT EXISTS "reset_token_exp" TIMESTAMP(3);

-- Unique index on email (only for non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email") WHERE "email" IS NOT NULL;
