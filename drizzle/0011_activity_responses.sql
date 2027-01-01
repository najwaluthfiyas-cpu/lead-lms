-- Keep stage keys stable across edits that replace learning_stages rows.
CREATE TABLE IF NOT EXISTS activity_responses (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id),
  module_id integer NOT NULL REFERENCES learning_modules(id),
  stage_key text NOT NULL,
  answer json NOT NULL,
  score_percent integer,
  attempt_number integer NOT NULL,
  answered_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT response_size CHECK (json_typeof(answer) = 'object' AND octet_length(answer::text) <= 20000),
  CONSTRAINT response_score CHECK (score_percent BETWEEN 0 AND 100),
  CONSTRAINT response_attempt CHECK (attempt_number > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_activity_attempt
  ON activity_responses(user_id, module_id, stage_key, attempt_number);

CREATE TABLE IF NOT EXISTS learning_positions (
  progress_id integer PRIMARY KEY REFERENCES module_progress(id),
  stage_key text NOT NULL
);
