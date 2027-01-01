-- Immutable Academy publication record, including the approved sources and permissions.
CREATE TABLE IF NOT EXISTS module_editions (
  id serial PRIMARY KEY,
  module_id integer NOT NULL REFERENCES learning_modules(id),
  revision integer NOT NULL,
  published_by integer NOT NULL REFERENCES users(id),
  published_at timestamptz NOT NULL DEFAULT now(),
  snapshot jsonb NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_module_edition ON module_editions(module_id,revision);
