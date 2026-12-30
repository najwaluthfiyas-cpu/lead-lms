import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityEvents,
  auditLogs,
  completionRecords,
  knowledgeBookmarks,
  knowledgeResources,
  knowledgeResourceTypes,
  knowledgeUsageEvents,
  learningModules,
  learningStreaks,
  levels,
  moduleCategories,
  moduleProgress,
  notificationEvents,
  notifications,
  roles,
  systemTestRecords,
  userLearningInterests,
  userRoles,
  users,
  xpRules,
  xpTransactions,
} from './schema.ts';
import {
  resolvePrimaryRole,
  topicMatchesText,
  type AdminUserRow,
  type AuditLogRow,
  type AuthUserProfile,
  type DeliveryMechanism,
  type EmployeeHomeDashboardData,
  type HealthStatus,
  type HomeRecommendedResourceItem,
  type KnowledgeContentFormat,
  type LearningTier,
  type NotificationEventSummary,
  type RoleCode,
  type RoleDefinition,
  type UserLearningSummary,
  type XpRuleSummary,
} from '../shared/types.ts';

const DB_ERROR_MESSAGE = 'Database query failed. Please try again later.';

export const SEED_ROLES: Array<{ code: RoleCode; name: string; description: string }> = [
  {
    code: 'employee',
    name: 'Employee',
    description:
      'Accesses assigned learning activities, modules, Knowledge Hub, community, and personal progress.',
  },
  {
    code: 'learning_academy',
    name: 'Learning Academy',
    description:
      'Manages learning modules, curriculum content, evaluations, activity monitoring, and learning analytics.',
  },
  {
    code: 'system_admin',
    name: 'System Admin',
    description:
      'Manages platform users, RBAC role assignments, system configuration, gamification governance, and audit logs.',
  },
];

// Single source of truth: Tab workflow 3.3.9 Gamification & Learning Progress
export const SEED_XP_RULES: Array<{
  ruleCode: string;
  learningTier: 'light' | 'standard' | 'extended';
  awardType: 'base';
  xpAmount: number;
  description: string;
}> = [
  {
    ruleCode: 'base_light_learning',
    learningTier: 'light',
    awardType: 'base',
    xpAmount: 50,
    description:
      'Base XP awarded once after all mandatory completion requirements for a Light Learning module are met.',
  },
  {
    ruleCode: 'base_standard_learning',
    learningTier: 'standard',
    awardType: 'base',
    xpAmount: 100,
    description:
      'Base XP awarded once after all mandatory completion requirements for a Standard Learning module are met.',
  },
  {
    ruleCode: 'base_extended_learning',
    learningTier: 'extended',
    awardType: 'base',
    xpAmount: 150,
    description:
      'Base XP awarded once after all mandatory completion requirements for an Extended Learning module are met.',
  },
];

export const SEED_NOTIFICATION_EVENTS: Array<{
  eventCode: string;
  category: string;
  title: string;
  deliveryMechanism: DeliveryMechanism;
  description: string;
}> = [
  {
    eventCode: 'learning_reminder',
    category: 'Learning Reminder',
    title: 'Active Learning Reminder',
    deliveryMechanism: 'in_app',
    description: 'Reminder to continue in-progress modules with remaining mandatory requirements.',
  },
  {
    eventCode: 'to_learn_reminder',
    category: 'To Learn Reminder',
    title: 'Saved To-Learn Queue Reminder',
    deliveryMechanism: 'weekly_digest',
    description: 'Included in the weekly Personalized Learning Digest for queued modules.',
  },
  {
    eventCode: 'weekly_consistency',
    category: 'Weekly Consistency',
    title: 'Weekly Learning Streak Reminder',
    deliveryMechanism: 'weekly_digest',
    description: 'Encourages at least one qualifying learning activity per week to keep the streak.',
  },
  {
    eventCode: 'milestone',
    category: 'Milestone',
    title: 'Learning Milestone Reached',
    deliveryMechanism: 'event_email',
    description: 'Triggered when a learner completes a configured learning milestone.',
  },
  {
    eventCode: 'achievement_notification',
    category: 'Achievement Notification',
    title: 'Achievement Unlocked',
    deliveryMechanism: 'event_email',
    description: 'Triggered when an achievement rule defined by Learning Academy is fulfilled.',
  },
  {
    eventCode: 'new_learning_content',
    category: 'New Learning Content',
    title: 'New Module Published',
    deliveryMechanism: 'weekly_digest',
    description: 'Digest notification highlighting newly published modules relevant to the employee.',
  },
  {
    eventCode: 'community_interaction',
    category: 'Community Interaction',
    title: 'Learning Community Activity',
    deliveryMechanism: 'in_app',
    description: 'Alerts for replies or discussions in the Learning Community.',
  },
  {
    eventCode: 'learning_reinforcement',
    category: 'Learning Reinforcement',
    title: 'Post-Completion Reinforcement',
    deliveryMechanism: 'reinforcement',
    description: 'Scheduled reinforcement prompts based on module completion timing.',
  },
  {
    eventCode: 'reward_notification',
    category: 'Reward Notification',
    title: 'Reward Eligibility Update',
    deliveryMechanism: 'event_email',
    description: 'Event-triggered notice for eligible learning rewards and recognition.',
  },
];

export const SEED_MODULE_CATEGORIES: Array<{
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}> = [
  {
    slug: 'soft-skills',
    name: 'Soft Skills',
    description:
      'Communication, leadership, collaboration, problem solving, and professional mindset development.',
    sortOrder: 1,
  },
  {
    slug: 'supporting-technical-skills',
    name: 'Supporting Technical Skills',
    description:
      'Applied technical literacy, data & digital tools, productivity workflows, and operational excellence.',
    sortOrder: 2,
  },
];


