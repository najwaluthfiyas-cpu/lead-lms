-- No backfill or relinking of existing identities.
CREATE TABLE IF NOT EXISTS employee_registry (
  employee_code text PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  user_id integer UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT chk_registry_email CHECK (email = lower(trim(email))),
  CONSTRAINT chk_registry_code CHECK (employee_code = upper(trim(employee_code)))
);

CREATE TABLE IF NOT EXISTS supervisor_members (
  supervisor_id integer NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  member_id integer NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY (supervisor_id, member_id),
  CONSTRAINT chk_supervisor_member CHECK (supervisor_id <> member_id)
);
