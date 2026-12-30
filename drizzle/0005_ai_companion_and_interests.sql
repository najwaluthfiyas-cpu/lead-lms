CREATE TABLE IF NOT EXISTS "user_learning_interests" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
  "interest_type" text NOT NULL,
  "category_id" integer REFERENCES "public"."module_categories"("id") ON DELETE cascade,
  "topic" text,
  "label" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "chk_user_learning_interests_type" CHECK ("interest_type" IN ('category', 'topic')),
  CONSTRAINT "chk_user_learning_interests_exactly_one" CHECK (("interest_type" = 'category' AND "category_id" IS NOT NULL AND "topic" IS NULL) OR ("interest_type" = 'topic' AND "topic" IS NOT NULL AND "category_id" IS NULL))
);

CREATE INDEX IF NOT EXISTS "idx_user_learning_interests_user" ON "user_learning_interests" USING btree ("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "uq_user_learning_interests_user_cat" ON "user_learning_interests" USING btree ("user_id", "category_id") WHERE ("category_id" IS NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_user_learning_interests_user_topic" ON "user_learning_interests" USING btree ("user_id", "topic") WHERE ("topic" IS NOT NULL);

CREATE TABLE IF NOT EXISTS "ai_conversations" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
  "mode" text NOT NULL,
  "title" text NOT NULL,
  "context_module_id" integer REFERENCES "public"."learning_modules"("id") ON DELETE set null,
  "context_stage_key" text,
  "context_resource_id" integer REFERENCES "public"."knowledge_resources"("id") ON DELETE set null,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "chk_ai_conversations_mode" CHECK ("mode" IN ('advisor', 'tutor', 'ask_anything', 'practice_partner'))
);

CREATE INDEX IF NOT EXISTS "idx_ai_conversations_user_updated" ON "ai_conversations" USING btree ("user_id", "updated_at");
CREATE INDEX IF NOT EXISTS "idx_ai_conversations_user_context" ON "ai_conversations" USING btree ("user_id", "mode", "context_module_id", "context_resource_id");

CREATE TABLE IF NOT EXISTS "ai_messages" (
  "id" serial PRIMARY KEY NOT NULL,
  "conversation_id" integer NOT NULL REFERENCES "public"."ai_conversations"("id") ON DELETE cascade,
  "role" text NOT NULL,
  "content" text NOT NULL,
  "sources_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "examples_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "insufficient_sources" boolean DEFAULT false NOT NULL,
  "metadata_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_ai_messages_conversation_created" ON "ai_messages" USING btree ("conversation_id", "created_at");
