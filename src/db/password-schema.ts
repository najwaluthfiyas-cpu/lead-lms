import { integer, pgTable, timestamp } from 'drizzle-orm/pg-core';
import { users } from './schema.ts';

// No row for existing Google accounts. A null timestamp means first sign-in.
export const userPasswordAccess = pgTable('user_password_access', {
  userId: integer('user_id').primaryKey().references(() => users.id, { onDelete: 'restrict' }),
  changedAt: timestamp('changed_at', { withTimezone: true }),
});
