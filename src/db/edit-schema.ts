import { integer, jsonb, serial, uniqueIndex, pgTable, timestamp } from 'drizzle-orm/pg-core';
import type { AdminModuleUpsertInput } from '../shared/types.ts';
import { learningModules, users } from './schema.ts';

export const moduleEdits = pgTable('module_edits', {
  moduleId: integer('module_id').primaryKey().references(() => learningModules.id),
  revision: integer('revision').notNull(),
  draft: jsonb('draft').$type<AdminModuleUpsertInput>(),
  reviewedBy: integer('reviewed_by').references(() => users.id),
  publishedBy: integer('published_by').references(() => users.id),
  publishedBonus: jsonb('published_bonus').$type<Record<string, number>>().notNull().default({}),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const moduleEditions = pgTable('module_editions', {
  id: serial('id').primaryKey(),
  moduleId: integer('module_id').notNull().references(() => learningModules.id),
  revision: integer('revision').notNull(),
  publishedBy: integer('published_by').notNull().references(() => users.id),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
  snapshot: jsonb('snapshot').$type<AdminModuleUpsertInput>().notNull(),
}, t => [uniqueIndex('uq_module_edition').on(t.moduleId,t.revision)]);
