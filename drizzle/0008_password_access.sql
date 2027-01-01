-- No backfill. Leave existing Google identities and their history untouched.
CREATE TABLE IF NOT EXISTS "user_password_access" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE RESTRICT,
  "changed_at" timestamp with time zone
);
