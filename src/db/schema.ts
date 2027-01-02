import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ---------------------------------------------------------------------------
// 1. Identity & Access Control (RBAC)
// ---------------------------------------------------------------------------

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(), // Firebase Auth UID (or pending:<email> until first sign-in)
    email: text('email').notNull().unique(),
    fullName: text('full_name').notNull(),
    avatarUrl: text('avatar_url'),
    department: text('department'),
    jobTitle: text('job_title'),
    employeeCode: text('employee_code').unique(),
    isActive: boolean('is_active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_users_department').on(table.department),
    index('idx_users_is_active').on(table.isActive),
  ],
);

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(), // 'employee' | 'learning_academy' | 'system_admin'
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const userRoles = pgTable(
  'user_roles',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: integer('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    assignedBy: integer('assigned_by').references(() => users.id, { onDelete: 'set null' }),
    assignedAt: timestamp('assigned_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_user_roles_user_role').on(table.userId, table.roleId),
    index('idx_user_roles_role_id').on(table.roleId),
  ],
);

// ---------------------------------------------------------------------------
// 2. Learning Catalog, Progress & Completion
// ---------------------------------------------------------------------------

export const moduleCategories = pgTable('module_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const learningModules = pgTable(
  'learning_modules',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull().unique(),
    title: text('title').notNull(),
    summary: text('summary'),
    categoryId: integer('category_id').references(() => moduleCategories.id, {
      onDelete: 'set null',
    }),
    // Tier maps to 3.3.9 Base XP rules: light (50), standard (100), extended (150)
    learningTier: text('learning_tier').notNull(),
    competencyLevel: text('competency_level').notNull().default('L1'), // 'L1' | 'L2' | 'L3' | 'L4'
    navigationMode: text('navigation_mode').notNull().default('sequential'), // 'sequential' | 'guided_flexible' | 'hybrid'
    worksheetRequirement: text('worksheet_requirement').notNull().default('none'), // 'none' | 'optional' | 'required'
    learningObjectives: jsonb('learning_objectives').$type<string[]>().notNull().default([]),
    topics: jsonb('topics').$type<string[]>().notNull().default([]),
    worksheetPrompt: text('worksheet_prompt'),
    evaluationPassingScore: integer('evaluation_passing_score').default(70),
    imageUrl: text('image_url'),
    estimatedMinutes: integer('estimated_minutes'),
    status: text('status').notNull().default('draft'),
    requiresWorksheet: boolean('requires_worksheet').notNull().default(false),
    requiresMandatoryEvaluation: boolean('requires_mandatory_evaluation').notNull().default(false),
    feedbackIsMandatory: boolean('feedback_is_mandatory').notNull().default(false),
    requiredStagesConfig: jsonb('required_stages_config').$type<string[]>().notNull().default([]),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_learning_modules_category').on(table.categoryId),
    index('idx_learning_modules_status_tier').on(table.status, table.learningTier),
    index('idx_learning_modules_competency').on(table.competencyLevel),
    check(
      'chk_learning_modules_tier',
      sql`${table.learningTier} IN ('light', 'standard', 'extended')`,
    ),
    check(
      'chk_learning_modules_competency',
      sql`${table.competencyLevel} IN ('L1', 'L2', 'L3', 'L4')`,
    ),
    check(
      'chk_learning_modules_navigation',
      sql`${table.navigationMode} IN ('sequential', 'guided_flexible', 'hybrid')`,
    ),
    check(
      'chk_learning_modules_worksheet_req',
      sql`${table.worksheetRequirement} IN ('none', 'optional', 'required')`,
    ),
    check(
      'chk_learning_modules_passing_score',
      sql`${table.evaluationPassingScore} IS NULL OR (${table.evaluationPassingScore} >= 0 AND ${table.evaluationPassingScore} <= 100)`,
    ),
    check(
      'chk_learning_modules_status',
      sql`${table.status} IN ('draft', 'published', 'archived')`,
    ),
  ],
);

