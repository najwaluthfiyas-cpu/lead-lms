import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const requestWindows = pgTable('request_windows', {
  bucket: text('bucket').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone:true }).notNull(),
  hits: integer('hits').notNull(),
});
