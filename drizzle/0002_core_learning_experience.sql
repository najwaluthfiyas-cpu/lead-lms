-- Core Learning Experience migration reference matching src/db/schema.ts
-- Applied via Cloud SQL UpdateSchema (drizzle-kit push --force).

ALTER TABLE "learning_modules"
  ADD COLUMN IF NOT EXISTS "competency_level" text NOT NULL DEFAULT 'L1',
  ADD COLUMN IF NOT EXISTS "navigation_mode" text NOT NULL DEFAULT 'sequential',
  ADD COLUMN IF NOT EXISTS "worksheet_requirement" text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS "learning_objectives" jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "worksheet_prompt" text,
  ADD COLUMN IF NOT EXISTS "evaluation_passing_score" integer DEFAULT 70,
  ADD COLUMN IF NOT EXISTS "image_url" text;

CREATE TABLE IF NOT EXISTS "learning_stages" (
  "id" serial PRIMARY KEY NOT NULL,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE cascade,
  "stage_key" text NOT NULL,
  "sort_order" integer NOT NULL DEFAULT 0,
  "title" text NOT NULL,
  "stage_type" text NOT NULL,
  "is_required" boolean NOT NULL DEFAULT true,
  "content_body" text NOT NULL DEFAULT '',
  "estimated_minutes" integer,
  "activity_config" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "uq_learning_stages_module_key"
  ON "learning_stages" ("module_id", "stage_key");

CREATE TABLE IF NOT EXISTS "worksheet_submissions" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE cascade,
  "response_text" text NOT NULL,
  "action_plan" text,
  "status" text NOT NULL DEFAULT 'draft',
  "submitted_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "uq_worksheet_submissions_user_module"
  ON "worksheet_submissions" ("user_id", "module_id");

CREATE TABLE IF NOT EXISTS "evaluation_attempts" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE cascade,
  "answers" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "score_percent" integer NOT NULL,
  "passed" boolean NOT NULL DEFAULT false,
  "attempted_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "module_feedback" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE cascade,
  "rating" integer NOT NULL,
  "comment" text,
  "submitted_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "uq_module_feedback_user_module"
  ON "module_feedback" ("user_id", "module_id");