export const learningStages = pgTable(
  'learning_stages',
  {
    id: serial('id').primaryKey(),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'cascade' }),
    stageKey: text('stage_key').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    title: text('title').notNull(),
    stageType: text('stage_type').notNull(), // 'overview' | 'content' | 'activity' | 'worksheet' | 'evaluation' | 'feedback'
    isRequired: boolean('is_required').notNull().default(true),
    contentBody: text('content_body').notNull().default(''),
    estimatedMinutes: integer('estimated_minutes'),
    activityConfig: jsonb('activity_config').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_learning_stages_module_key').on(table.moduleId, table.stageKey),
    index('idx_learning_stages_module_order').on(table.moduleId, table.sortOrder),
    check(
      'chk_learning_stages_type',
      sql`${table.stageType} IN ('overview', 'content', 'activity', 'worksheet', 'evaluation', 'feedback')`,
    ),
  ],
);

export const worksheetSubmissions = pgTable(
  'worksheet_submissions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'cascade' }),
    responseText: text('response_text').notNull(),
    actionPlan: text('action_plan'),
    status: text('status').notNull().default('draft'), // 'draft' | 'submitted'
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_worksheet_submissions_user_module').on(table.userId, table.moduleId),
    check(
      'chk_worksheet_submissions_status',
      sql`${table.status} IN ('draft', 'submitted')`,
    ),
  ],
);

export const evaluationAttempts = pgTable(
  'evaluation_attempts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'cascade' }),
    answers: jsonb('answers').$type<Record<string, number>>().notNull().default({}),
    scorePercent: integer('score_percent').notNull(),
    passed: boolean('passed').notNull().default(false),
    attemptedAt: timestamp('attempted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_evaluation_attempts_user_module').on(table.userId, table.moduleId),
    check(
      'chk_evaluation_attempts_score',
      sql`${table.scorePercent} >= 0 AND ${table.scorePercent} <= 100`,
    ),
  ],
);

export const moduleFeedback = pgTable(
  'module_feedback',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_module_feedback_user_module').on(table.userId, table.moduleId),
    check('chk_module_feedback_rating', sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
  ],
);

export const moduleProgress = pgTable(
  'module_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'cascade' }),
    status: text('status').notNull().default('not_started'),
    progressPercent: integer('progress_percent').notNull().default(0),
    completedStages: jsonb('completed_stages').$type<string[]>().notNull().default([]),
    worksheetSubmitted: boolean('worksheet_submitted').notNull().default(false),
    evaluationPassed: boolean('evaluation_passed').notNull().default(false),
    mandatoryRequirementsMet: boolean('mandatory_requirements_met').notNull().default(false),
    feedbackSubmitted: boolean('feedback_submitted').notNull().default(false),
    startedAt: timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    lastAccessedAt: timestamp('last_accessed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_module_progress_user_module').on(table.userId, table.moduleId),
    index('idx_module_progress_status').on(table.status),
    check(
      'chk_module_progress_status',
      sql`${table.status} IN ('not_started', 'in_progress', 'completed')`,
    ),
    check(
      'chk_module_progress_percent',
      sql`${table.progressPercent} >= 0 AND ${table.progressPercent} <= 100`,
    ),
  ],
);

export const activityEvents = pgTable(
  'activity_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id').references(() => learningModules.id, { onDelete: 'set null' }),
    eventType: text('event_type').notNull(),
    activityKey: text('activity_key').notNull(),
    isQualifyingForStreak: boolean('is_qualifying_for_streak').notNull().default(false),
    isOptionalActivity: boolean('is_optional_activity').notNull().default(false),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_activity_events_user_occurred').on(table.userId, table.occurredAt),
    index('idx_activity_events_module').on(table.moduleId),
    index('idx_activity_events_key').on(table.activityKey),
  ],
);

export const completionRecords = pgTable(
  'completion_records',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id')
      .notNull()
      .references(() => learningModules.id, { onDelete: 'restrict' }),
    progressId: integer('progress_id').references(() => moduleProgress.id, {
      onDelete: 'set null',
    }),
    completionCriteriaSnapshot: jsonb('completion_criteria_snapshot')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
    verifiedBy: integer('verified_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_completion_records_user_module').on(table.userId, table.moduleId),
    index('idx_completion_records_completed_at').on(table.completedAt),
  ],
);

// ---------------------------------------------------------------------------
// 3. Gamification Foundation (Single Source of Truth: 3.3.9)
// ---------------------------------------------------------------------------

