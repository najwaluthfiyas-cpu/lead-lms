-- Additive migration: add topics/keywords column to learning_modules for content-driven Learning Interests
ALTER TABLE "learning_modules" ADD COLUMN IF NOT EXISTS "topics" jsonb NOT NULL DEFAULT '[]'::jsonb;
