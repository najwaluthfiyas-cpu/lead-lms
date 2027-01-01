import type { ActivityAnswer } from '../shared/types.ts';
import { sql } from 'drizzle-orm';
import { check, integer, json, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { users, learningModules, moduleProgress } from './schema.ts';

export const activityResponses = pgTable('activity_responses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  moduleId: integer('module_id').notNull().references(() => learningModules.id),
  stageKey: text('stage_key').notNull(),
  answer: json('answer').$type<ActivityAnswer>().notNull(),
  scorePercent: integer('score_percent'),
  attemptNumber: integer('attempt_number').notNull(),
  answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [
  check('response_size', sql`json_typeof(${t.answer}) = 'object' AND octet_length(${t.answer}::text) <= 20000`),
  check('response_score', sql`${t.scorePercent} BETWEEN 0 AND 100`),
  check('response_attempt', sql`${t.attemptNumber} > 0`),
  uniqueIndex('uq_activity_attempt').on(t.userId, t.moduleId, t.stageKey, t.attemptNumber),
]);

export const learningPositions = pgTable('learning_positions', {
  progressId: integer('progress_id').primaryKey().references(() => moduleProgress.id),
  stageKey: text('stage_key').notNull(),
});