export const xpRules = pgTable(
  'xp_rules',
  {
    id: serial('id').primaryKey(),
    ruleCode: text('rule_code').notNull().unique(),
    learningTier: text('learning_tier'), // 'light' | 'standard' | 'extended' | null (for optional bonus)
    awardType: text('award_type').notNull(), // 'base' | 'bonus'
    xpAmount: integer('xp_amount').notNull(),
    isEligible: boolean('is_eligible').notNull().default(true),
    description: text('description').notNull(),
    sourceReference: text('source_reference')
      .notNull()
      .default('3.3.9 Gamification & Learning Progress'),
    isActive: boolean('is_active').notNull().default(true),
    updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('chk_xp_rules_award_type', sql`${table.awardType} IN ('base', 'bonus')`),
    check(
      'chk_xp_rules_tier',
      sql`${table.learningTier} IS NULL OR ${table.learningTier} IN ('light', 'standard', 'extended')`,
    ),
    check('chk_xp_rules_amount_non_negative', sql`${table.xpAmount} >= 0`),
  ],
);

export const xpTransactions = pgTable(
  'xp_transactions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    moduleId: integer('module_id').references(() => learningModules.id, { onDelete: 'set null' }),
    activityEventId: integer('activity_event_id').references(() => activityEvents.id, {
      onDelete: 'set null',
    }),
    xpRuleId: integer('xp_rule_id')
      .notNull()
      .references(() => xpRules.id, { onDelete: 'restrict' }),
    transactionType: text('transaction_type').notNull(), // 'base' | 'bonus' | 'adjustment'
    xpDelta: integer('xp_delta').notNull(),
    // Prevents awarding XP more than once for the exact same activity/completion
    idempotencyKey: text('idempotency_key').notNull().unique(),
    reason: text('reason').notNull(),
    awardedAt: timestamp('awarded_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_xp_transactions_user_awarded').on(table.userId, table.awardedAt),
    index('idx_xp_transactions_module').on(table.moduleId),
    check(
      'chk_xp_transactions_type',
      sql`${table.transactionType} IN ('base', 'bonus', 'adjustment')`,
    ),
  ],
);

export const levels = pgTable('levels', {
  id: serial('id').primaryKey(),
  levelNumber: integer('level_number').notNull().unique(),
  title: text('title').notNull(),
  // Thresholds intentionally nullable — never fabricate thresholds before official 3.3.9 input
  minXp: integer('min_xp'),
  maxXp: integer('max_xp'),
  isConfigured: boolean('is_configured').notNull().default(false),
  isActive: boolean('is_active').notNull().default(false),
  updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  criteriaType: text('criteria_type').notNull(),
  criteriaConfig: jsonb('criteria_config').$type<Record<string, unknown>>().notNull().default({}),
  iconKey: text('icon_key'),
  isActive: boolean('is_active').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const learningStreaks = pgTable('learning_streaks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  // Weekly consistency streak: >= 1 qualifying learning activity per ISO week
  currentStreakWeeks: integer('current_streak_weeks').notNull().default(0),
  longestStreakWeeks: integer('longest_streak_weeks').notNull().default(0),
  lastActiveIsoWeek: text('last_active_iso_week'), // e.g., '2026-W52'
  totalActiveWeeks: integer('total_active_weeks').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// 4. Notifications & Delivery Preferences
// ---------------------------------------------------------------------------

export const notificationEvents = pgTable(
  'notification_events',
  {
    id: serial('id').primaryKey(),
    eventCode: text('event_code').notNull().unique(),
    category: text('category').notNull(),
    title: text('title').notNull(),
    deliveryMechanism: text('delivery_mechanism').notNull(), // 'in_app' | 'weekly_digest' | 'reinforcement' | 'event_email'
    description: text('description'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'chk_notification_events_mechanism',
      sql`${table.deliveryMechanism} IN ('in_app', 'weekly_digest', 'reinforcement', 'event_email')`,
    ),
  ],
);

export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eventId: integer('event_id').references(() => notificationEvents.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    category: text('category').notNull(),
    deliveryMechanism: text('delivery_mechanism').notNull().default('in_app'),
    relatedModuleId: integer('related_module_id').references(() => learningModules.id, {
      onDelete: 'set null',
    }),
    isRead: boolean('is_read').notNull().default(false),
    readAt: timestamp('read_at', { withTimezone: true }),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_notifications_user_read_created').on(table.userId, table.isRead, table.createdAt),
    index('idx_notifications_category').on(table.category),
  ],
);

export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eventId: integer('event_id')
      .notNull()
      .references(() => notificationEvents.id, { onDelete: 'cascade' }),
    inAppEnabled: boolean('in_app_enabled').notNull().default(true),
    emailEnabled: boolean('email_enabled').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_notification_prefs_user_event').on(table.userId, table.eventId),
  ],
);

