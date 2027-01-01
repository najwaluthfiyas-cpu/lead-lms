CREATE TABLE IF NOT EXISTS request_windows (
  bucket text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  hits integer NOT NULL
);
