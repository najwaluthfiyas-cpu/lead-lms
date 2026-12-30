-- Dedicated migration for isolated PostgreSQL CRUD verification table
-- Does not alter any existing user, RBAC, module, or gamification tables.
CREATE TABLE IF NOT EXISTS "system_test_records" (
  "id" serial PRIMARY KEY NOT NULL,
  "test_identifier" text NOT NULL,
  "test_value" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "system_test_records_test_identifier_unique" UNIQUE("test_identifier")
);