// ---------------------------------------------------------------------------
// 5. Security & Governance Audit Trail
// ---------------------------------------------------------------------------

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    beforeState: jsonb('before_state').$type<Record<string, unknown> | null>(),
    afterState: jsonb('after_state').$type<Record<string, unknown> | null>(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_audit_logs_actor_created').on(table.actorUserId, table.createdAt),
    index('idx_audit_logs_resource').on(table.resourceType, table.resourceId),
  ],
);

// ---------------------------------------------------------------------------
// 6. Isolated System Verification Table (Non-destructive CRUD Testing)
// ---------------------------------------------------------------------------

export const systemTestRecords = pgTable('system_test_records', {
  id: serial('id').primaryKey(),
  testIdentifier: text('test_identifier').notNull().unique(),
  testValue: text('test_value').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// 7. Knowledge Hub (Draft LMS 3.3.5 & 5.1–5.8 — Standalone Reference Library)
// ---------------------------------------------------------------------------

export const knowledgeResourceTypes = pgTable('knowledge_resource_types', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export interface KnowledgePublicationChecklist {
  relevantAndUseful: boolean;
  standaloneComplete: boolean;
  accurateAndCurrent: boolean;
  clearLanguage: boolean;
  completeMetadata: boolean;
  clearUsageRights: boolean;
  accessAndDownloadConfigured: boolean;
  academyReviewedApproved: boolean;
}

export const knowledgeResources = pgTable(
  'knowledge_resources',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    // Category per 5.5 reuses module_categories ('soft-skills' | 'supporting-technical-skills')
    categoryId: integer('category_id')
      .notNull()
      .references(() => moduleCategories.id, { onDelete: 'restrict' }),
    // Resource Type per 5.1 uses the seeded types in knowledge_resource_types
    resourceTypeId: integer('resource_type_id')
      .notNull()
      .references(() => knowledgeResourceTypes.id, { onDelete: 'restrict' }),
    // Content Format per 5.5: 'article' | 'video' | 'pdf' | 'presentation'
    contentFormat: text('content_format').notNull(),
    // Topic multi-tags per 5.5
    topics: jsonb('topics').$type<string[]>().notNull().default([]),
    authorSource: text('author_source').notNull(),
    revision: integer('revision').notNull().default(0),
    edition: integer('edition'),
    pendingEdit: jsonb('pending_edit').$type<import('../shared/types.ts').AdminKnowledgeUpsertInput>(),
    // MVP delivery: structured text content and/or validated external URLs (no object storage)
    contentBody: text('content_body'),
    resourceUrl: text('resource_url'),
    downloadUrl: text('download_url'),
    allowDownload: boolean('allow_download').notNull().default(false),
    // Internal metadata (NOT displayed to Employees per 5.5 table)
    contentOwnerId: integer('content_owner_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    accessRights: text('access_rights'),
    version: text('version'),
    publishDate: timestamp('publish_date', { withTimezone: true }),
    reviewDate: timestamp('review_date', { withTimezone: true }),
    // Publication lifecycle & 8-point readiness checklist per 5.7 & 5.8
    status: text('status').notNull().default('draft'),
    publicationChecklist: jsonb('publication_checklist')
      .$type<KnowledgePublicationChecklist>()
      .notNull()
      .default({
        relevantAndUseful: false,
        standaloneComplete: false,
        accurateAndCurrent: false,
        clearLanguage: false,
        completeMetadata: false,
        clearUsageRights: false,
        accessAndDownloadConfigured: false,
        academyReviewedApproved: false,
      }),
    reviewedBy: integer('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_knowledge_page').on(table.status, table.updatedAt, table.id),
    index('idx_knowledge_title').on(table.status, table.title, table.id),
    index('idx_knowledge_resources_status_cat').on(table.status, table.categoryId),
    index('idx_knowledge_resources_status_type').on(table.status, table.resourceTypeId),
    index('idx_knowledge_resources_status_format').on(table.status, table.contentFormat),
    check(
      'chk_knowledge_resources_format',
      sql`${table.contentFormat} IN ('article', 'video', 'pdf', 'presentation')`,
    ),
    check(
      'chk_knowledge_resources_status',
      sql`${table.status} IN ('draft', 'published', 'archived')`,
    ),
  ],
);

export const knowledgeBookmarks = pgTable(
  'knowledge_bookmarks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    resourceId: integer('resource_id')
      .notNull()
      .references(() => knowledgeResources.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_knowledge_bookmarks_user_resource').on(table.userId, table.resourceId),
    index('idx_knowledge_bookmarks_user_created').on(table.userId, table.createdAt),
  ],
);

export const knowledgeUsageEvents = pgTable(
  'knowledge_usage_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    resourceId: integer('resource_id')
      .notNull()
      .references(() => knowledgeResources.id, { onDelete: 'cascade' }),
    eventType: text('event_type').notNull(), // 'access' | 'download' | 'bookmark' | 'share'
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_knowledge_usage_resource_type').on(table.resourceId, table.eventType),
    index('idx_knowledge_usage_user_type_created').on(
      table.userId,
      table.eventType,
      table.createdAt,
    ),
    check(
      'chk_knowledge_usage_event_type',
      sql`${table.eventType} IN ('access', 'download', 'bookmark', 'share')`,
    ),
  ],
);

export const knowledgeResourceRelations = pgTable(
  'knowledge_resource_relations',
  {
    id: serial('id').primaryKey(),
    sourceResourceId: integer('source_resource_id')
      .notNull()
      .references(() => knowledgeResources.id, { onDelete: 'cascade' }),
    relatedResourceId: integer('related_resource_id').references(() => knowledgeResources.id, {
      onDelete: 'cascade',
    }),
    relatedModuleId: integer('related_module_id').references(() => learningModules.id, {
      onDelete: 'cascade',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_knowledge_relations_source').on(table.sourceResourceId),
    check(
      'chk_knowledge_relations_exactly_one_target',
      sql`(${table.relatedResourceId} IS NOT NULL AND ${table.relatedModuleId} IS NULL) OR (${table.relatedResourceId} IS NULL AND ${table.relatedModuleId} IS NOT NULL)`,
    ),
    check(
      'chk_knowledge_relations_no_self',
      sql`${table.relatedResourceId} IS NULL OR ${table.relatedResourceId} <> ${table.sourceResourceId}`,
    ),
  ],
);

// ---------------------------------------------------------------------------
// Drizzle Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many, one }) => ({
  userRoles: many(userRoles),
  moduleProgress: many(moduleProgress),
  activityEvents: many(activityEvents),
  completionRecords: many(completionRecords),
  xpTransactions: many(xpTransactions),
  learningStreak: one(learningStreaks),
  notifications: many(notifications),
  notificationPreferences: many(notificationPreferences),
  knowledgeBookmarks: many(knowledgeBookmarks),
  knowledgeUsageEvents: many(knowledgeUsageEvents),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  userRoles: many(userRoles),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, { fields: [userRoles.userId], references: [users.id] }),
  role: one(roles, { fields: [userRoles.roleId], references: [roles.id] }),
}));

