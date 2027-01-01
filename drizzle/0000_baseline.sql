-- Tables missing before 0002. Later module columns belong to 0002 and 0006.

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "uid" text NOT NULL,
  "email" text NOT NULL,
  "full_name" text NOT NULL,
  "avatar_url" text,
  "department" text,
  "job_title" text,
  "employee_code" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "last_login_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "users_uid_unique" UNIQUE("uid"),
  CONSTRAINT "users_email_unique" UNIQUE("email"),
  CONSTRAINT "users_employee_code_unique" UNIQUE("employee_code")
);
CREATE INDEX IF NOT EXISTS "idx_users_department" ON "users" ("department");
CREATE INDEX IF NOT EXISTS "idx_users_is_active" ON "users" ("is_active");

CREATE TABLE IF NOT EXISTS "roles" (
  "id" serial PRIMARY KEY NOT NULL,
  "code" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "roles_code_unique" UNIQUE("code")
);

CREATE TABLE IF NOT EXISTS "user_roles" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "role_id" integer NOT NULL REFERENCES "roles"("id") ON DELETE RESTRICT,
  "assigned_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "assigned_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_user_roles_user_role" ON "user_roles" ("user_id", "role_id");
CREATE INDEX IF NOT EXISTS "idx_user_roles_role_id" ON "user_roles" ("role_id");

CREATE TABLE IF NOT EXISTS "module_categories" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "module_categories_slug_unique" UNIQUE("slug")
);

CREATE TABLE IF NOT EXISTS "learning_modules" (
  "id" serial PRIMARY KEY NOT NULL,
  "code" text NOT NULL,
  "title" text NOT NULL,
  "summary" text,
  "category_id" integer REFERENCES "module_categories"("id") ON DELETE SET NULL,
  "learning_tier" text NOT NULL,
  "estimated_minutes" integer,
  "status" text DEFAULT 'draft' NOT NULL,
  "requires_worksheet" boolean DEFAULT false NOT NULL,
  "requires_mandatory_evaluation" boolean DEFAULT false NOT NULL,
  "feedback_is_mandatory" boolean DEFAULT false NOT NULL,
  "required_stages_config" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "published_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "learning_modules_code_unique" UNIQUE("code"),
  CONSTRAINT "chk_learning_modules_tier" CHECK ("learning_tier" IN ('light', 'standard', 'extended')),
  CONSTRAINT "chk_learning_modules_status" CHECK ("status" IN ('draft', 'published', 'archived')),
  CONSTRAINT "chk_feedback_never_mandatory" CHECK ("feedback_is_mandatory" = false)
);
CREATE INDEX IF NOT EXISTS "idx_learning_modules_category" ON "learning_modules" ("category_id");
CREATE INDEX IF NOT EXISTS "idx_learning_modules_status_tier" ON "learning_modules" ("status", "learning_tier");

CREATE TABLE IF NOT EXISTS "module_progress" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE CASCADE,
  "status" text DEFAULT 'not_started' NOT NULL,
  "progress_percent" integer DEFAULT 0 NOT NULL,
  "completed_stages" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "worksheet_submitted" boolean DEFAULT false NOT NULL,
  "evaluation_passed" boolean DEFAULT false NOT NULL,
  "mandatory_requirements_met" boolean DEFAULT false NOT NULL,
  "feedback_submitted" boolean DEFAULT false NOT NULL,
  "started_at" timestamp with time zone,
  "completed_at" timestamp with time zone,
  "last_accessed_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "chk_module_progress_status" CHECK ("status" IN ('not_started', 'in_progress', 'completed')),
  CONSTRAINT "chk_module_progress_percent" CHECK ("progress_percent" >= 0 AND "progress_percent" <= 100)
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_module_progress_user_module" ON "module_progress" ("user_id", "module_id");
CREATE INDEX IF NOT EXISTS "idx_module_progress_status" ON "module_progress" ("status");

CREATE TABLE IF NOT EXISTS "activity_events" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "module_id" integer REFERENCES "learning_modules"("id") ON DELETE SET NULL,
  "event_type" text NOT NULL,
  "activity_key" text NOT NULL,
  "is_qualifying_for_streak" boolean DEFAULT false NOT NULL,
  "is_optional_activity" boolean DEFAULT false NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_activity_events_user_occurred" ON "activity_events" ("user_id", "occurred_at");
CREATE INDEX IF NOT EXISTS "idx_activity_events_module" ON "activity_events" ("module_id");
CREATE INDEX IF NOT EXISTS "idx_activity_events_key" ON "activity_events" ("activity_key");

CREATE TABLE IF NOT EXISTS "completion_records" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "module_id" integer NOT NULL REFERENCES "learning_modules"("id") ON DELETE RESTRICT,
  "progress_id" integer REFERENCES "module_progress"("id") ON DELETE SET NULL,
  "completion_criteria_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "completed_at" timestamp with time zone DEFAULT now() NOT NULL,
  "verified_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_completion_records_user_module" ON "completion_records" ("user_id", "module_id");
CREATE INDEX IF NOT EXISTS "idx_completion_records_completed_at" ON "completion_records" ("completed_at");