export async function checkDatabaseHealth(): Promise<HealthStatus> {
  const startedAt = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    return {
      status: 'ok',
      service: 'LEAD LMS API',
      timestamp: new Date().toISOString(),
      database: {
        connected: true,
        dialect: 'postgresql',
        latencyMs: Date.now() - startedAt,
      },
    };
  } catch (error) {
    console.error('Database health check failed:', error);
    return {
      status: 'degraded',
      service: 'LEAD LMS API',
      timestamp: new Date().toISOString(),
      database: {
        connected: false,
        dialect: 'postgresql',
      },
    };
  }
}

export async function ensureBaseRolesExist(): Promise<void> {
  try {
    for (const role of SEED_ROLES) {
      await db
        .insert(roles)
        .values(role)
        .onConflictDoNothing({ target: roles.code });
    }
  } catch (error) {
    console.error('Failed to ensure base roles exist:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function syncReferenceData(actorUserId?: number): Promise<void> {
  try {
    await ensureBaseRolesExist();

    for (const rule of SEED_XP_RULES) {
      await db
        .insert(xpRules)
        .values({
          ruleCode: rule.ruleCode,
          learningTier: rule.learningTier,
          awardType: rule.awardType,
          xpAmount: rule.xpAmount,
          isEligible: true,
          description: rule.description,
          sourceReference: '3.3.9 Gamification & Learning Progress',
          isActive: true,
          updatedBy: actorUserId ?? null,
        })
        .onConflictDoNothing({ target: xpRules.ruleCode });
    }

    for (const evt of SEED_NOTIFICATION_EVENTS) {
      await db
        .insert(notificationEvents)
        .values({
          eventCode: evt.eventCode,
          category: evt.category,
          title: evt.title,
          deliveryMechanism: evt.deliveryMechanism,
          description: evt.description,
          isActive: true,
        })
        .onConflictDoNothing({ target: notificationEvents.eventCode });
    }

    for (const cat of SEED_MODULE_CATEGORIES) {
      await db
        .insert(moduleCategories)
        .values({
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          sortOrder: cat.sortOrder,
          isActive: true,
        })
        .onConflictDoNothing({ target: moduleCategories.slug });
    }
  } catch (error) {
    console.error('Failed to sync reference data:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function getUserRolesByUserId(userId: number): Promise<RoleCode[]> {
  try {
    const rows = await db
      .select({ code: roles.code })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));

    const validCodes = rows
      .map((r) => r.code)
      .filter((c): c is RoleCode =>
        c === 'employee' || c === 'learning_academy' || c === 'system_admin',
      );
    return validCodes;
  } catch (error) {
    console.error('Failed to load user roles:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function recordAuditLog(entry: {
  actorUserId: number | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      actorUserId: entry.actorUserId,
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId ?? null,
      beforeState: entry.beforeState ?? null,
      afterState: entry.afterState ?? null,
      ipAddress: entry.ipAddress ?? null,
      userAgent: entry.userAgent ?? null,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

export async function syncAuthenticatedUser(params: {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string | null;
  avatarUrl?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<AuthUserProfile> {
  try {
    const normalizedEmail = params.email.trim().toLowerCase();
    const fallbackName = normalizedEmail.split('@')[0] || 'LEAD Learner';
    const cleanName = (params.displayName || '').trim() || fallbackName;
    const now = new Date();

    // Atomic upsert on Firebase UID first
    let [userRecord] = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid))
      .limit(1);

    let isNewUser = false;

    if (!userRecord && params.emailVerified) {
      // Allow binding pre-provisioned invited accounts matched by verified email
      const [existingByEmail] = await db
        .select()
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);

      if (existingByEmail) {
        if (existingByEmail.uid.startsWith('pending:')) {
          const [bound] = await db
            .update(users)
            .set({
              uid: params.uid,
              avatarUrl: existingByEmail.avatarUrl ?? params.avatarUrl ?? null,
              lastLoginAt: now,
              updatedAt: now,
            })
            .where(eq(users.id, existingByEmail.id))
            .returning();
          userRecord = bound;
          await recordAuditLog({
            actorUserId: bound.id,
            action: 'user.identity_bound',
            resourceType: 'users',
            resourceId: String(bound.id),
            beforeState: { uid: existingByEmail.uid, email: existingByEmail.email },
            afterState: { uid: params.uid, email: bound.email },
            ipAddress: params.ipAddress,
            userAgent: params.userAgent,
          });
        } else {
          // Email already bound to a different Firebase UID; refuse cross-binding
          throw new Error('ACCOUNT_CONFLICT');
        }
      }
    }

    if (!userRecord) {
      const inserted = await db
        .insert(users)
        .values({
          uid: params.uid,
          email: normalizedEmail,
          fullName: cleanName,
          avatarUrl: params.avatarUrl ?? null,
          isActive: true,
          lastLoginAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: normalizedEmail,
            lastLoginAt: now,
            updatedAt: now,
          },
        })
        .returning();
      userRecord = inserted[0];
      isNewUser = true;
    } else {
      const [updated] = await db
        .update(users)
        .set({
          lastLoginAt: now,
          updatedAt: now,
          avatarUrl: userRecord.avatarUrl ?? params.avatarUrl ?? null,
        })
        .where(eq(users.id, userRecord.id))
        .returning();
      userRecord = updated;
    }

    const assignedRoles = await db
      .select({ code: roles.code })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userRecord.id));

    const initialAdminEmail = (process.env['INITIAL_ADMIN_EMAIL'] || '').trim().toLowerCase();
    const isInitialAdmin = Boolean(
      initialAdminEmail && params.emailVerified && normalizedEmail === initialAdminEmail,
    );

    if (assignedRoles.length === 0) {
      await ensureBaseRolesExist();
      // Initial admin receives ONLY `system_admin` (never auto-granted employee or learning_academy).
      // All other newly registered users receive ONLY `employee`.
      const targetDefaultRole: RoleCode = isInitialAdmin ? 'system_admin' : 'employee';
      const [defaultRoleRow] = await db
        .select()
        .from(roles)
        .where(eq(roles.code, targetDefaultRole))
        .limit(1);

      if (defaultRoleRow) {
        await db
          .insert(userRoles)
          .values({
            userId: userRecord.id,
            roleId: defaultRoleRow.id,
          })
          .onConflictDoNothing();

        if (isInitialAdmin) {
          await recordAuditLog({
            actorUserId: userRecord.id,
            action: 'system.bootstrap_admin_assigned',
            resourceType: 'user_roles',
            resourceId: String(userRecord.id),
            afterState: { email: userRecord.email, role: 'system_admin', source: 'INITIAL_ADMIN_EMAIL' },
            ipAddress: params.ipAddress,
            userAgent: params.userAgent,
          });
        }
      }
    }

    if (isNewUser) {
      await recordAuditLog({
        actorUserId: userRecord.id,
        action: 'user.registered',
        resourceType: 'users',
        resourceId: String(userRecord.id),
        afterState: {
          email: userRecord.email,
          defaultRole: isInitialAdmin ? 'system_admin' : 'employee',
        },
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      });
    }

    const userRoleCodes = await getUserRolesByUserId(userRecord.id);

    return {
      id: userRecord.id,
      uid: userRecord.uid,
      email: userRecord.email,
      fullName: userRecord.fullName,
      avatarUrl: userRecord.avatarUrl,
      department: userRecord.department,
      jobTitle: userRecord.jobTitle,
      employeeCode: userRecord.employeeCode,
      isActive: userRecord.isActive,
      lastLoginAt: userRecord.lastLoginAt ? userRecord.lastLoginAt.toISOString() : null,
      createdAt: userRecord.createdAt.toISOString(),
      roles: userRoleCodes,
      primaryRole: resolvePrimaryRole(userRoleCodes),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCOUNT_CONFLICT') {
      throw error;
    }
    console.error('Failed to sync authenticated user:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function updateOwnProfile(
  userId: number,
  input: { fullName: string; department: string | null; jobTitle: string | null },
  auditMeta?: { ipAddress?: string | null; userAgent?: string | null },
): Promise<AuthUserProfile> {
  try {
    const [existing] = await db
      .select({
        fullName: users.fullName,
        department: users.department,
        jobTitle: users.jobTitle,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!existing) {
      throw new Error('USER_NOT_FOUND');
    }

    const [updated] = await db
      .update(users)
      .set({
        fullName: input.fullName,
        department: input.department,
        jobTitle: input.jobTitle,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    if (!updated) {
      throw new Error('USER_NOT_FOUND');
    }

    await recordAuditLog({
      actorUserId: userId,
      action: 'profile.updated',
      resourceType: 'users',
      resourceId: String(userId),
      beforeState: {
        fullName: existing.fullName,
        department: existing.department,
        jobTitle: existing.jobTitle,
      },
      afterState: {
        fullName: updated.fullName,
        department: updated.department,
        jobTitle: updated.jobTitle,
      },
      ipAddress: auditMeta?.ipAddress ?? null,
      userAgent: auditMeta?.userAgent ?? null,
    });

    const userRoleCodes = await getUserRolesByUserId(updated.id);
    return {
      id: updated.id,
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
      avatarUrl: updated.avatarUrl,
      department: updated.department,
      jobTitle: updated.jobTitle,
      employeeCode: updated.employeeCode,
      isActive: updated.isActive,
      lastLoginAt: updated.lastLoginAt ? updated.lastLoginAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
      roles: userRoleCodes,
      primaryRole: resolvePrimaryRole(userRoleCodes),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
      throw error;
    }
    console.error('Failed to update user profile:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listRoles(): Promise<RoleDefinition[]> {
  try {
    const rows = await db
      .select({
        id: roles.id,
        code: roles.code,
        name: roles.name,
        description: roles.description,
      })
      .from(roles);
    return rows.filter(
      (r): r is RoleDefinition =>
        r.code === 'employee' ||
        r.code === 'learning_academy' ||
        r.code === 'system_admin',
    );
  } catch (error) {
    console.error('Failed to list roles:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listUsersWithRoles(): Promise<AdminUserRow[]> {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        department: users.department,
        jobTitle: users.jobTitle,
        employeeCode: users.employeeCode,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(100);

    if (allUsers.length === 0) return [];

    const userIds = allUsers.map((u) => u.id);
    const links = await db
      .select({
        userId: userRoles.userId,
        code: roles.code,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(inArray(userRoles.userId, userIds));

    const roleMap = new Map<number, RoleCode[]>();
    for (const link of links) {
      if (
        link.code === 'employee' ||
        link.code === 'learning_academy' ||
        link.code === 'system_admin'
      ) {
        const list = roleMap.get(link.userId) ?? [];
        list.push(link.code);
        roleMap.set(link.userId, list);
      }
    }

    return allUsers.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      department: u.department,
      jobTitle: u.jobTitle,
      employeeCode: u.employeeCode,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      roles: roleMap.get(u.id) ?? [],
    }));
  } catch (error) {
    console.error('Failed to list users with roles:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function assignUserRoles(params: {
  actorUserId: number;
  targetUserId: number;
  roleCodes: RoleCode[];
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<RoleCode[]> {
  try {
    // Users are strictly forbidden from modifying their own role assignments.
    if (params.actorUserId === params.targetUserId) {
      throw new Error('CANNOT_MODIFY_OWN_ROLES');
    }

    const [targetUser] = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(eq(users.id, params.targetUserId))
      .limit(1);

    if (!targetUser) {
      throw new Error('USER_NOT_FOUND');
    }

    const beforeRoles = await getUserRolesByUserId(params.targetUserId);

    const roleRows = await db
      .select()
      .from(roles)
      .where(inArray(roles.code, params.roleCodes));

    if (roleRows.length !== params.roleCodes.length) {
      throw new Error('INVALID_ROLES');
    }

    await db.transaction(async (tx) => {
      await tx.delete(userRoles).where(eq(userRoles.userId, params.targetUserId));
      await tx.insert(userRoles).values(
        roleRows.map((r) => ({
          userId: params.targetUserId,
          roleId: r.id,
          assignedBy: params.actorUserId,
        })),
      );
    });

    const updatedRoles = roleRows
      .map((r) => r.code)
      .filter((c): c is RoleCode =>
        c === 'employee' || c === 'learning_academy' || c === 'system_admin',
      );

    await recordAuditLog({
      actorUserId: params.actorUserId,
      action: 'rbac.roles_updated',
      resourceType: 'user_roles',
      resourceId: String(params.targetUserId),
      beforeState: { email: targetUser.email, roles: beforeRoles },
      afterState: { email: targetUser.email, roles: updatedRoles },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });

    return updatedRoles;
  } catch (error) {
    if (
      error instanceof Error &&
      ['USER_NOT_FOUND', 'INVALID_ROLES', 'CANNOT_MODIFY_OWN_ROLES'].includes(
        error.message,
      )
    ) {
      throw error;
    }
    console.error('Failed to assign user roles:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listXpRules(): Promise<XpRuleSummary[]> {
  try {
    return await db
      .select({
        id: xpRules.id,
        ruleCode: xpRules.ruleCode,
        learningTier: xpRules.learningTier,
        awardType: xpRules.awardType,
        xpAmount: xpRules.xpAmount,
        isEligible: xpRules.isEligible,
        description: xpRules.description,
        sourceReference: xpRules.sourceReference,
        isActive: xpRules.isActive,
      })
      .from(xpRules)
      .orderBy(xpRules.xpAmount);
  } catch (error) {
    console.error('Failed to list XP rules:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function countConfiguredLevels(): Promise<number> {
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(levels)
      .where(eq(levels.isConfigured, true));
    return row?.count ?? 0;
  } catch (error) {
    console.error('Failed to count configured levels:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listNotificationEvents(): Promise<NotificationEventSummary[]> {
  try {
    const rows = await db
      .select({
        id: notificationEvents.id,
        eventCode: notificationEvents.eventCode,
        category: notificationEvents.category,
        title: notificationEvents.title,
        deliveryMechanism: notificationEvents.deliveryMechanism,
        description: notificationEvents.description,
        isActive: notificationEvents.isActive,
      })
      .from(notificationEvents)
      .orderBy(notificationEvents.id);

    return rows.map((r) => ({
      ...r,
      deliveryMechanism: r.deliveryMechanism as DeliveryMechanism,
    }));
  } catch (error) {
    console.error('Failed to list notification events:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listRecentAuditLogs(): Promise<AuditLogRow[]> {
  try {
    const rows = await db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        resourceType: auditLogs.resourceType,
        resourceId: auditLogs.resourceId,
        actorEmail: users.email,
        actorName: users.fullName,
        beforeState: auditLogs.beforeState,
        afterState: auditLogs.afterState,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorUserId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(50);

    return rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to list audit logs:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Isolated System CRUD Verification Repository (`system_test_records`)
// ---------------------------------------------------------------------------

export interface SystemTestRecordRow {
  id: number;
  testIdentifier: string;
  testValue: string;
  createdAt: string;
  updatedAt: string;
}

function mapSystemTestRecord(row: typeof systemTestRecords.$inferSelect): SystemTestRecordRow {
  return {
    id: row.id,
    testIdentifier: row.testIdentifier,
    testValue: row.testValue,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; cause?: { code?: string } };
  return err.code === '23505' || err.cause?.code === '23505';
}

export async function createSystemTestRecord(input: {
  testIdentifier: string;
  testValue: string;
}): Promise<SystemTestRecordRow> {
  try {
    const now = new Date();
    const [inserted] = await db
      .insert(systemTestRecords)
      .values({
        testIdentifier: input.testIdentifier,
        testValue: input.testValue,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return mapSystemTestRecord(inserted);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new Error('DUPLICATE_TEST_IDENTIFIER', { cause: error });
    }
    console.error('Failed to create system test record:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listSystemTestRecords(
  testIdentifier?: string,
): Promise<SystemTestRecordRow[]> {
  try {
    const rows = testIdentifier
      ? await db
          .select()
          .from(systemTestRecords)
          .where(eq(systemTestRecords.testIdentifier, testIdentifier))
          .orderBy(desc(systemTestRecords.id))
          .limit(50)
      : await db
          .select()
          .from(systemTestRecords)
          .orderBy(desc(systemTestRecords.id))
          .limit(50);
    return rows.map(mapSystemTestRecord);
  } catch (error) {
    console.error('Failed to list system test records:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function getSystemTestRecordById(
  id: number,
): Promise<SystemTestRecordRow | null> {
  try {
    const [row] = await db
      .select()
      .from(systemTestRecords)
      .where(eq(systemTestRecords.id, id))
      .limit(1);
    return row ? mapSystemTestRecord(row) : null;
  } catch (error) {
    console.error('Failed to read system test record:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function updateSystemTestRecord(
  id: number,
  testValue: string,
): Promise<SystemTestRecordRow | null> {
  try {
    const [updated] = await db
      .update(systemTestRecords)
      .set({
        testValue,
        updatedAt: new Date(),
      })
      .where(eq(systemTestRecords.id, id))
      .returning();
    return updated ? mapSystemTestRecord(updated) : null;
  } catch (error) {
    console.error('Failed to update system test record:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function deleteSystemTestRecord(
  id: number,
): Promise<SystemTestRecordRow | null> {
  try {
    const [deleted] = await db
      .delete(systemTestRecords)
      .where(eq(systemTestRecords.id, id))
      .returning();
    return deleted ? mapSystemTestRecord(deleted) : null;
  } catch (error) {
    console.error('Failed to delete system test record:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Unified Learning Summary (Single User ID across Employee & Admin Workspaces)
// ---------------------------------------------------------------------------

export async function getUserLearningSummaryByUserId(
  userId: number,
): Promise<UserLearningSummary | null> {
  try {
    const [userRow] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userRow) return null;

    const [xpSumRow, completedRow, inProgressRow, streakRow, recentTx] = await Promise.all([
      db
        .select({ totalXp: sql<number>`coalesce(sum(${xpTransactions.xpDelta}), 0)::int` })
        .from(xpTransactions)
        .where(eq(xpTransactions.userId, userId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(completionRecords)
        .where(eq(completionRecords.userId, userId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(moduleProgress)
        .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.status, 'in_progress'))),
      db
        .select({
          currentStreakWeeks: learningStreaks.currentStreakWeeks,
          longestStreakWeeks: learningStreaks.longestStreakWeeks,
          lastActiveIsoWeek: learningStreaks.lastActiveIsoWeek,
          totalActiveWeeks: learningStreaks.totalActiveWeeks,
        })
        .from(learningStreaks)
        .where(eq(learningStreaks.userId, userId))
        .limit(1),
      db
        .select({
          id: xpTransactions.id,
          transactionType: xpTransactions.transactionType,
          xpDelta: xpTransactions.xpDelta,
          reason: xpTransactions.reason,
          awardedAt: xpTransactions.awardedAt,
        })
        .from(xpTransactions)
        .where(eq(xpTransactions.userId, userId))
        .orderBy(desc(xpTransactions.awardedAt))
        .limit(10),
    ]);

    return {
      userId: userRow.id,
      totalXp: xpSumRow[0]?.totalXp ?? 0,
      completedModules: completedRow[0]?.count ?? 0,
      inProgressModules: inProgressRow[0]?.count ?? 0,
      streak: streakRow[0] ?? {
        currentStreakWeeks: 0,
        longestStreakWeeks: 0,
        lastActiveIsoWeek: null,
        totalActiveWeeks: 0,
      },
      recentXpTransactions: recentTx.map((tx) => ({
        id: tx.id,
        transactionType: tx.transactionType,
        xpDelta: tx.xpDelta,
        reason: tx.reason,
        awardedAt: tx.awardedAt.toISOString(),
      })),
      dataSource: 'postgresql',
    };
  } catch (error) {
    console.error('Failed to load user learning summary:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Server-Side Administrative CLI Role Management (never exposed via HTTP)
// ---------------------------------------------------------------------------

export async function grantOrRevokeRoleViaCli(params: {
  email: string;
  roleCode: RoleCode;
  mode: 'grant' | 'revoke';
  reason?: string;
}): Promise<{
  userId: number;
  email: string;
  beforeRoles: RoleCode[];
  afterRoles: RoleCode[];
  changed: boolean;
}> {
  const normalizedEmail = params.email.trim().toLowerCase();

  const [targetUser] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (!targetUser) {
    throw new Error('USER_NOT_FOUND');
  }

  await ensureBaseRolesExist();

  const [roleRow] = await db
    .select({ id: roles.id, code: roles.code })
    .from(roles)
    .where(eq(roles.code, params.roleCode))
    .limit(1);

  if (!roleRow) {
    throw new Error('INVALID_ROLE');
  }

  const beforeRoles = await getUserRolesByUserId(targetUser.id);

  if (params.mode === 'grant') {
    if (beforeRoles.includes(params.roleCode)) {
      return {
        userId: targetUser.id,
        email: targetUser.email,
        beforeRoles,
        afterRoles: beforeRoles,
        changed: false,
      };
    }

    await db
      .insert(userRoles)
      .values({
        userId: targetUser.id,
        roleId: roleRow.id,
        assignedBy: null,
      })
      .onConflictDoNothing();
  } else {
    if (!beforeRoles.includes(params.roleCode)) {
      return {
        userId: targetUser.id,
        email: targetUser.email,
        beforeRoles,
        afterRoles: beforeRoles,
        changed: false,
      };
    }

    if (beforeRoles.length <= 1) {
      throw new Error('CANNOT_REMOVE_LAST_ROLE');
    }

    if (params.roleCode === 'system_admin') {
      const [adminCountRow] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id))
        .where(eq(roles.code, 'system_admin'));
      if ((adminCountRow?.count ?? 0) <= 1) {
        throw new Error('CANNOT_REMOVE_LAST_SYSTEM_ADMIN');
      }
    }

    await db
      .delete(userRoles)
      .where(and(eq(userRoles.userId, targetUser.id), eq(userRoles.roleId, roleRow.id)));
  }

  const afterRoles = await getUserRolesByUserId(targetUser.id);

  await recordAuditLog({
    actorUserId: null,
    action: params.mode === 'grant' ? 'rbac.role_granted_via_cli' : 'rbac.role_revoked_via_cli',
    resourceType: 'user_roles',
    resourceId: String(targetUser.id),
    beforeState: { email: targetUser.email, roles: beforeRoles },
    afterState: {
      email: targetUser.email,
      roles: afterRoles,
      roleChanged: params.roleCode,
      source: 'server_admin_cli',
      reason: params.reason ?? null,
    },
  });

  return {
    userId: targetUser.id,
    email: targetUser.email,
    beforeRoles,
    afterRoles,
    changed: true,
  };
}

// ---------------------------------------------------------------------------
// Employee Home Dashboard Aggregation (PostgreSQL only — zero fabricated data)
// ---------------------------------------------------------------------------

export function toIsoWeekParts(input: Date): { weekLabel: string; isoWeek: string } {
  const date = new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const padded = String(weekNo).padStart(2, '0');
  return {
    weekLabel: `W${padded}`,
    isoWeek: `${date.getUTCFullYear()}-W${padded}`,
  };
}

function getCurrentQuarterStartUtc(now: Date): Date {
  const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
  return new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1, 0, 0, 0, 0));
}

function getRecentIsoWeeks(now: Date, count: number): Array<{ weekLabel: string; isoWeek: string }> {
  const weeks: Array<{ weekLabel: string; isoWeek: string }> = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(now.getTime() - offset * 7 * 86400000);
    weeks.push(toIsoWeekParts(d));
  }
  return weeks;
}

export async function getEmployeeHomeDashboardData(
  userId: number,
): Promise<EmployeeHomeDashboardData | null> {
  try {
    // Reuse existing single-source-of-truth summary helper
    const summary = await getUserLearningSummaryByUserId(userId);
    if (!summary) return null;

    const now = new Date();
    const quarterStart = getCurrentQuarterStartUtc(now);
    const recentWeekBuckets = getRecentIsoWeeks(now, 8);
    const eightWeeksAgo = new Date(now.getTime() - 8 * 7 * 86400000);

    const [
      xpRuleRows,
      configuredLevelRows,
      quarterCompletedRow,
      avgProgressRow,
      unreadRow,
      notificationRows,
      streakEventRows,
      inProgressRows,
      userModuleHistoryRows,
      publishedModuleRows,
    ] = await Promise.all([
      listXpRules(),
      db
        .select({
          levelNumber: levels.levelNumber,
          title: levels.title,
          minXp: levels.minXp,
          maxXp: levels.maxXp,
        })
        .from(levels)
        .where(and(eq(levels.isConfigured, true), eq(levels.isActive, true)))
        .orderBy(levels.levelNumber),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(completionRecords)
        .where(
          and(
            eq(completionRecords.userId, userId),
            sql`${completionRecords.completedAt} >= ${quarterStart}`,
          ),
        ),
      db
        .select({
          avgProgress: sql<number | null>`round(avg(${moduleProgress.progressPercent}))::int`,
        })
        .from(moduleProgress)
        .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.status, 'in_progress'))),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false))),
      db
        .select({
          id: notifications.id,
          title: notifications.title,
          body: notifications.body,
          category: notifications.category,
          deliveryMechanism: notifications.deliveryMechanism,
          isRead: notifications.isRead,
          relatedModuleId: notifications.relatedModuleId,
          createdAt: notifications.createdAt,
        })
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt))
        .limit(5),
      db
        .select({ occurredAt: activityEvents.occurredAt })
        .from(activityEvents)
        .where(
          and(
            eq(activityEvents.userId, userId),
            eq(activityEvents.isQualifyingForStreak, true),
            sql`${activityEvents.occurredAt} >= ${eightWeeksAgo}`,
          ),
        ),
      db
        .select({
          moduleId: learningModules.id,
          code: learningModules.code,
          title: learningModules.title,
          summary: learningModules.summary,
          categoryName: moduleCategories.name,
          learningTier: learningModules.learningTier,
          estimatedMinutes: learningModules.estimatedMinutes,
          requiresWorksheet: learningModules.requiresWorksheet,
          requiresMandatoryEvaluation: learningModules.requiresMandatoryEvaluation,
          requiredStagesConfig: learningModules.requiredStagesConfig,
          progressPercent: moduleProgress.progressPercent,
          completedStages: moduleProgress.completedStages,
          worksheetSubmitted: moduleProgress.worksheetSubmitted,
          evaluationPassed: moduleProgress.evaluationPassed,
          lastAccessedAt: moduleProgress.lastAccessedAt,
        })
        .from(moduleProgress)
        .innerJoin(learningModules, eq(moduleProgress.moduleId, learningModules.id))
        .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
        .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.status, 'in_progress')))
        .orderBy(sql`${moduleProgress.lastAccessedAt} DESC NULLS LAST`, desc(moduleProgress.updatedAt))
        .limit(5),
      db
        .select({
          moduleId: moduleProgress.moduleId,
          categoryId: learningModules.categoryId,
        })
        .from(moduleProgress)
        .innerJoin(learningModules, eq(moduleProgress.moduleId, learningModules.id))
        .where(eq(moduleProgress.userId, userId)),
      db
        .select({
          moduleId: learningModules.id,
          code: learningModules.code,
          title: learningModules.title,
          summary: learningModules.summary,
          categoryId: learningModules.categoryId,
          categoryName: moduleCategories.name,
          learningTier: learningModules.learningTier,
          estimatedMinutes: learningModules.estimatedMinutes,
          topics: learningModules.topics,
          publishedAt: learningModules.publishedAt,
          createdAt: learningModules.createdAt,
        })
        .from(learningModules)
        .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
        .where(eq(learningModules.status, 'published'))
        .orderBy(sql`${learningModules.publishedAt} DESC NULLS LAST`, desc(learningModules.createdAt))
        .limit(20),
    ]);

    // Map Base XP amounts from live 3.3.9 xp_rules table
    const baseXpByTier = new Map<string, number>();
    for (const rule of xpRuleRows) {
      if (rule.isActive && rule.awardType === 'base' && rule.learningTier) {
        baseXpByTier.set(rule.learningTier, rule.xpAmount);
      }
    }

    // Resolve level strictly from configured PostgreSQL level thresholds (never fabricate)
    let levelStatus: EmployeeHomeDashboardData['gamification']['level'];
    if (configuredLevelRows.length === 0) {
      levelStatus = {
        configured: false,
        configuredCount: 0,
        current: null,
        next: null,
        status: 'pending',
      };
    } else {
      const sortedLevels = [...configuredLevelRows].sort(
        (a, b) => (a.minXp ?? 0) - (b.minXp ?? 0),
      );
      let currentLevel = sortedLevels[0] ?? null;
      for (const lvl of sortedLevels) {
        if (lvl.minXp !== null && summary.totalXp >= lvl.minXp) {
          currentLevel = lvl;
        }
      }
      const nextLevel =
        sortedLevels.find((lvl) => lvl.minXp !== null && lvl.minXp > summary.totalXp) ?? null;

      levelStatus = {
        configured: true,
        configuredCount: configuredLevelRows.length,
        current: currentLevel,
        next: nextLevel
          ? {
              levelNumber: nextLevel.levelNumber,
              title: nextLevel.title,
              minXp: nextLevel.minXp,
            }
          : null,
        status: 'active',
      };
    }

    // Aggregate qualifying weekly streak activities from real activity_events
    const weeklyCounts = new Map<string, number>();
    for (const evt of streakEventRows) {
      const { isoWeek } = toIsoWeekParts(evt.occurredAt);
      weeklyCounts.set(isoWeek, (weeklyCounts.get(isoWeek) ?? 0) + 1);
    }

    const recentWeeks = recentWeekBuckets.map((b) => {
      const activities = weeklyCounts.get(b.isoWeek) ?? 0;
      return {
        week: b.weekLabel,
        isoWeek: b.isoWeek,
        activities,
        active: activities > 0,
      };
    });

    // Build Continue Learning (in-progress only)
    const continueLearning = inProgressRows.map((row) => {
      const tier = row.learningTier as LearningTier;
      return {
        moduleId: row.moduleId,
        code: row.code,
        title: row.title,
        summary: row.summary,
        categoryName: row.categoryName,
        learningTier: tier,
        estimatedMinutes: row.estimatedMinutes,
        baseXp: baseXpByTier.get(tier) ?? 0,
        progressPercent: row.progressPercent,
        completedStagesCount: Array.isArray(row.completedStages) ? row.completedStages.length : 0,
        requiredStagesCount: Array.isArray(row.requiredStagesConfig)
          ? row.requiredStagesConfig.length
          : 0,
        requiresWorksheet: row.requiresWorksheet,
        worksheetSubmitted: row.worksheetSubmitted,
        requiresMandatoryEvaluation: row.requiresMandatoryEvaluation,
        evaluationPassed: row.evaluationPassed,
        lastAccessedAt: row.lastAccessedAt ? row.lastAccessedAt.toISOString() : null,
      };
    });

    // Load saved Learning Interests + published Knowledge Hub resources for personalized Home recommendations
    const [savedInterestRows, publishedResourceRows, bookmarkRows, usageRows] = await Promise.all([
      db
        .select({
          interestType: userLearningInterests.interestType,
          categoryId: userLearningInterests.categoryId,
          topic: userLearningInterests.topic,
          label: userLearningInterests.label,
        })
        .from(userLearningInterests)
        .where(eq(userLearningInterests.userId, userId)),
      db
        .select({
          resourceId: knowledgeResources.id,
          title: knowledgeResources.title,
          description: knowledgeResources.description,
          categoryId: knowledgeResources.categoryId,
          categoryName: moduleCategories.name,
          resourceTypeName: knowledgeResourceTypes.name,
          contentFormat: knowledgeResources.contentFormat,
          topics: knowledgeResources.topics,
          publishDate: knowledgeResources.publishDate,
        })
        .from(knowledgeResources)
        .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
        .leftJoin(
          knowledgeResourceTypes,
          eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
        )
        .where(eq(knowledgeResources.status, 'published'))
        .orderBy(desc(knowledgeResources.publishDate), desc(knowledgeResources.id))
        .limit(40),
      db
        .select({
          resourceId: knowledgeBookmarks.resourceId,
          categoryId: knowledgeResources.categoryId,
        })
        .from(knowledgeBookmarks)
        .innerJoin(knowledgeResources, eq(knowledgeBookmarks.resourceId, knowledgeResources.id))
        .where(eq(knowledgeBookmarks.userId, userId)),
      db
        .select({
          resourceId: knowledgeUsageEvents.resourceId,
          categoryId: knowledgeResources.categoryId,
        })
        .from(knowledgeUsageEvents)
        .innerJoin(knowledgeResources, eq(knowledgeUsageEvents.resourceId, knowledgeResources.id))
        .where(eq(knowledgeUsageEvents.userId, userId))
        .limit(100),
    ]);

    const hasSavedInterests = savedInterestRows.length > 0;
    const interestCategoryIds = new Set(
      savedInterestRows
        .filter((i) => i.interestType === 'category' && i.categoryId !== null)
        .map((i) => i.categoryId!),
    );
    const interestTopics = new Set(
      savedInterestRows
        .filter((i) => i.interestType === 'topic' && i.topic !== null)
        .map((i) => i.topic!.toLowerCase()),
    );
    const interestCategoryLabels = new Map<number, string>();
    for (const i of savedInterestRows) {
      if (i.interestType === 'category' && i.categoryId !== null) {
        interestCategoryLabels.set(i.categoryId, i.label);
      }
    }

    // Ensure completed modules are always excluded even if module_progress row is absent
    const completedModRows = await db
      .select({ moduleId: completionRecords.moduleId })
      .from(completionRecords)
      .where(eq(completionRecords.userId, userId));

    // Build Recommended Learning from eligible published modules NOT started or completed
    const engagedModuleIds = new Set<number>([
      ...userModuleHistoryRows.map((r) => r.moduleId),
      ...completedModRows.map((r) => r.moduleId),
    ]);
    const engagedCategoryIds = new Set(
      userModuleHistoryRows
        .map((r) => r.categoryId)
        .filter((id): id is number => id !== null),
    );
    for (const b of bookmarkRows) engagedCategoryIds.add(b.categoryId);
    for (const u of usageRows) engagedCategoryIds.add(u.categoryId);

    const interestTopicLabels = new Map<string, string>();
    for (const i of savedInterestRows) {
      if (i.interestType === 'topic' && i.topic !== null) {
        interestTopicLabels.set(i.topic.toLowerCase(), i.label);
      }
    }

    const candidates = publishedModuleRows.filter((m) => !engagedModuleIds.has(m.moduleId));
    const scoredModules = candidates.map((m) => {
      const modTopics = Array.isArray(m.topics) ? m.topics : [];
      const modHaystack = `${m.title} ${m.summary ?? ''} ${modTopics.join(' ')}`;
      const matchedTopicKey = Array.from(interestTopics).find((tk) =>
        topicMatchesText(tk, modHaystack),
      );
      const matchesInterestCat = m.categoryId !== null && interestCategoryIds.has(m.categoryId);
      const matchesHistoryCat = m.categoryId !== null && engagedCategoryIds.has(m.categoryId);

      // Priority: 1) saved topic & category, 2) learning history, 3) published availability
      let score = 0;
      if (matchedTopicKey) score += 5;
      if (matchesInterestCat) score += 3;
      if (matchesHistoryCat) score += 1;

      const reason = matchedTopicKey
        ? `Matches your saved topic: ${interestTopicLabels.get(matchedTopicKey) ?? matchedTopicKey}`
        : matchesInterestCat
          ? `Matches your interest: ${m.categoryName ?? interestCategoryLabels.get(m.categoryId!) ?? 'Saved'}`
          : matchesHistoryCat
            ? 'Matches your learning history'
            : 'Published for your workspace';

      return { m, score, reason };
    });

    const recommendedLearning = scoredModules
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(({ m, reason }) => {
        const tier = m.learningTier as LearningTier;
        return {
          moduleId: m.moduleId,
          code: m.code,
          title: m.title,
          summary: m.summary,
          categoryName: m.categoryName,
          learningTier: tier,
          estimatedMinutes: m.estimatedMinutes,
          baseXp: baseXpByTier.get(tier) ?? 0,
          reason,
        };
      });

    // Rank published Knowledge Hub resources using saved topics, categories & learning history
    const bookmarkedSet = new Set(bookmarkRows.map((b) => b.resourceId));
    const scoredResources = publishedResourceRows.map((r) => {
      const topics = Array.isArray(r.topics) ? r.topics : [];
      const resHaystack = `${r.title} ${r.description} ${topics.join(' ')}`;
      const matchedTopicKey = Array.from(interestTopics).find((tk) =>
        topicMatchesText(tk, resHaystack),
      );
      const matchesInterestCat = interestCategoryIds.has(r.categoryId);
      const matchesHistoryCat = engagedCategoryIds.has(r.categoryId);
      let score = 0;
      if (matchedTopicKey) score += 5;
      if (matchesInterestCat) score += 3;
      if (matchesHistoryCat) score += 1;
      if (bookmarkedSet.has(r.resourceId)) score -= 1;

      const reason = matchedTopicKey
        ? `Matches your saved topic: ${interestTopicLabels.get(matchedTopicKey) ?? matchedTopicKey}`
        : matchesInterestCat
          ? `Matches your interest: ${r.categoryName ?? 'Saved'}`
          : matchesHistoryCat
            ? 'Matches your learning history'
            : 'Published reference in Knowledge Hub';

      return { r, topics, score, reason };
    });

    const recommendedResources: HomeRecommendedResourceItem[] = scoredResources
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ r, topics, reason }) => ({
        resourceId: r.resourceId,
        title: r.title,
        description: r.description,
        categoryName: r.categoryName,
        resourceTypeName: r.resourceTypeName,
        contentFormat: r.contentFormat as KnowledgeContentFormat,
        topics,
        reason,
      }));

    // Build New Learning Content from latest published modules
    const newLearningContent = publishedModuleRows.slice(0, 3).map((m) => ({
      moduleId: m.moduleId,
      code: m.code,
      title: m.title,
      summary: m.summary,
      categoryName: m.categoryName,
      learningTier: m.learningTier as LearningTier,
      estimatedMinutes: m.estimatedMinutes,
      publishedAt: m.publishedAt
        ? m.publishedAt.toISOString()
        : m.createdAt.toISOString(),
    }));

    const unreadCount = unreadRow[0]?.count ?? 0;

    return {
      userId: summary.userId,
      snapshot: {
        activeModules: summary.inProgressModules,
        completedThisQuarter: quarterCompletedRow[0]?.count ?? 0,
        completedTotal: summary.completedModules,
        averageProgressPercent: avgProgressRow[0]?.avgProgress ?? null,
        unreadNotifications: unreadCount,
      },
      gamification: {
        totalXp: summary.totalXp,
        xpRules: xpRuleRows,
        level: levelStatus,
        streak: {
          currentStreakWeeks: summary.streak.currentStreakWeeks,
          longestStreakWeeks: summary.streak.longestStreakWeeks,
          lastActiveIsoWeek: summary.streak.lastActiveIsoWeek,
          totalActiveWeeks: summary.streak.totalActiveWeeks,
          recentWeeks,
        },
      },
      continueLearning,
      recommendedLearning,
      recommendedResources,
      hasSavedInterests,
      newLearningContent,
      notifications: {
        unreadCount,
        items: notificationRows.map((n) => ({
          id: n.id,
          title: n.title,
          body: n.body,
          category: n.category,
          deliveryMechanism: n.deliveryMechanism,
          isRead: n.isRead,
          relatedModuleId: n.relatedModuleId,
          createdAt: n.createdAt.toISOString(),
        })),
      },
      dataSource: 'postgresql',
      fetchedAt: now.toISOString(),
    };
  } catch (error) {
    console.error('Failed to load employee home dashboard data:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}