export const moduleCategoriesRelations = relations(moduleCategories, ({ many }) => ({
  modules: many(learningModules),
  knowledgeResources: many(knowledgeResources),
}));

export const learningModulesRelations = relations(learningModules, ({ one, many }) => ({
  category: one(moduleCategories, {
    fields: [learningModules.categoryId],
    references: [moduleCategories.id],
  }),
  stages: many(learningStages),
  progressEntries: many(moduleProgress),
  completions: many(completionRecords),
  worksheetSubmissions: many(worksheetSubmissions),
  evaluationAttempts: many(evaluationAttempts),
  feedbackEntries: many(moduleFeedback),
}));

export const learningStagesRelations = relations(learningStages, ({ one }) => ({
  module: one(learningModules, {
    fields: [learningStages.moduleId],
    references: [learningModules.id],
  }),
}));

export const knowledgeResourceTypesRelations = relations(knowledgeResourceTypes, ({ many }) => ({
  resources: many(knowledgeResources),
}));

export const knowledgeResourcesRelations = relations(knowledgeResources, ({ one, many }) => ({
  category: one(moduleCategories, {
    fields: [knowledgeResources.categoryId],
    references: [moduleCategories.id],
  }),
  resourceType: one(knowledgeResourceTypes, {
    fields: [knowledgeResources.resourceTypeId],
    references: [knowledgeResourceTypes.id],
  }),
  bookmarks: many(knowledgeBookmarks),
  usageEvents: many(knowledgeUsageEvents),
}));

