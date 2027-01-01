-- P-02 keeps the false defaults and all previous completion snapshots.
ALTER TABLE learning_modules DROP CONSTRAINT IF EXISTS chk_feedback_never_mandatory;
ALTER TABLE learning_stages DROP CONSTRAINT IF EXISTS chk_learning_stages_feedback_optional;

CREATE TABLE IF NOT EXISTS module_edits (
  module_id integer PRIMARY KEY REFERENCES learning_modules(id),
  revision integer NOT NULL,
  draft jsonb,
  reviewed_by integer REFERENCES users(id),
  published_by integer REFERENCES users(id),
  published_bonus jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