CREATE TABLE IF NOT EXISTS "xp_rules" (
  "id" serial PRIMARY KEY NOT NULL,
  "rule_code" text NOT NULL,
  "learning_tier" text,
  "award_type" text NOT NULL,
  "xp_amount" integer NOT NULL,
  "is_eligible" boolean DEFAULT true NOT NULL,
  "description" text NOT NULL,
  "source_reference" text DEFAULT '3.3.9 Gamification & Learning Progress' NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "updated_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "xp_rules_rule_code_unique" UNIQUE("rule_code"),
  CONSTRAINT "chk_xp_rules_award_type" CHECK ("award_type" IN ('base', 'bonus')),
  CONSTRAINT "chk_xp_rules_tier" CHECK ("learning_tier" IS NULL OR "learning_tier" IN ('light', 'standard', 'extended')),
  CONSTRAINT "chk_xp_rules_amount_non_negative" CHECK ("xp_amount" >= 0)
);

CREATE TABLE IF NOT EXISTS "xp_transactions" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "module_id" integer REFERENCES "learning_modules"("id") ON DELETE SET NULL,
  "activity_event_id" integer REFERENCES "activity_events"("id") ON DELETE SET NULL,
  "xp_rule_id" integer NOT NULL REFERENCES "xp_rules"("id") ON DELETE RESTRICT,
  "transaction_type" text NOT NULL,
  "xp_delta" integer NOT NULL,
  "idempotency_key" text NOT NULL,
  "reason" text NOT NULL,
  "awarded_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "xp_transactions_idempotency_key_unique" UNIQUE("idempotency_key"),
  CONSTRAINT "chk_xp_transactions_type" CHECK ("transaction_type" IN ('base', 'bonus', 'adjustment'))
);
CREATE INDEX IF NOT EXISTS "idx_xp_transactions_user_awarded" ON "xp_transactions" ("user_id", "awarded_at");
CREATE INDEX IF NOT EXISTS "idx_xp_transactions_module" ON "xp_transactions" ("module_id");

CREATE TABLE IF NOT EXISTS "levels" (
  "id" serial PRIMARY KEY NOT NULL,
  "level_number" integer NOT NULL,
  "title" text NOT NULL,
  "min_xp" integer,
  "max_xp" integer,
  "is_configured" boolean DEFAULT false NOT NULL,
  "is_active" boolean DEFAULT false NOT NULL,
  "updated_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "levels_level_number_unique" UNIQUE("level_number")
);

CREATE TABLE IF NOT EXISTS "achievements" (
  "id" serial PRIMARY KEY NOT NULL,
  "code" text NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "criteria_type" text NOT NULL,
  "criteria_config" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "icon_key" text,
  "is_active" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "achievements_code_unique" UNIQUE("code")
);

CREATE TABLE IF NOT EXISTS "learning_streaks" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "current_streak_weeks" integer DEFAULT 0 NOT NULL,
  "longest_streak_weeks" integer DEFAULT 0 NOT NULL,
  "last_active_iso_week" text,
  "total_active_weeks" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "learning_streaks_user_id_unique" UNIQUE("user_id")
);

CREATE TABLE IF NOT EXISTS "notification_events" (
  "id" serial PRIMARY KEY NOT NULL,
  "event_code" text NOT NULL,
  "category" text NOT NULL,
  "title" text NOT NULL,
  "delivery_mechanism" text NOT NULL,
  "description" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "notification_events_event_code_unique" UNIQUE("event_code"),
  CONSTRAINT "chk_notification_events_mechanism" CHECK ("delivery_mechanism" IN ('in_app', 'weekly_digest', 'reinforcement', 'event_email'))
);

CREATE TABLE IF NOT EXISTS "notifications" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "event_id" integer REFERENCES "notification_events"("id") ON DELETE SET NULL,
  "title" text NOT NULL,
  "body" text NOT NULL,
  "category" text NOT NULL,
  "delivery_mechanism" text DEFAULT 'in_app' NOT NULL,
  "related_module_id" integer REFERENCES "learning_modules"("id") ON DELETE SET NULL,
  "is_read" boolean DEFAULT false NOT NULL,
  "read_at" timestamp with time zone,
  "scheduled_for" timestamp with time zone,
  "delivered_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_notifications_user_read_created" ON "notifications" ("user_id", "is_read", "created_at");
CREATE INDEX IF NOT EXISTS "idx_notifications_category" ON "notifications" ("category");

CREATE TABLE IF NOT EXISTS "notification_preferences" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "event_id" integer NOT NULL REFERENCES "notification_events"("id") ON DELETE CASCADE,
  "in_app_enabled" boolean DEFAULT true NOT NULL,
  "email_enabled" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_notification_prefs_user_event" ON "notification_preferences" ("user_id", "event_id");

CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" serial PRIMARY KEY NOT NULL,
  "actor_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "action" text NOT NULL,
  "resource_type" text NOT NULL,
  "resource_id" text,
  "before_state" jsonb,
  "after_state" jsonb,
  "ip_address" text,
  "user_agent" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_audit_logs_actor_created" ON "audit_logs" ("actor_user_id", "created_at");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_resource" ON "audit_logs" ("resource_type", "resource_id");