// ---------------------------------------------------------------------------
// 8. Learning Community (Draft LMS Workflow 3.3.6 — Zero XP / Separate from Knowledge Hub)
// ---------------------------------------------------------------------------

export const communityPosts = pgTable(
  'community_posts',
  {
    id: serial('id').primaryKey(),
    authorUserId: integer('author_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    postType: text('post_type').notNull(), // 'discussion' | 'question' | 'shared_resource' | 'shared_module'
    title: text('title'),
    body: text('body').notNull(),
    categoryId: integer('category_id').references(() => moduleCategories.id, {
      onDelete: 'set null',
    }),
    sharedResourceId: integer('shared_resource_id').references(() => knowledgeResources.id, {
      onDelete: 'set null',
    }),
    sharedModuleId: integer('shared_module_id').references(() => learningModules.id, {
      onDelete: 'set null',
    }),
    status: text('status').notNull().default('active'), // 'active' | 'hidden' | 'removed'
    moderatedBy: integer('moderated_by').references(() => users.id, { onDelete: 'set null' }),
    moderatedAt: timestamp('moderated_at', { withTimezone: true }),
    moderationReason: text('moderation_reason'),
    shareCount: integer('share_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_community_page').on(table.status, table.createdAt, table.id),
    index('idx_community_posts_status_created').on(table.status, table.createdAt),
    index('idx_community_posts_author_created').on(table.authorUserId, table.createdAt),
    index('idx_community_posts_category_status').on(table.categoryId, table.status),
    check(
      'chk_community_posts_type',
      sql`${table.postType} IN ('discussion', 'question', 'shared_resource', 'shared_module')`,
    ),
    check(
      'chk_community_posts_status',
      sql`${table.status} IN ('active', 'hidden', 'removed')`,
    ),
    check(
      'chk_community_posts_share_count_non_negative',
      sql`${table.shareCount} >= 0`,
    ),
    check(
      'chk_community_posts_share_target',
      sql`(${table.postType} = 'shared_resource' AND ${table.sharedModuleId} IS NULL) OR (${table.postType} = 'shared_module' AND ${table.sharedResourceId} IS NULL) OR (${table.postType} IN ('discussion', 'question') AND ${table.sharedResourceId} IS NULL AND ${table.sharedModuleId} IS NULL)`,
    ),
  ],
);

export const communityComments = pgTable(
  'community_comments',
  {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
      .notNull()
      .references(() => communityPosts.id, { onDelete: 'cascade' }),
    authorUserId: integer('author_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    status: text('status').notNull().default('active'), // 'active' | 'hidden' | 'removed'
    moderatedBy: integer('moderated_by').references(() => users.id, { onDelete: 'set null' }),
    moderatedAt: timestamp('moderated_at', { withTimezone: true }),
    moderationReason: text('moderation_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_community_comments_post_status_created').on(
      table.postId,
      table.status,
      table.createdAt,
    ),
    check(
      'chk_community_comments_status',
      sql`${table.status} IN ('active', 'hidden', 'removed')`,
    ),
  ],
);

export const communityReactions = pgTable(
  'community_reactions',
  {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
      .notNull()
      .references(() => communityPosts.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reactionType: text('reaction_type').notNull().default('like'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_community_reactions_post_user').on(table.postId, table.userId),
    index('idx_community_reactions_user').on(table.userId),
    check('chk_community_reactions_type', sql`${table.reactionType} = 'like'`),
  ],
);

export const communitySavedPosts = pgTable(
  'community_saved_posts',
  {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
      .notNull()
      .references(() => communityPosts.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_community_saved_posts_post_user').on(table.postId, table.userId),
    index('idx_community_saved_posts_user_created').on(table.userId, table.createdAt),
  ],
);

export const communityReports = pgTable(
  'community_reports',
  {
    id: serial('id').primaryKey(),
    reporterUserId: integer('reporter_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    targetType: text('target_type').notNull(), // 'post' | 'comment'
    postId: integer('post_id').references(() => communityPosts.id, { onDelete: 'cascade' }),
    commentId: integer('comment_id').references(() => communityComments.id, {
      onDelete: 'cascade',
    }),
    reason: text('reason').notNull(),
    details: text('details'),
    status: text('status').notNull().default('open'), // 'open' | 'action_taken' | 'dismissed'
    reviewedBy: integer('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    resolutionNote: text('resolution_note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_community_reports_status_created').on(table.status, table.createdAt),
    index('idx_community_reports_reporter').on(table.reporterUserId, table.createdAt),
    check('chk_community_reports_target_type', sql`${table.targetType} IN ('post', 'comment')`),
    check(
      'chk_community_reports_status',
      sql`${table.status} IN ('open', 'action_taken', 'dismissed')`,
    ),
    check(
      'chk_community_reports_exactly_one_target',
      sql`(${table.targetType} = 'post' AND ${table.postId} IS NOT NULL AND ${table.commentId} IS NULL) OR (${table.targetType} = 'comment' AND ${table.commentId} IS NOT NULL AND ${table.postId} IS NULL)`,
    ),
  ],
);

// ---------------------------------------------------------------------------
// 9. Persistent Learning Interests & AI Learning Companion (Workflow 3.3.7)
// ---------------------------------------------------------------------------

export const userLearningInterests = pgTable(
  'user_learning_interests',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    interestType: text('interest_type').notNull(), // 'category' | 'topic'
    categoryId: integer('category_id').references(() => moduleCategories.id, {
      onDelete: 'cascade',
    }),
    topic: text('topic'),
    label: text('label').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_user_learning_interests_user').on(table.userId),
    uniqueIndex('uq_user_learning_interests_user_cat')
      .on(table.userId, table.categoryId)
      .where(sql`${table.categoryId} IS NOT NULL`),
    uniqueIndex('uq_user_learning_interests_user_topic')
      .on(table.userId, table.topic)
      .where(sql`${table.topic} IS NOT NULL`),
    check('chk_user_learning_interests_type', sql`${table.interestType} IN ('category', 'topic')`),
    check(
      'chk_user_learning_interests_exactly_one',
      sql`(${table.interestType} = 'category' AND ${table.categoryId} IS NOT NULL AND ${table.topic} IS NULL) OR (${table.interestType} = 'topic' AND ${table.topic} IS NOT NULL AND ${table.categoryId} IS NULL)`,
    ),
  ],
);

export const aiConversations = pgTable(
  'ai_conversations',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mode: text('mode').notNull(), // 'advisor' | 'tutor' | 'ask_anything' | 'practice_partner'
    title: text('title').notNull(),
    contextModuleId: integer('context_module_id').references(() => learningModules.id, {
      onDelete: 'set null',
    }),
    contextStageKey: text('context_stage_key'),
    contextResourceId: integer('context_resource_id').references(() => knowledgeResources.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_ai_conversations_user_updated').on(table.userId, table.updatedAt),
    index('idx_ai_conversations_user_context').on(
      table.userId,
      table.mode,
      table.contextModuleId,
      table.contextResourceId,
    ),
    check(
      'chk_ai_conversations_mode',
      sql`${table.mode} IN ('advisor', 'tutor', 'ask_anything', 'practice_partner')`,
    ),
  ],
);

export const aiMessages = pgTable(
  'ai_messages',
  {
    id: serial('id').primaryKey(),
    conversationId: integer('conversation_id')
      .notNull()
      .references(() => aiConversations.id, { onDelete: 'cascade' }),
    role: text('role').notNull(), // 'user' | 'assistant'
    content: text('content').notNull(),
    sourcesJson: jsonb('sources_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    examplesJson: jsonb('examples_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    insufficientSources: boolean('insufficient_sources').notNull().default(false),
    metadataJson: jsonb('metadata_json').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_ai_messages_conversation_created').on(table.conversationId, table.createdAt)],
);
