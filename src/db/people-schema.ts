import { sql } from 'drizzle-orm';
import { boolean, check, integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { users } from './schema.ts';

export const registry = pgTable('employee_registry', {
  employeeCode: text('employee_code').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  userId: integer('user_id').unique().references(() => users.id, { onDelete: 'restrict' }),
}, t => [
  check('chk_registry_email', sql`${t.email} = lower(trim(${t.email}))`),
  check('chk_registry_code', sql`${t.employeeCode} = upper(trim(${t.employeeCode}))`),
]);

export const supervisorMembers = pgTable('supervisor_members', {
  supervisorId: integer('supervisor_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  memberId: integer('member_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  active: boolean('active').notNull().default(true),
}, t => [
  primaryKey({ columns: [t.supervisorId, t.memberId] }),
  check('chk_supervisor_member', sql`${t.supervisorId} <> ${t.memberId}`),
]);
