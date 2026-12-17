-- Travel Booking Platform: one-time MySQL setup (idempotent, safe to re-run).
-- Run as a MySQL account that may create databases, e.g.:   mysql -u <admin> -p < sql/01_create_databases.sql
-- No users or passwords are created here; the application connects with the account in backend/.env.

-- Application database (shared by the backend and all three frontends)
CREATE DATABASE IF NOT EXISTS travel_booking_platform_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Isolated database used ONLY by the automated backend tests.
-- The test suite creates and drops tables here, so it must never be the application database.
CREATE DATABASE IF NOT EXISTS travel_booking_platform_test_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
