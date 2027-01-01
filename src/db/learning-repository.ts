import { activityTypes } from '../shared/types.ts';
import { activityResponses, learningPositions } from './response-schema.ts';
import { gradeActivity } from './activity.ts';
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityEvents,
  completionRecords,
  evaluationAttempts,
  learningModules,
  learningStages,
  learningStreaks,
  moduleCategories,
  moduleFeedback,
  moduleProgress,
  notificationEvents,
  notifications,
  roles,
  userRoles,
  users,
  worksheetSubmissions,
  xpRules,
  xpTransactions,
} from './schema.ts';
import { recordAuditLog, toIsoWeekParts } from './repository.ts';
import { normalizeTopicKeywords } from '../shared/types.ts';
import type {
  ActivityConfigAdmin,
  ActivityConfigPublic,
  AdminModuleDetailPayload,
  AdminModuleRow,
  AdminModuleUpsertInput,
  CatalogModuleItem,
  CompetencyLevel,
  EmployeeMyLearningData,
  EmployeeNotificationsData,
  EvaluationAttemptResult,
  EvaluationQuestionAdmin,
  LearningStageAdmin,
  LearningStagePublic,
  LearningTier,
  ModuleCategorySummary,
  ModuleCompletionSummary,
  ModuleDetailPayload,
  ModuleStatus,
  MyLearningRecordItem,
  MyLearningTierDistributionItem,
  NavigationMode,
  ProgressStatus,
  StageType,
  WorksheetRequirement,
} from '../shared/types.ts';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Executor = Tx | typeof db;
const DB_ERROR_MESSAGE = 'Database query failed. Please try again later.';

const STREAK_MILESTONES = [1, 2, 4, 8, 12, 24, 52] as const;

async function getNotificationEventIdByCode(eventCode: string, executor: Executor): Promise<number | null> {
  const [evt] = await executor
    .select({ id: notificationEvents.id })
    .from(notificationEvents)
    .where(and(eq(notificationEvents.eventCode, eventCode), eq(notificationEvents.isActive, true)))
    .limit(1);
  return evt?.id ?? null;
}

async function createInAppNotificationIfMissing(params: {
  userId: number;
  eventCode: string;
  category: string;
  title: string;
  body: string;
  relatedModuleId?: number | null;
}, executor: Executor = db): Promise<boolean> {
  const eventId = await getNotificationEventIdByCode(params.eventCode, executor);
  const relatedModuleId = params.relatedModuleId ?? null;
  const dedupeKey =
    relatedModuleId !== null
      ? `notif:u:${params.userId}:e:${params.eventCode}:m:${relatedModuleId}`
      : `notif:u:${params.userId}:e:${params.eventCode}:t:${params.title}`;

  return executor.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${dedupeKey}))`);

    const existingConditions = [eq(notifications.userId, params.userId)];
    if (relatedModuleId !== null) {
      existingConditions.push(eq(notifications.relatedModuleId, relatedModuleId));
      if (eventId !== null) {
        existingConditions.push(eq(notifications.eventId, eventId));
      } else {
        existingConditions.push(eq(notifications.category, params.category));
        existingConditions.push(eq(notifications.title, params.title));
      }
    } else {
      existingConditions.push(isNull(notifications.relatedModuleId));
      existingConditions.push(eq(notifications.category, params.category));
      existingConditions.push(eq(notifications.title, params.title));
    }

    const [existing] = await tx
      .select({ id: notifications.id })
      .from(notifications)
      .where(and(...existingConditions))
      .limit(1);

    if (existing) return false;

    await tx.insert(notifications).values({
      userId: params.userId,
      eventId,
      title: params.title,
      body: params.body,
      category: params.category,
      deliveryMechanism: 'in_app',
      relatedModuleId,
      isRead: false,
      deliveredAt: new Date(),
    });
    return true;
  });
}

async function notifyEmployeesOfPublishedModule(mod: {
  id: number;
  code: string;
  title: string;
  learningTier: string;
  competencyLevel: string;
}): Promise<void> {
  try {
    const employeeUsers = await db
      .select({ userId: users.id })
      .from(users)
      .innerJoin(userRoles, eq(users.id, userRoles.userId))
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(and(eq(users.isActive, true), eq(roles.code, 'employee')));

    const title = `New Module Published: ${mod.title}`;
    const body = `${mod.code} (${mod.competencyLevel} · ${mod.learningTier.charAt(0).toUpperCase()}${mod.learningTier.slice(1)} Learning) is now available in Explore Learning.`;

    for (const row of employeeUsers) {
      await createInAppNotificationIfMissing({
        userId: row.userId,
        eventCode: 'new_learning_content',
        category: 'New Learning Content',
        title,
        body,
        relatedModuleId: mod.id,
      });
    }
  } catch (err) {
    console.error('Failed to generate publish notifications.');
  }
}

export class LearningError extends Error {
  constructor(
    public readonly code:
      | 'MODULE_NOT_FOUND'
      | 'STAGE_NOT_FOUND'
      | 'STAGE_LOCKED'
      | 'STALE_RESPONSE'
      | 'NOT_ENROLLED'
      | 'WORKSHEET_NOT_ENABLED'
      | 'EVALUATION_NOT_CONFIGURED'
      | 'INVALID_CATEGORY'
      | 'DUPLICATE_MODULE_CODE'
      | 'DUPLICATE_STAGE_KEY'
      | 'INVALID_PUBLISH_STATE'
      | 'INVALID_STATUS'
      | 'VALIDATION_ERROR',
    message: string,
  ) {
    super(message);
    this.name = 'LearningError';
  }
}

interface CatalogFilters {
  search?: string;
  categorySlug?: string;
  competencyLevel?: CompetencyLevel;
  learningTier?: LearningTier;
  navigationMode?: NavigationMode;
}

type StageRow = typeof learningStages.$inferSelect;
type ModuleRow = typeof learningModules.$inferSelect;

function getIsoWeekNumberValue(isoWeek: string): number {
  const match = /^(\d{4})-W(\d{2})$/.exec(isoWeek);
  if (!match) return 0;
  const year = Number(match[1]);
  const week = Number(match[2]);
  // Compute Thursday UTC of the ISO week to compare exact week differences reliably.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const dayNum = jan4.getUTCDay() || 7;
  const week1Monday = new Date(jan4.getTime() - (dayNum - 1) * 86400000);
  const targetThursday = new Date(week1Monday.getTime() + (week - 1) * 7 * 86400000 + 3 * 86400000);
  return Math.floor(targetThursday.getTime() / (7 * 86400000));
}

function stripEvaluationAnswers(rawConfig: Record<string, unknown> | null): ActivityConfigPublic {
  if (!rawConfig || typeof rawConfig !== 'object') return {};
  const result: ActivityConfigPublic = {};

  result.activityType = activityTypes.find(type => type === rawConfig.activityType);
  if (typeof rawConfig['prompt'] === 'string') {
    result.prompt = rawConfig['prompt'];
  }
  if (Array.isArray(rawConfig['checklistItems'])) {
    result.checklistItems = rawConfig['checklistItems'].filter(
      (item): item is string => typeof item === 'string',
    );
  }
  if (Array.isArray(rawConfig['questions'])) {
    // CRITICAL: Never expose correctIndex to client responses.
    result.questions = rawConfig['questions']
      .map((q) => {
        if (!q || typeof q !== 'object') return null;
        const obj = q as Record<string, unknown>;
        if (
          typeof obj['id'] !== 'string' ||
          typeof obj['prompt'] !== 'string' ||
          !Array.isArray(obj['options'])
        ) {
          return null;
        }
        return {
          id: obj['id'],
          prompt: obj['prompt'],
          options: obj['options'].filter((opt): opt is string => typeof opt === 'string'),
        };
      })
      .filter((q): q is { id: string; prompt: string; options: string[] } => q !== null);
  }

  return result;
}

function parseAdminQuestions(rawConfig: Record<string, unknown> | null): EvaluationQuestionAdmin[] {
  if (!rawConfig || !Array.isArray(rawConfig['questions'])) return [];
  const parsed: EvaluationQuestionAdmin[] = [];
  for (const item of rawConfig['questions']) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj['id'] !== 'string' ||
      typeof obj['prompt'] !== 'string' ||
      !Array.isArray(obj['options']) ||
      typeof obj['correctIndex'] !== 'number'
    ) {
      continue;
    }
    const options = obj['options'].filter((opt): opt is string => typeof opt === 'string');
    if (options.length < 2) continue;
    parsed.push({
      id: obj['id'],
      prompt: obj['prompt'],
      options,
      correctIndex: obj['correctIndex'],
    });
  }
  return parsed;
}

function isEvaluationStageRequired(
  stage: Pick<StageRow, 'stageType' | 'isRequired'>,
  requiresMandatoryEvaluation: boolean,
): boolean {
  if (stage.stageType === 'feedback') return false;
  if (stage.stageType === 'evaluation') return requiresMandatoryEvaluation;
  return stage.isRequired;
}

function computeStageLockState(
  navigationMode: NavigationMode,
  stage: StageRow,
  orderedStages: StageRow[],
  completedKeys: Set<string>,
  requiresMandatoryEvaluation: boolean,
): { isLocked: boolean; lockReason: string | null } {
  if (navigationMode === 'guided_flexible') {
    return { isLocked: false, lockReason: null };
  }

  if (navigationMode === 'sequential') {
    const earlierRequired = orderedStages.filter(
      (s) =>
        s.sortOrder < stage.sortOrder &&
        s.stageType !== 'feedback' &&
        isEvaluationStageRequired(s, requiresMandatoryEvaluation),
    );
    const blocking = earlierRequired.find((s) => !completedKeys.has(s.stageKey));
    if (blocking) {
      return {
        isLocked: true,
        lockReason: `Complete "${blocking.title}" first (sequential learning order).`,
      };
    }
    return { isLocked: false, lockReason: null };
  }

  // Hybrid mode:
  // - overview/content/activity stages follow sequential order among themselves
  // - worksheet & optional feedback unlock after the first content (or overview if none) stage
  // - evaluation unlocks after all core required overview/content/activity stages are completed
  const coreStages = orderedStages.filter((s) =>
    s.stageType === 'overview' || s.stageType === 'content' || s.stageType === 'activity',
  );
  const firstContentStage =
    coreStages.find((s) => s.stageType === 'content') ?? coreStages[0] ?? null;

  if (stage.stageType === 'overview' || stage.stageType === 'content' || stage.stageType === 'activity') {
    const earlierCoreRequired = coreStages.filter(
      (s) => s.sortOrder < stage.sortOrder && s.isRequired,
    );
    const blocking = earlierCoreRequired.find((s) => !completedKeys.has(s.stageKey));
    if (blocking) {
      return {
        isLocked: true,
        lockReason: `Complete "${blocking.title}" first before advancing.`,
      };
    }
    return { isLocked: false, lockReason: null };
  }

  if (stage.stageType === 'worksheet' || stage.stageType === 'feedback') {
    if (firstContentStage && !completedKeys.has(firstContentStage.stageKey)) {
      return {
        isLocked: true,
        lockReason: `Complete "${firstContentStage.title}" to unlock this stage.`,
      };
    }
    return { isLocked: false, lockReason: null };
  }

  if (stage.stageType === 'evaluation') {
    const requiredCore = coreStages.filter((s) => s.isRequired);
    const blocking = requiredCore.find((s) => !completedKeys.has(s.stageKey));
    if (blocking) {
      return {
        isLocked: true,
        lockReason: `Complete all core learning stages first ("${blocking.title}" is remaining).`,
      };
    }
  }

  return { isLocked: false, lockReason: null };
}

function getRequiredCoreStages(stages: StageRow[]): StageRow[] {
  return stages.filter(
    (s) =>
      s.isRequired &&
      (s.stageType === 'overview' || s.stageType === 'content' || s.stageType === 'activity'),
  );
}

function computeProgressPercent(
  mod: ModuleRow,
  stages: StageRow[],
  completedKeys: Set<string>,
  worksheetSubmitted: boolean,
  evaluationPassed: boolean,
): number {
  const requiredCore = getRequiredCoreStages(stages);
  const worksheetRequired =
    mod.worksheetRequirement === 'required' || mod.requiresWorksheet;
  const evaluationRequired = mod.requiresMandatoryEvaluation;

  let totalWeight = requiredCore.length;
  let completedWeight = requiredCore.filter((s) => completedKeys.has(s.stageKey)).length;

  if (worksheetRequired) {
    totalWeight += 1;
    if (worksheetSubmitted) completedWeight += 1;
  }
  if (evaluationRequired) {
    totalWeight += 1;
    if (evaluationPassed) completedWeight += 1;
  }

  if (totalWeight === 0) return 0;
  return Math.min(100, Math.round((completedWeight / totalWeight) * 100));
}

function getRemainingMandatoryRequirements(
  mod: ModuleRow,
  stages: StageRow[],
  completedKeys: Set<string>,
  worksheetSubmitted: boolean,
  evaluationPassed: boolean,
): string[] {
  const remaining: string[] = [];
  for (const stage of getRequiredCoreStages(stages)) {
    if (!completedKeys.has(stage.stageKey)) {
      remaining.push(`Stage: ${stage.title}`);
    }
  }
  if ((mod.worksheetRequirement === 'required' || mod.requiresWorksheet) && !worksheetSubmitted) {
    remaining.push('Required Worksheet submission');
  }
  if (mod.requiresMandatoryEvaluation && !evaluationPassed) {
    remaining.push(`Mandatory Evaluation (min. ${mod.evaluationPassingScore ?? 70}%)`);
  }
  return remaining;
}

async function getBaseXpMap(executor: Executor = db): Promise<Map<string, { ruleId: number; xpAmount: number }>> {
  const rules = await executor
    .select({
      id: xpRules.id,
      learningTier: xpRules.learningTier,
      awardType: xpRules.awardType,
      xpAmount: xpRules.xpAmount,
      isActive: xpRules.isActive,
      isEligible: xpRules.isEligible,
    })
    .from(xpRules)
    .where(and(eq(xpRules.isActive, true), eq(xpRules.awardType, 'base')));

  const map = new Map<string, { ruleId: number; xpAmount: number }>();
  for (const r of rules) {
    if (r.learningTier && r.isEligible) {
      map.set(r.learningTier, { ruleId: r.id, xpAmount: r.xpAmount });
    }
  }
  return map;
}

export async function recomputeUserWeeklyStreak(
  userId: number,
  now: Date = new Date(),
  executor: Executor = db,
): Promise<{
  currentStreakWeeks: number;
  longestStreakWeeks: number;
  lastActiveIsoWeek: string | null;
  totalActiveWeeks: number;
}> {
  const events = await executor
    .select({ occurredAt: activityEvents.occurredAt })
    .from(activityEvents)
    .where(
      and(
        eq(activityEvents.userId, userId),
        eq(activityEvents.isQualifyingForStreak, true),
      ),
    )
    .orderBy(asc(activityEvents.occurredAt));

  if (events.length === 0) {
    return {
      currentStreakWeeks: 0,
      longestStreakWeeks: 0,
      lastActiveIsoWeek: null,
      totalActiveWeeks: 0,
    };
  }

  const weekMap = new Map<number, string>();
  for (const evt of events) {
    const { isoWeek } = toIsoWeekParts(evt.occurredAt);
    weekMap.set(getIsoWeekNumberValue(isoWeek), isoWeek);
  }

  const sortedWeekNums = Array.from(weekMap.keys()).sort((a, b) => a - b);
  let longest = 1;
  let running = 1;
  for (let i = 1; i < sortedWeekNums.length; i += 1) {
    if (sortedWeekNums[i]! - sortedWeekNums[i - 1]! === 1) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  const currentIsoWeek = toIsoWeekParts(now).isoWeek;
  const currentWeekNum = getIsoWeekNumberValue(currentIsoWeek);
  const lastWeekNum = sortedWeekNums[sortedWeekNums.length - 1]!;
  const lastActiveIsoWeek = weekMap.get(lastWeekNum) ?? null;

  // Current streak remains active if the latest qualifying activity was this ISO week or last ISO week.
  let currentStreak = 0;
  if (currentWeekNum - lastWeekNum <= 1) {
    currentStreak = 1;
    for (let i = sortedWeekNums.length - 2; i >= 0; i -= 1) {
      if (sortedWeekNums[i + 1]! - sortedWeekNums[i]! === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  const stats = {
    currentStreakWeeks: currentStreak,
    longestStreakWeeks: longest,
    lastActiveIsoWeek,
    totalActiveWeeks: sortedWeekNums.length,
  };

  await executor
    .insert(learningStreaks)
    .values({
      userId,
      currentStreakWeeks: stats.currentStreakWeeks,
      longestStreakWeeks: stats.longestStreakWeeks,
      lastActiveIsoWeek: stats.lastActiveIsoWeek,
      totalActiveWeeks: stats.totalActiveWeeks,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: learningStreaks.userId,
      set: {
        currentStreakWeeks: stats.currentStreakWeeks,
        longestStreakWeeks: stats.longestStreakWeeks,
        lastActiveIsoWeek: stats.lastActiveIsoWeek,
        totalActiveWeeks: stats.totalActiveWeeks,
        updatedAt: now,
      },
    });

  return stats;
}

async function finalizeModuleCompletionIfEligible(
  tx: Tx,
  userId: number,
  mod: ModuleRow,
  stages: StageRow[],
  progressRow: typeof moduleProgress.$inferSelect,
  activityEventId: number | null,
  now: Date,
): Promise<ModuleCompletionSummary> {
  const completedKeys = new Set<string>(
    Array.isArray(progressRow.completedStages) ? progressRow.completedStages : [],
  );

  const remaining = getRemainingMandatoryRequirements(
    mod,
    stages,
    completedKeys,
    progressRow.worksheetSubmitted,
    progressRow.evaluationPassed,
  );

  const streakStats = await recomputeUserWeeklyStreak(userId, now, tx);

  if (
    activityEventId !== null &&
    STREAK_MILESTONES.includes(streakStats.currentStreakWeeks as (typeof STREAK_MILESTONES)[number])
  ) {
    try {
      const weeks = streakStats.currentStreakWeeks;
      await createInAppNotificationIfMissing({
        userId,
        eventCode: 'weekly_consistency',
        category: 'Weekly Consistency',
        title: `Streak Milestone: ${weeks} ${weeks === 1 ? 'Week' : 'Weeks'} Active`,
        body:
          weeks === 1
            ? 'Great start! You completed a qualifying learning activity this ISO week.'
            : `Awesome consistency! You have maintained your learning streak for ${weeks} consecutive weeks.`,
        relatedModuleId: null,
      }, tx);
    } catch (err) {
      console.error('Failed to generate streak milestone notification.');
    }
  }

  if (remaining.length > 0) {
    const percent = computeProgressPercent(
      mod,
      stages,
      completedKeys,
      progressRow.worksheetSubmitted,
      progressRow.evaluationPassed,
    );
    await tx
      .update(moduleProgress)
      .set({
        progressPercent: percent,
        mandatoryRequirementsMet: false,
        status: progressRow.status === 'completed' ? 'completed' : 'in_progress',
        lastAccessedAt: now,
        updatedAt: now,
      })
      .where(eq(moduleProgress.id, progressRow.id));

    return {
      completed: false,
      completedAt: null,
      awardedXp: 0,
      streakUpdated: streakStats.currentStreakWeeks > 0,
      currentStreakWeeks: streakStats.currentStreakWeeks,
      remainingRequirements: remaining,
    };
  }

  // All mandatory requirements are met — finalize completion & award Base XP idempotently
  const xpMap = await getBaseXpMap(tx);
  const xpRule = xpMap.get(mod.learningTier) ?? null;
  const idempotencyKey = `base_xp:user:${userId}:module:${mod.id}`;

  let completedAt = progressRow.completedAt ?? now;
  let awardedXp = 0;
  let newlyCompleted = false;

  const [existingCompletion] = await tx
    .select({ completedAt: completionRecords.completedAt })
    .from(completionRecords)
    .where(and(eq(completionRecords.userId, userId), eq(completionRecords.moduleId, mod.id)))
    .limit(1);
  if (existingCompletion) {
    completedAt = existingCompletion.completedAt;
  } else {
    const insertedCompletion = await tx
      .insert(completionRecords)
      .values({
        userId,
        moduleId: mod.id,
        progressId: progressRow.id,
        completedAt: now,
        completionCriteriaSnapshot: {
          learningTier: mod.learningTier,
          competencyLevel: mod.competencyLevel,
          navigationMode: mod.navigationMode,
          worksheetRequirement: mod.worksheetRequirement,
          worksheetSubmitted: progressRow.worksheetSubmitted,
          requiresMandatoryEvaluation: mod.requiresMandatoryEvaluation,
          evaluationPassed: progressRow.evaluationPassed,
          feedbackIsMandatory: false,
          completedStages: Array.from(completedKeys),
        },
      })
      .onConflictDoNothing({
        target: [completionRecords.userId, completionRecords.moduleId],
      })
      .returning({ id: completionRecords.id });
    newlyCompleted = insertedCompletion.length > 0;
    completedAt = now;
  }
  await tx
    .update(moduleProgress)
    .set({
      status: 'completed',
      progressPercent: 100,
      mandatoryRequirementsMet: true,
      completedAt,
      lastAccessedAt: now,
      updatedAt: now,
    })
    .where(eq(moduleProgress.id, progressRow.id));
  if (xpRule) {
    const insertedXp = await tx
      .insert(xpTransactions)
      .values({
        userId,
        moduleId: mod.id,
        activityEventId,
        xpRuleId: xpRule.ruleId,
        transactionType: 'base',
        xpDelta: xpRule.xpAmount,
        idempotencyKey,
        reason: `Completed ${mod.learningTier} module: ${mod.title}`,
        awardedAt: completedAt,
      })
      .onConflictDoNothing({ target: xpTransactions.idempotencyKey })
      .returning({ xpDelta: xpTransactions.xpDelta });
    if (insertedXp.length > 0) {
      awardedXp = insertedXp[0]!.xpDelta;
    }
  }

  // Always check total awarded Base XP for this module if caller inspects completed state
  if (awardedXp === 0) {
    const [existingXp] = await tx
      .select({ xpDelta: xpTransactions.xpDelta })
      .from(xpTransactions)
      .where(eq(xpTransactions.idempotencyKey, idempotencyKey))
      .limit(1);
    awardedXp = existingXp?.xpDelta ?? 0;
  }

  if (newlyCompleted) {
    try {
      await createInAppNotificationIfMissing({
        userId,
        eventCode: 'milestone',
        category: 'Milestone',
        title: `Module Completed: ${mod.title}`,
        body:
          awardedXp > 0
            ? `Congratulations! You fulfilled all mandatory requirements and earned ${awardedXp} Base XP.`
            : 'Congratulations! You fulfilled all mandatory requirements for this module.',
        relatedModuleId: mod.id,
      }, tx);
    } catch (err) {
      console.error('Failed to generate completion notification.');
    }
  }

  return {
    completed: true,
    completedAt: completedAt.toISOString(),
    awardedXp,
    streakUpdated: streakStats.currentStreakWeeks > 0,
    currentStreakWeeks: streakStats.currentStreakWeeks,
    remainingRequirements: [],
  };
}

// ---------------------------------------------------------------------------
// Public / Employee Catalog & Learning Experience Queries
// ---------------------------------------------------------------------------

export async function listModuleCategories(): Promise<ModuleCategorySummary[]> {
  try {
    return await db
      .select({
        id: moduleCategories.id,
        slug: moduleCategories.slug,
        name: moduleCategories.name,
        description: moduleCategories.description,
        sortOrder: moduleCategories.sortOrder,
      })
      .from(moduleCategories)
      .where(eq(moduleCategories.isActive, true))
      .orderBy(asc(moduleCategories.sortOrder), asc(moduleCategories.name));
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listPublishedCatalogModules(
  userId: number,
  filters: CatalogFilters = {},
): Promise<CatalogModuleItem[]> {
  try {
    const conditions = [eq(learningModules.status, 'published')];

    if (filters.categorySlug) {
      conditions.push(eq(moduleCategories.slug, filters.categorySlug));
    }
    if (filters.competencyLevel) {
      conditions.push(eq(learningModules.competencyLevel, filters.competencyLevel));
    }
    if (filters.learningTier) {
      conditions.push(eq(learningModules.learningTier, filters.learningTier));
    }
    if (filters.navigationMode) {
      conditions.push(eq(learningModules.navigationMode, filters.navigationMode));
    }
    if (filters.search && filters.search.trim().length > 0) {
      const pattern = `%${filters.search.trim()}%`;
      conditions.push(
        or(
          ilike(learningModules.title, pattern),
          ilike(learningModules.code, pattern),
          ilike(learningModules.summary, pattern),
        )!,
      );
    }

    const [rows, xpMap] = await Promise.all([
      db
        .select({
          id: learningModules.id,
          code: learningModules.code,
          title: learningModules.title,
          summary: learningModules.summary,
          categoryId: learningModules.categoryId,
          categorySlug: moduleCategories.slug,
          categoryName: moduleCategories.name,
          learningTier: learningModules.learningTier,
          competencyLevel: learningModules.competencyLevel,
          navigationMode: learningModules.navigationMode,
          worksheetRequirement: learningModules.worksheetRequirement,
          requiresWorksheet: learningModules.requiresWorksheet,
          requiresMandatoryEvaluation: learningModules.requiresMandatoryEvaluation,
          estimatedMinutes: learningModules.estimatedMinutes,
          imageUrl: learningModules.imageUrl,
          publishedAt: learningModules.publishedAt,
          createdAt: learningModules.createdAt,
        })
        .from(learningModules)
        .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
        .where(and(...conditions))
        .orderBy(sql`${learningModules.publishedAt} DESC NULLS LAST`, desc(learningModules.createdAt)),
      getBaseXpMap(),
    ]);

    if (rows.length === 0) return [];

    const moduleIds = rows.map((r) => r.id);

    const [stageCountRows, progressRows] = await Promise.all([
      db
        .select({
          moduleId: learningStages.moduleId,
          count: sql<number>`count(*)::int`,
        })
        .from(learningStages)
        .where(inArray(learningStages.moduleId, moduleIds))
        .groupBy(learningStages.moduleId),
      db
        .select({
          moduleId: moduleProgress.moduleId,
          status: moduleProgress.status,
          progressPercent: moduleProgress.progressPercent,
          completedAt: moduleProgress.completedAt,
          lastAccessedAt: moduleProgress.lastAccessedAt,
        })
        .from(moduleProgress)
        .where(and(eq(moduleProgress.userId, userId), inArray(moduleProgress.moduleId, moduleIds))),
    ]);

    const stageCountByModule = new Map(stageCountRows.map((r) => [r.moduleId, r.count]));
    const progressByModule = new Map(progressRows.map((r) => [r.moduleId, r]));

    return rows.map((row) => {
      const prog = progressByModule.get(row.id);
      const tier = row.learningTier as LearningTier;
      return {
        id: row.id,
        code: row.code,
        title: row.title,
        summary: row.summary,
        categoryId: row.categoryId,
        categorySlug: row.categorySlug,
        categoryName: row.categoryName,
        learningTier: tier,
        competencyLevel: row.competencyLevel as CompetencyLevel,
        navigationMode: row.navigationMode as NavigationMode,
        worksheetRequirement: row.worksheetRequirement as WorksheetRequirement,
        requiresWorksheet: row.requiresWorksheet,
        requiresMandatoryEvaluation: row.requiresMandatoryEvaluation,
        feedbackIsMandatory: false,
        estimatedMinutes: row.estimatedMinutes,
        baseXp: xpMap.get(tier)?.xpAmount ?? 0,
        imageUrl: row.imageUrl,
        stageCount: stageCountByModule.get(row.id) ?? 0,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : row.createdAt.toISOString(),
        enrollment: {
          status: (prog?.status as ProgressStatus) ?? 'not_started',
          progressPercent: prog?.progressPercent ?? 0,
          completedAt: prog?.completedAt ? prog.completedAt.toISOString() : null,
          lastAccessedAt: prog?.lastAccessedAt ? prog.lastAccessedAt.toISOString() : null,
        },
      };
    });
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// Read the receipt and the matching progress/position from one snapshot.
export function getPublishedModuleDetailForUser(userId: number, moduleId: number) {
  return db.transaction(tx => readDetail(tx, userId, moduleId),
    { isolationLevel: 'repeatable read', accessMode: 'read only' });
}

function configuredStages(mod: ModuleRow, stages: StageRow[]) {
  return stages.flatMap(stage => {
    if (stage.stageType !== 'worksheet') return [stage];
    if (mod.worksheetRequirement === 'none' && !mod.requiresWorksheet) return [];
    return [{ ...stage, isRequired: mod.worksheetRequirement === 'required' || mod.requiresWorksheet }];
  });
}

async function readDetail(
  tx: Tx,
  userId: number,
  moduleId: number,
): Promise<ModuleDetailPayload | null> {
  try {
    const [modRow] = await tx
      .select({
        mod: learningModules,
        categorySlug: moduleCategories.slug,
        categoryName: moduleCategories.name,
      })
      .from(learningModules)
      .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
      .where(and(eq(learningModules.id, moduleId), eq(learningModules.status, 'published')))
      .limit(1);

    if (!modRow) return null;

    const mod = modRow.mod;

    const rawStages = await tx
      .select()
      .from(learningStages)
      .where(eq(learningStages.moduleId, moduleId))
      .orderBy(asc(learningStages.sortOrder), asc(learningStages.id));
    const receipts = await tx.selectDistinctOn([activityResponses.stageKey]).from(activityResponses)
      .where(and(eq(activityResponses.userId, userId), eq(activityResponses.moduleId, moduleId)))
      .orderBy(activityResponses.stageKey, desc(activityResponses.attemptNumber));
    const positions = await tx.select({ key: learningPositions.stageKey }).from(learningPositions)
      .innerJoin(moduleProgress, eq(learningPositions.progressId, moduleProgress.id))
      .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.moduleId, moduleId)));
    const progressRows = await tx
      .select()
      .from(moduleProgress)
      .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.moduleId, moduleId)))
      .limit(1);
    const worksheetRows = await tx
      .select()
      .from(worksheetSubmissions)
      .where(
        and(
          eq(worksheetSubmissions.userId, userId),
          eq(worksheetSubmissions.moduleId, moduleId),
        ),
      )
      .limit(1);
    const evalAttemptRows = await tx
      .select()
      .from(evaluationAttempts)
      .where(
        and(
          eq(evaluationAttempts.userId, userId),
          eq(evaluationAttempts.moduleId, moduleId),
        ),
      )
      .orderBy(desc(evaluationAttempts.attemptedAt), desc(evaluationAttempts.id))
      .limit(1);
    const feedbackRows = await tx
      .select()
      .from(moduleFeedback)
      .where(and(eq(moduleFeedback.userId, userId), eq(moduleFeedback.moduleId, moduleId)))
      .limit(1);
    const streakRows = await tx
      .select({ currentStreakWeeks: learningStreaks.currentStreakWeeks })
      .from(learningStreaks)
      .where(eq(learningStreaks.userId, userId))
      .limit(1);
    const xpTxRows = await tx
      .select({ xpDelta: xpTransactions.xpDelta })
      .from(xpTransactions)
      .where(eq(xpTransactions.idempotencyKey, `base_xp:user:${userId}:module:${moduleId}`))
      .limit(1);
    const xpMap = await getBaseXpMap(tx);

    const stageRows = configuredStages(mod, rawStages);
    const byKey = new Map(receipts.map(r => [r.stageKey, r]));
    const prog = progressRows[0] ?? null;
    const completedKeys = new Set<string>(
      Array.isArray(prog?.completedStages) ? prog.completedStages : [],
    );
    const worksheet = worksheetRows[0] ?? null;
    const latestEval = evalAttemptRows[0] ?? null;
    const feedback = feedbackRows[0] ?? null;
    const navigationMode = mod.navigationMode as NavigationMode;

    const stagesPublic: LearningStagePublic[] = stageRows.map((stage) => {
      const lock = computeStageLockState(
        navigationMode,
        stage,
        stageRows,
        completedKeys,
        mod.requiresMandatoryEvaluation,
      );
      const receipt = stage.stageType === 'activity' && !lock.isLocked ? byKey.get(stage.stageKey) : null;
      const isStageCompleted =
        stage.stageType === 'worksheet'
          ? Boolean(prog?.worksheetSubmitted) || worksheet?.status === 'submitted'
          : stage.stageType === 'evaluation'
            ? Boolean(prog?.evaluationPassed)
            : stage.stageType === 'feedback'
              ? Boolean(prog?.feedbackSubmitted) || Boolean(feedback)
              : completedKeys.has(stage.stageKey);

      return {
        id: stage.id,
        stageKey: stage.stageKey,
        sortOrder: stage.sortOrder,
        title: stage.title,
        stageType: stage.stageType as StageType,
        isRequired: isEvaluationStageRequired(stage, mod.requiresMandatoryEvaluation),
        contentBody: stage.contentBody,
        estimatedMinutes: stage.estimatedMinutes,
        activityConfig: stripEvaluationAnswers(stage.activityConfig),
        latestResponse: receipt ? {
          answer: receipt.answer, attemptNumber: receipt.attemptNumber,
          scorePercent: receipt.scorePercent, answeredAt: receipt.answeredAt.toISOString(),
        } : null,
        isCompleted: isStageCompleted,
        isLocked: lock.isLocked,
        lockReason: lock.lockReason,
      };
    });

    const worksheetSubmitted =
      Boolean(prog?.worksheetSubmitted) || worksheet?.status === 'submitted';
    const evaluationPassed = Boolean(prog?.evaluationPassed);
    const remaining = getRemainingMandatoryRequirements(
      mod,
      stageRows,
      completedKeys,
      worksheetSubmitted,
      evaluationPassed,
    );

    const tier = mod.learningTier as LearningTier;

    return {
      module: {
        id: mod.id,
        code: mod.code,
        title: mod.title,
        summary: mod.summary,
        categoryId: mod.categoryId,
        categorySlug: modRow.categorySlug,
        categoryName: modRow.categoryName,
        learningTier: tier,
        competencyLevel: mod.competencyLevel as CompetencyLevel,
        navigationMode,
        worksheetRequirement: mod.worksheetRequirement as WorksheetRequirement,
        worksheetPrompt: mod.worksheetPrompt,
        learningObjectives: Array.isArray(mod.learningObjectives) ? mod.learningObjectives : [],
        topics: Array.isArray(mod.topics) ? mod.topics : [],
        requiresWorksheet: mod.requiresWorksheet,
        requiresMandatoryEvaluation: mod.requiresMandatoryEvaluation,
        evaluationPassingScore: mod.evaluationPassingScore ?? 70,
        feedbackIsMandatory: false,
        estimatedMinutes: mod.estimatedMinutes,
        baseXp: xpMap.get(tier)?.xpAmount ?? 0,
        imageUrl: mod.imageUrl,
        publishedAt: mod.publishedAt ? mod.publishedAt.toISOString() : mod.createdAt.toISOString(),
      },
      stages: stagesPublic,
      progress: {
        enrolled: Boolean(prog),
        lastStageKey: stagesPublic.find(s => !s.isLocked && s.stageKey === positions[0]?.key)?.stageKey ?? null,
        status: (prog?.status as ProgressStatus) ?? 'not_started',
        progressPercent: prog?.progressPercent ?? 0,
        completedStages: Array.from(completedKeys),
        worksheetSubmitted,
        evaluationPassed,
        mandatoryRequirementsMet: Boolean(prog?.mandatoryRequirementsMet),
        feedbackSubmitted: Boolean(prog?.feedbackSubmitted) || Boolean(feedback),
        startedAt: prog?.startedAt ? prog.startedAt.toISOString() : null,
        completedAt: prog?.completedAt ? prog.completedAt.toISOString() : null,
        lastAccessedAt: prog?.lastAccessedAt ? prog.lastAccessedAt.toISOString() : null,
      },
      worksheet: worksheet
        ? {
            id: worksheet.id,
            responseText: worksheet.responseText,
            actionPlan: worksheet.actionPlan,
            status: worksheet.status as 'draft' | 'submitted',
            submittedAt: worksheet.submittedAt ? worksheet.submittedAt.toISOString() : null,
            updatedAt: worksheet.updatedAt.toISOString(),
          }
        : null,
      latestEvaluationAttempt: latestEval
        ? {
            id: latestEval.id,
            scorePercent: latestEval.scorePercent,
            passed: latestEval.passed,
            attemptedAt: latestEval.attemptedAt.toISOString(),
          }
        : null,
      feedback: feedback
        ? {
            id: feedback.id,
            rating: feedback.rating,
            comment: feedback.comment,
            submittedAt: feedback.submittedAt.toISOString(),
          }
        : null,
      completion: {
        completed: prog?.status === 'completed',
        completedAt: prog?.completedAt ? prog.completedAt.toISOString() : null,
        awardedXp: xpTxRows[0]?.xpDelta ?? 0,
        streakUpdated: (streakRows[0]?.currentStreakWeeks ?? 0) > 0,
        currentStreakWeeks: streakRows[0]?.currentStreakWeeks ?? 0,
        remainingRequirements: remaining,
      },
    };
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

async function getPublishedModuleOrThrow(moduleId: number, executor: Executor = db): Promise<{
  mod: ModuleRow;
  stages: StageRow[];
}> {
  const [mod] = await executor
    .select()
    .from(learningModules)
    .where(and(eq(learningModules.id, moduleId), eq(learningModules.status, 'published')))
    .limit(1).for('share');

  if (!mod) {
    throw new LearningError('MODULE_NOT_FOUND', 'Published learning module not found.');
  }

  const stages = await executor
    .select()
    .from(learningStages)
    .where(eq(learningStages.moduleId, moduleId))
    .orderBy(asc(learningStages.sortOrder), asc(learningStages.id));

  return { mod, stages: configuredStages(mod, stages) };
}

async function lockedProgress(tx: Tx, userId: number, moduleId: number) {
  const { mod, stages } = await getPublishedModuleOrThrow(moduleId, tx);
  const [progress] = await tx.select().from(moduleProgress)
    .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.moduleId, moduleId)))
    .for('update');
  if (!progress) throw new LearningError('NOT_ENROLLED', 'Start the module first.');
  const completed = new Set<string>(Array.isArray(progress.completedStages) ? progress.completedStages : []);
  function unlocked(stage: StageRow) {
    return !computeStageLockState(mod.navigationMode as NavigationMode, stage, stages,
      completed, mod.requiresMandatoryEvaluation).isLocked;
  }
  function requireStage(key: string) {
    const stage = stages.find(s => s.stageKey === key);
    if (!stage) throw new LearningError('STAGE_NOT_FOUND', 'Stage not found.');
    if (!unlocked(stage)) throw new LearningError('STAGE_LOCKED', 'Stage locked.');
    return stage;
  }
  async function position(stageKey: string) {
    await tx.insert(learningPositions).values({ progressId: progress.id, stageKey })
      .onConflictDoUpdate({ target: learningPositions.progressId, set: { stageKey } });
  }
  function advance(stage: StageRow) {
    const next = stages.slice(stages.indexOf(stage) + 1)
      .find(s => !completed.has(s.stageKey) && unlocked(s));
    return position(next?.stageKey ?? stage.stageKey);
  }
  return { mod, stages, progress, completed, requireStage, position, advance };
}

export function saveLearningPosition(userId: number, moduleId: number, key: string) {
  return db.transaction(async tx => {
    const state = await lockedProgress(tx, userId, moduleId);
    const stage = state.requireStage(key);
    await state.position(stage.stageKey);
    const now = new Date();
    await tx.update(moduleProgress).set({ lastAccessedAt: now, updatedAt: now })
      .where(eq(moduleProgress.id, state.progress.id));
    return { stageKey: stage.stageKey };
  });
}

async function ensureEnrolledProgress(
  userId: number,
  moduleId: number,
  now: Date,
): Promise<{ progress: typeof moduleProgress.$inferSelect; newlyEnrolled: boolean }> {
  const [existing] = await db
    .select()
    .from(moduleProgress)
    .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.moduleId, moduleId)))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(moduleProgress)
      .set({ lastAccessedAt: now, updatedAt: now })
      .where(eq(moduleProgress.id, existing.id))
      .returning();
    return { progress: updated!, newlyEnrolled: false };
  }

  const [created] = await db
    .insert(moduleProgress)
    .values({
      userId,
      moduleId,
      status: 'in_progress',
      progressPercent: 0,
      completedStages: [],
      worksheetSubmitted: false,
      evaluationPassed: false,
      mandatoryRequirementsMet: false,
      feedbackSubmitted: false,
      startedAt: now,
      lastAccessedAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({
      target: [moduleProgress.userId, moduleProgress.moduleId],
    })
    .returning();

  if (created) {
    return { progress: created, newlyEnrolled: true };
  }

  const [raced] = await db
    .select()
    .from(moduleProgress)
    .where(and(eq(moduleProgress.userId, userId), eq(moduleProgress.moduleId, moduleId)))
    .limit(1);
  return { progress: raced!, newlyEnrolled: false };
}

export async function enrollUserInModule(
  userId: number,
  moduleId: number,
): Promise<ModuleDetailPayload> {
  const { mod } = await getPublishedModuleOrThrow(moduleId);
  const now = new Date();
  const { newlyEnrolled } = await ensureEnrolledProgress(userId, mod.id, now);

  if (newlyEnrolled) {
    await db.insert(activityEvents).values({
      userId,
      moduleId: mod.id,
      eventType: 'module_enrolled',
      activityKey: `enroll:module:${mod.id}`,
      isQualifyingForStreak: false,
      isOptionalActivity: false,
      metadata: { learningTier: mod.learningTier, competencyLevel: mod.competencyLevel },
      occurredAt: now,
    });
  }

  const detail = await getPublishedModuleDetailForUser(userId, moduleId);
  if (!detail) {
    throw new LearningError('MODULE_NOT_FOUND', 'Published learning module not found.');
  }
  return detail;
}

async function updatedDetail(userId: number, moduleId: number) {
  const detail = await getPublishedModuleDetailForUser(userId, moduleId);
  if (!detail) throw new LearningError('MODULE_NOT_FOUND', 'Published learning module not found.');
  return detail;
}

export async function completeLearningStage(
  userId: number,
  moduleId: number,
  stageKey: string,
  activityResponse?: Record<string, unknown>,
  attemptNumber?: number,
): Promise<ModuleDetailPayload> {
  await db.transaction(async tx => {
    const state = await lockedProgress(tx, userId, moduleId);
    const { mod, stages, progress, completed } = state;
    const target = stages.find(s => s.stageKey === stageKey);
    if (target && !['overview','content','activity'].includes(target.stageType)) {
      throw new LearningError('VALIDATION_ERROR', 'Use the dedicated form.');
    }
    const stage = state.requireStage(stageKey);
    const now = new Date();
    if (stage.stageType === 'activity') {
      const graded = gradeActivity(stage.activityConfig, activityResponse);
      if (!graded || !attemptNumber) throw new LearningError('VALIDATION_ERROR', 'Invalid answer.');
      const scope = and(eq(activityResponses.userId, userId), eq(activityResponses.moduleId, moduleId),
        eq(activityResponses.stageKey, stageKey));
      const [latest] = await tx.select({ number: activityResponses.attemptNumber })
        .from(activityResponses).where(scope).orderBy(desc(activityResponses.attemptNumber)).limit(1);
      if (attemptNumber !== (latest?.number ?? 0) + 1) {
        const [prior] = await tx.select({ answer: activityResponses.answer }).from(activityResponses)
          .where(and(scope, eq(activityResponses.attemptNumber, attemptNumber)));
        // Replay an acknowledged or lost receipt without rewinding a later position.
        if (prior && JSON.stringify(prior.answer) === JSON.stringify(graded.answer)) return;
        throw new LearningError('STALE_RESPONSE', 'Refresh progress.');
      }
      await tx.insert(activityResponses).values({
        userId, moduleId, stageKey, attemptNumber, ...graded, answeredAt: now,
      });
      if (graded.scorePercent !== null && graded.scorePercent < 100) {
        await state.position(stageKey);
        await tx.update(moduleProgress).set({ lastAccessedAt: now, updatedAt: now })
          .where(eq(moduleProgress.id, progress.id));
        return;
      }
    } else if (activityResponse !== undefined || attemptNumber !== undefined) {
      throw new LearningError('VALIDATION_ERROR', 'Unexpected answer.');
    }

    if (completed.has(stageKey)) return;
    completed.add(stageKey);
    await state.advance(stage);
    const [event] = await tx.insert(activityEvents).values({
      userId, moduleId, eventType: 'stage_completed',
      activityKey: `stage:module:${moduleId}:${stageKey}`,
      isQualifyingForStreak: true, isOptionalActivity: !stage.isRequired,
      metadata: { stageType: stage.stageType, hasActivityResponse: stage.stageType === 'activity' },
      occurredAt: now,
    }).returning({ id: activityEvents.id });
    const [updated] = await tx.update(moduleProgress).set({
      completedStages: Array.from(completed), lastAccessedAt: now, updatedAt: now,
    }).where(eq(moduleProgress.id, progress.id)).returning();
    await finalizeModuleCompletionIfEligible(tx, userId, mod, stages, updated, event.id, now);
  });
  return updatedDetail(userId, moduleId);
}

export async function saveWorksheetSubmission(
  userId: number,
  moduleId: number,
  input: {
    responseText: string; actionPlan: string | null; status: 'draft' | 'submitted';
    previousUpdatedAt?: string | null;
  },
): Promise<ModuleDetailPayload> {
  await db.transaction(async tx => {
    const state = await lockedProgress(tx, userId, moduleId);
    const { mod, stages, progress, completed } = state;
    if (mod.worksheetRequirement === 'none' && !mod.requiresWorksheet) {
      throw new LearningError('WORKSHEET_NOT_ENABLED', 'No worksheet.');
    }
    const stage = stages.find(s => s.stageType === 'worksheet');
    if (stage) state.requireStage(stage.stageKey);

    const [existing] = await tx.select().from(worksheetSubmissions)
      .where(and(eq(worksheetSubmissions.userId, userId), eq(worksheetSubmissions.moduleId, moduleId)));
    const { status, responseText, actionPlan } = input;
    if (existing && existing.status === status && existing.responseText === responseText &&
      existing.actionPlan === actionPlan) return;
    const submitted = existing?.status === 'submitted' || progress.worksheetSubmitted;
    if ((submitted && status === 'draft') ||
      (existing?.updatedAt.toISOString() ?? null) !== (input.previousUpdatedAt ?? null)) {
      throw new LearningError('STALE_RESPONSE', 'Refresh worksheet.');
    }
    const now = new Date(Math.max(Date.now(), (existing?.updatedAt.getTime() ?? 0) + 1));
    const fields = {
      responseText, actionPlan, status, updatedAt: now,
      submittedAt: status === 'submitted' ? existing?.submittedAt ?? now : null,
    };
    await tx.insert(worksheetSubmissions).values({ userId, moduleId, ...fields })
      .onConflictDoUpdate({ target: [worksheetSubmissions.userId, worksheetSubmissions.moduleId], set: fields });
    if (stage) await state.position(stage.stageKey);
    if (status === 'draft' || submitted) {
      await tx.update(moduleProgress).set({ lastAccessedAt: now, updatedAt: now })
        .where(eq(moduleProgress.id, progress.id));
      return;
    }
    const [event] = await tx.insert(activityEvents).values({
      userId, moduleId, eventType: 'worksheet_submitted', activityKey: `worksheet:module:${moduleId}`,
      isQualifyingForStreak: true, isOptionalActivity: mod.worksheetRequirement === 'optional',
      metadata: { requirement: mod.worksheetRequirement }, occurredAt: now,
    }).returning({ id: activityEvents.id });
    if (stage) completed.add(stage.stageKey);
    const [updated] = await tx.update(moduleProgress).set({
      worksheetSubmitted: true, completedStages: Array.from(completed), lastAccessedAt: now, updatedAt: now,
    }).where(eq(moduleProgress.id, progress.id)).returning();
    await finalizeModuleCompletionIfEligible(tx, userId, mod, stages, updated, event.id, now);
  });
  return updatedDetail(userId, moduleId);
}

export async function submitEvaluationAttempt(
  userId: number,
  moduleId: number,
  answers: Record<string, number>,
): Promise<EvaluationAttemptResult> {
  // Evaluation writes the same completedStages array. Serialize it with
  // activities and worksheets without changing its scoring or streak policy.
  const { attempt, passingScore, totalQuestions, correctCount, completion } = await db.transaction(async tx => {
    const { mod, stages, progress, completed: completedKeys, requireStage, position } = await lockedProgress(tx, userId, moduleId);
    const evalStage = stages.find((s) => s.stageType === 'evaluation');
    const questions = evalStage ? parseAdminQuestions(evalStage.activityConfig) : [];
    if (!evalStage || questions.length === 0) {
      throw new LearningError(
        'EVALUATION_NOT_CONFIGURED',
        'No evaluation questions are configured for this module.',
      );
    }

    const now = new Date();
    requireStage(evalStage.stageKey);
    await position(evalStage.stageKey);

    if (Object.keys(answers).length !== questions.length || questions.some(q =>
      !Object.hasOwn(answers, q.id) || !Number.isInteger(answers[q.id]) ||
      answers[q.id] < 0 || answers[q.id] >= q.options.length)) {
      throw new LearningError('VALIDATION_ERROR', 'Invalid selection.');
    }

    // Authoritative server-side grading — client score/pass flags are never accepted.
    let correctCount = 0;
    const sanitizedAnswers: Record<string, number> = {};
    for (const question of questions) {
      const selected = answers[question.id];
      if (
        typeof selected === 'number' &&
        Number.isInteger(selected) &&
        selected >= 0 &&
        selected < question.options.length
      ) {
        sanitizedAnswers[question.id] = selected;
        if (selected === question.correctIndex) {
          correctCount += 1;
        }
      }
    }

    const totalQuestions = questions.length;
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const passingScore = mod.evaluationPassingScore ?? 70;
    const passed = scorePercent >= passingScore;

    const [attempt] = await tx
      .insert(evaluationAttempts)
      .values({
        userId,
        moduleId: mod.id,
        answers: sanitizedAnswers,
        scorePercent,
        passed,
        attemptedAt: now,
      })
      .returning();

    const [evt] = await tx
      .insert(activityEvents)
      .values({
        userId,
        moduleId: mod.id,
        eventType: 'evaluation_attempted',
        activityKey: `evaluation:module:${mod.id}:attempt:${attempt!.id}`,
        isQualifyingForStreak: true,
        isOptionalActivity: !mod.requiresMandatoryEvaluation,
        metadata: { scorePercent, passed, passingScore },
        occurredAt: now,
      })
      .returning({ id: activityEvents.id });

    const alreadyPassed = Boolean(progress.evaluationPassed);
    const nextEvaluationPassed = alreadyPassed || passed;
    if (nextEvaluationPassed) {
      completedKeys.add(evalStage.stageKey);
    }

    const [updatedProgress] = await tx
      .update(moduleProgress)
      .set({
        evaluationPassed: nextEvaluationPassed,
        completedStages: Array.from(completedKeys),
        lastAccessedAt: now,
        updatedAt: now,
      })
      .where(eq(moduleProgress.id, progress.id))
      .returning();

    const completion = await finalizeModuleCompletionIfEligible(
      tx, userId,
      mod,
      stages,
      updatedProgress!,
      evt?.id ?? null,
      now,
    );

    return { attempt, passingScore, totalQuestions, correctCount, completion };
  });

  const refreshedDetail = await getPublishedModuleDetailForUser(userId, moduleId);
  if (!refreshedDetail) {
    throw new LearningError('MODULE_NOT_FOUND', 'Published learning module not found.');
  }

  return {
    attempt: {
      id: attempt!.id,
      scorePercent: attempt!.scorePercent,
      passed: attempt!.passed,
      attemptedAt: attempt!.attemptedAt.toISOString(),
    },
    passingScore,
    totalQuestions,
    correctCount,
    moduleProgress: refreshedDetail.progress,
    completion,
  };
}

export async function submitOptionalModuleFeedback(
  userId: number,
  moduleId: number,
  input: { rating: number; comment?: string | null },
): Promise<ModuleDetailPayload> {
  const { mod } = await getPublishedModuleOrThrow(moduleId);
  const now = new Date();
  const { progress } = await ensureEnrolledProgress(userId, mod.id, now);

  await db
    .insert(moduleFeedback)
    .values({
      userId,
      moduleId: mod.id,
      rating: input.rating,
      comment: input.comment?.trim() ? input.comment.trim() : null,
      submittedAt: now,
    })
    .onConflictDoUpdate({
      target: [moduleFeedback.userId, moduleFeedback.moduleId],
      set: {
        rating: input.rating,
        comment: input.comment?.trim() ? input.comment.trim() : null,
        submittedAt: now,
      },
    });

  await db
    .update(moduleProgress)
    .set({
      feedbackSubmitted: true,
      lastAccessedAt: now,
      updatedAt: now,
    })
    .where(eq(moduleProgress.id, progress.id));

  // Optional feedback never blocks completion and does not grant Base XP.
  const detail = await getPublishedModuleDetailForUser(userId, moduleId);
  if (!detail) {
    throw new LearningError('MODULE_NOT_FOUND', 'Published learning module not found.');
  }
  return detail;
}

// ---------------------------------------------------------------------------
// Academy & Admin Module Management
// ---------------------------------------------------------------------------

export async function listAdminModules(): Promise<AdminModuleRow[]> {
  try {
    const rows = await db
      .select({
        id: learningModules.id,
        code: learningModules.code,
        title: learningModules.title,
        summary: learningModules.summary,
        categoryId: learningModules.categoryId,
        categorySlug: moduleCategories.slug,
        categoryName: moduleCategories.name,
        learningTier: learningModules.learningTier,
        competencyLevel: learningModules.competencyLevel,
        navigationMode: learningModules.navigationMode,
        worksheetRequirement: learningModules.worksheetRequirement,
        requiresMandatoryEvaluation: learningModules.requiresMandatoryEvaluation,
        evaluationPassingScore: learningModules.evaluationPassingScore,
        estimatedMinutes: learningModules.estimatedMinutes,
        topics: learningModules.topics,
        status: learningModules.status,
        publishedAt: learningModules.publishedAt,
        updatedAt: learningModules.updatedAt,
      })
      .from(learningModules)
      .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
      .orderBy(desc(learningModules.updatedAt), desc(learningModules.id));

    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);

    const [stageCounts, enrollCounts, compCounts] = await Promise.all([
      db
        .select({
          moduleId: learningStages.moduleId,
          count: sql<number>`count(*)::int`,
        })
        .from(learningStages)
        .where(inArray(learningStages.moduleId, ids))
        .groupBy(learningStages.moduleId),
      db
        .select({
          moduleId: moduleProgress.moduleId,
          count: sql<number>`count(*)::int`,
        })
        .from(moduleProgress)
        .where(inArray(moduleProgress.moduleId, ids))
        .groupBy(moduleProgress.moduleId),
      db
        .select({
          moduleId: completionRecords.moduleId,
          count: sql<number>`count(*)::int`,
        })
        .from(completionRecords)
        .where(inArray(completionRecords.moduleId, ids))
        .groupBy(completionRecords.moduleId),
    ]);

    const stageMap = new Map(stageCounts.map((r) => [r.moduleId, r.count]));
    const enrollMap = new Map(enrollCounts.map((r) => [r.moduleId, r.count]));
    const compMap = new Map(compCounts.map((r) => [r.moduleId, r.count]));

    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      title: r.title,
      summary: r.summary,
      categoryId: r.categoryId,
      categorySlug: r.categorySlug,
      categoryName: r.categoryName,
      learningTier: r.learningTier as LearningTier,
      competencyLevel: r.competencyLevel as CompetencyLevel,
      navigationMode: r.navigationMode as NavigationMode,
      worksheetRequirement: r.worksheetRequirement as WorksheetRequirement,
      requiresMandatoryEvaluation: r.requiresMandatoryEvaluation,
      evaluationPassingScore: r.evaluationPassingScore ?? 70,
      estimatedMinutes: r.estimatedMinutes,
      topics: Array.isArray(r.topics) ? r.topics : [],
      status: r.status as ModuleStatus,
      stageCount: stageMap.get(r.id) ?? 0,
      enrollmentCount: enrollMap.get(r.id) ?? 0,
      completionCount: compMap.get(r.id) ?? 0,
      publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
      updatedAt: r.updatedAt.toISOString(),
    }));
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function getAdminModuleDetail(moduleId: number): Promise<AdminModuleDetailPayload | null> {
  try {
    const [row] = await db
      .select({
        mod: learningModules,
        categorySlug: moduleCategories.slug,
        categoryName: moduleCategories.name,
      })
      .from(learningModules)
      .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
      .where(eq(learningModules.id, moduleId))
      .limit(1);

    if (!row) return null;

    const stageRows = await db
      .select()
      .from(learningStages)
      .where(eq(learningStages.moduleId, moduleId))
      .orderBy(asc(learningStages.sortOrder), asc(learningStages.id));

    const mod = row.mod;
    return {
      id: mod.id,
      code: mod.code,
      title: mod.title,
      summary: mod.summary,
      categoryId: mod.categoryId,
      categorySlug: row.categorySlug,
      categoryName: row.categoryName,
      learningTier: mod.learningTier as LearningTier,
      competencyLevel: mod.competencyLevel as CompetencyLevel,
      navigationMode: mod.navigationMode as NavigationMode,
      worksheetRequirement: mod.worksheetRequirement as WorksheetRequirement,
      worksheetPrompt: mod.worksheetPrompt,
      learningObjectives: Array.isArray(mod.learningObjectives) ? mod.learningObjectives : [],
      topics: Array.isArray(mod.topics) ? mod.topics : [],
      requiresWorksheet: mod.requiresWorksheet,
      requiresMandatoryEvaluation: mod.requiresMandatoryEvaluation,
      evaluationPassingScore: mod.evaluationPassingScore ?? 70,
      feedbackIsMandatory: false,
      estimatedMinutes: mod.estimatedMinutes,
      imageUrl: mod.imageUrl,
      status: mod.status as ModuleStatus,
      publishedAt: mod.publishedAt ? mod.publishedAt.toISOString() : null,
      createdAt: mod.createdAt.toISOString(),
      updatedAt: mod.updatedAt.toISOString(),
      stages: stageRows.map((s) => ({
        id: s.id,
        stageKey: s.stageKey,
        sortOrder: s.sortOrder,
        title: s.title,
        stageType: s.stageType as StageType,
        isRequired: isEvaluationStageRequired(s, mod.requiresMandatoryEvaluation),
        contentBody: s.contentBody,
        estimatedMinutes: s.estimatedMinutes,
        activityConfig: (s.activityConfig ?? {}) as ActivityConfigAdmin,
      })),
    };
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

function validateStagesInput(stages: LearningStageAdmin[]): void {
  const seenKeys = new Set<string>();
  for (const s of stages) {
    if (seenKeys.has(s.stageKey)) {
      throw new LearningError(
        'DUPLICATE_STAGE_KEY',
        `Duplicate stage key "${s.stageKey}" is not allowed.`,
      );
    }
    seenKeys.add(s.stageKey);
  }
}

function normalizeStageForWrite(
  s: LearningStageAdmin,
  index: number,
  requiresMandatoryEvaluation: boolean,
) {
  const isFeedback = s.stageType === 'feedback';
  const isEvaluation = s.stageType === 'evaluation';
  return {
    stageKey: s.stageKey.trim(),
    sortOrder: Number.isFinite(s.sortOrder) ? s.sortOrder : index,
    title: s.title.trim(),
    stageType: s.stageType,
    isRequired: isFeedback ? false : isEvaluation ? Boolean(requiresMandatoryEvaluation) : Boolean(s.isRequired),
    contentBody: s.contentBody ?? '',
    estimatedMinutes: s.estimatedMinutes ?? null,
    activityConfig: (s.activityConfig ?? {}) as Record<string, unknown>,
  };
}

export async function createAdminModule(
  actorUserId: number,
  input: AdminModuleUpsertInput,
): Promise<AdminModuleDetailPayload> {
  validateStagesInput(input.stages);

  if (input.categoryId !== null) {
    const [cat] = await db
      .select({ id: moduleCategories.id })
      .from(moduleCategories)
      .where(eq(moduleCategories.id, input.categoryId))
      .limit(1);
    if (!cat) {
      throw new LearningError('INVALID_CATEGORY', 'Selected module category does not exist.');
    }
  }

  const requiresWorksheet = input.worksheetRequirement === 'required';
  const normalizedStages = input.stages.map((s, idx) =>
    normalizeStageForWrite(s, idx, input.requiresMandatoryEvaluation),
  );
  const requiredStagesConfig = normalizedStages
    .filter((s) => s.isRequired && s.stageType !== 'feedback')
    .map((s) => s.stageKey);

  let createdId: number;
  try {
    createdId = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(learningModules)
        .values({
          code: input.code.trim().toUpperCase(),
          title: input.title.trim(),
          summary: input.summary?.trim() || null,
          categoryId: input.categoryId,
          learningTier: input.learningTier,
          competencyLevel: input.competencyLevel,
          navigationMode: input.navigationMode,
          worksheetRequirement: input.worksheetRequirement,
          worksheetPrompt: input.worksheetPrompt?.trim() || null,
          learningObjectives: input.learningObjectives.map((o) => o.trim()).filter(Boolean),
          topics: normalizeTopicKeywords(input.topics ?? []),
          requiresWorksheet,
          requiresMandatoryEvaluation: input.requiresMandatoryEvaluation,
          evaluationPassingScore: input.evaluationPassingScore,
          feedbackIsMandatory: false, // Always optional per governance rules
          requiredStagesConfig,
          estimatedMinutes: input.estimatedMinutes ?? null,
          imageUrl: input.imageUrl?.trim() || null,
          status: 'draft',
          createdBy: actorUserId,
        })
        .returning({ id: learningModules.id });

      if (normalizedStages.length > 0) {
        await tx.insert(learningStages).values(
          normalizedStages.map((s) => ({
            moduleId: created!.id,
            ...s,
          })),
        );
      }

      return created!.id;
    });
  } catch (error) {
    const pgErr = error as { code?: string; cause?: { code?: string } };
    if (pgErr.code === '23505' || pgErr.cause?.code === '23505') {
      throw new LearningError(
        'DUPLICATE_MODULE_CODE',
        'A learning module with this code already exists.',
      );
    }
    throw error;
  }

  await recordAuditLog({
    actorUserId,
    action: 'learning_module.created',
    resourceType: 'learning_modules',
    resourceId: String(createdId),
    afterState: { stageCount: normalizedStages.length },
  });

  return (await getAdminModuleDetail(createdId))!;
}

export async function updateAdminModule(
  actorUserId: number,
  moduleId: number,
  input: AdminModuleUpsertInput,
): Promise<AdminModuleDetailPayload> {
  validateStagesInput(input.stages);

  const existing = await getAdminModuleDetail(moduleId);
  if (!existing) {
    throw new LearningError('MODULE_NOT_FOUND', 'Learning module not found.');
  }

  if (input.categoryId !== null) {
    const [cat] = await db
      .select({ id: moduleCategories.id })
      .from(moduleCategories)
      .where(eq(moduleCategories.id, input.categoryId))
      .limit(1);
    if (!cat) {
      throw new LearningError('INVALID_CATEGORY', 'Selected module category does not exist.');
    }
  }

  const requiresWorksheet = input.worksheetRequirement === 'required';
  const normalizedStages = input.stages.map((s, idx) =>
    normalizeStageForWrite(s, idx, input.requiresMandatoryEvaluation),
  );
  const requiredStagesConfig = normalizedStages
    .filter((s) => s.isRequired && s.stageType !== 'feedback')
    .map((s) => s.stageKey);

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(learningModules)
        .set({
          code: input.code.trim().toUpperCase(),
          title: input.title.trim(),
          summary: input.summary?.trim() || null,
          categoryId: input.categoryId,
          learningTier: input.learningTier,
          competencyLevel: input.competencyLevel,
          navigationMode: input.navigationMode,
          worksheetRequirement: input.worksheetRequirement,
          worksheetPrompt: input.worksheetPrompt?.trim() || null,
          learningObjectives: input.learningObjectives.map((o) => o.trim()).filter(Boolean),
          topics: normalizeTopicKeywords(input.topics ?? []),
          requiresWorksheet,
          requiresMandatoryEvaluation: input.requiresMandatoryEvaluation,
          evaluationPassingScore: input.evaluationPassingScore,
          feedbackIsMandatory: false, // Always optional
          requiredStagesConfig,
          estimatedMinutes: input.estimatedMinutes ?? null,
          imageUrl: input.imageUrl?.trim() || null,
          updatedAt: new Date(),
        })
        .where(eq(learningModules.id, moduleId));

      await tx.delete(learningStages).where(eq(learningStages.moduleId, moduleId));
      if (normalizedStages.length > 0) {
        await tx.insert(learningStages).values(
          normalizedStages.map((s) => ({
            moduleId,
            ...s,
          })),
        );
      }
    });
  } catch (error) {
    const pgErr = error as { code?: string; cause?: { code?: string } };
    if (pgErr.code === '23505' || pgErr.cause?.code === '23505') {
      throw new LearningError(
        'DUPLICATE_MODULE_CODE',
        'A learning module with this code already exists.',
      );
    }
    throw error;
  }

  await recordAuditLog({
    actorUserId,
    action: 'learning_module.updated',
    resourceType: 'learning_modules',
    resourceId: String(moduleId),
    afterState: { stageCount: normalizedStages.length },
  });

  return (await getAdminModuleDetail(moduleId))!;
}

export async function setAdminModuleStatus(
  actorUserId: number,
  moduleId: number,
  status: ModuleStatus,
): Promise<AdminModuleDetailPayload> {
  const existing = await getAdminModuleDetail(moduleId);
  if (!existing) {
    throw new LearningError('MODULE_NOT_FOUND', 'Learning module not found.');
  }

  if (status === 'published') {
    const coreStages = existing.stages.filter(
      (s) => s.stageType === 'overview' || s.stageType === 'content' || s.stageType === 'activity',
    );
    if (coreStages.length === 0) {
      throw new LearningError(
        'INVALID_PUBLISH_STATE',
        'Module must have at least one overview, content, or activity stage before publishing.',
      );
    }
    if (existing.requiresMandatoryEvaluation) {
      const evalStage = existing.stages.find((s) => s.stageType === 'evaluation');
      const questions = evalStage ? evalStage.activityConfig.questions ?? [] : [];
      if (questions.length === 0) {
        throw new LearningError(
          'INVALID_PUBLISH_STATE',
          'Mandatory evaluation is enabled, so add an evaluation stage with at least one question before publishing.',
        );
      }
    }
  }

  const now = new Date();
  await db
    .update(learningModules)
    .set({
      status,
      publishedAt: status === 'published' ? (existing.publishedAt ? new Date(existing.publishedAt) : now) : existing.publishedAt ? new Date(existing.publishedAt) : null,
      updatedAt: now,
    })
    .where(eq(learningModules.id, moduleId));

  await recordAuditLog({
    actorUserId,
    action: `learning_module.status_${status}`,
    resourceType: 'learning_modules',
    resourceId: String(moduleId),
    beforeState: { status: existing.status },
    afterState: { status },
  });

  if (status === 'published' && existing.status !== 'published') {
    await notifyEmployeesOfPublishedModule({
      id: existing.id,
      code: existing.code,
      title: existing.title,
      learningTier: existing.learningTier,
      competencyLevel: existing.competencyLevel,
    });
  }

  return (await getAdminModuleDetail(moduleId))!;
}

// ---------------------------------------------------------------------------
// Employee My Learning & Notifications (Live PostgreSQL)
// ---------------------------------------------------------------------------

export async function getEmployeeMyLearningData(
  userId: number,
  statusFilter: 'all' | 'in_progress' | 'completed' = 'all',
): Promise<EmployeeMyLearningData> {
  try {
    const [progressRows, xpMap, completionTierRows] = await Promise.all([
      db
        .select({
          moduleId: learningModules.id,
          code: learningModules.code,
          title: learningModules.title,
          categoryName: moduleCategories.name,
          learningTier: learningModules.learningTier,
          competencyLevel: learningModules.competencyLevel,
          navigationMode: learningModules.navigationMode,
          worksheetRequirement: learningModules.worksheetRequirement,
          requiresMandatoryEvaluation: learningModules.requiresMandatoryEvaluation,
          requiredStagesConfig: learningModules.requiredStagesConfig,
          status: moduleProgress.status,
          progressPercent: moduleProgress.progressPercent,
          completedStages: moduleProgress.completedStages,
          evaluationPassed: moduleProgress.evaluationPassed,
          startedAt: moduleProgress.startedAt,
          completedAt: moduleProgress.completedAt,
          lastAccessedAt: moduleProgress.lastAccessedAt,
        })
        .from(moduleProgress)
        .innerJoin(learningModules, eq(moduleProgress.moduleId, learningModules.id))
        .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
        .where(eq(moduleProgress.userId, userId))
        .orderBy(sql`${moduleProgress.lastAccessedAt} DESC NULLS LAST`, desc(moduleProgress.updatedAt)),
      getBaseXpMap(),
      db
        .select({
          learningTier: learningModules.learningTier,
          count: sql<number>`count(*)::int`,
        })
        .from(completionRecords)
        .innerJoin(learningModules, eq(completionRecords.moduleId, learningModules.id))
        .where(eq(completionRecords.userId, userId))
        .groupBy(learningModules.learningTier),
    ]);

    const tierCountMap = new Map(completionTierRows.map((r) => [r.learningTier, r.count]));
    const totalCompletedForDist = Array.from(tierCountMap.values()).reduce((sum, n) => sum + n, 0);

    const tierMeta: Array<{ tier: LearningTier; label: string; color: string }> = [
      { tier: 'light', label: 'Light Learning', color: '#A3D977' },
      { tier: 'standard', label: 'Standard Learning', color: '#3B82F6' },
      { tier: 'extended', label: 'Extended Learning', color: '#F97316' },
    ];

    const distribution: MyLearningTierDistributionItem[] = tierMeta.map((t) => {
      const completedModules = tierCountMap.get(t.tier) ?? 0;
      const sharePercent =
        totalCompletedForDist > 0 ? Math.round((completedModules / totalCompletedForDist) * 100) : 0;
      return {
        tier: t.tier,
        label: t.label,
        baseXp: xpMap.get(t.tier)?.xpAmount ?? 0,
        completedModules,
        sharePercent,
        color: t.color,
      };
    });

    if (progressRows.length === 0) {
      return {
        userId,
        counts: {
          totalEnrolled: 0,
          inProgress: 0,
          completed: 0,
          worksheetsSubmitted: 0,
          evaluationsAttempted: 0,
        },
        distribution,
        records: [],
        dataSource: 'postgresql',
        fetchedAt: new Date().toISOString(),
      };
    }

    const moduleIds = progressRows.map((r) => r.moduleId);

    const [worksheetRows, evalAttemptRows, evalStageRows, xpTxRows] = await Promise.all([
      db
        .select({
          moduleId: worksheetSubmissions.moduleId,
          status: worksheetSubmissions.status,
          updatedAt: worksheetSubmissions.updatedAt,
          submittedAt: worksheetSubmissions.submittedAt,
        })
        .from(worksheetSubmissions)
        .where(
          and(
            eq(worksheetSubmissions.userId, userId),
            inArray(worksheetSubmissions.moduleId, moduleIds),
          ),
        ),
      db
        .select({
          moduleId: evaluationAttempts.moduleId,
          scorePercent: evaluationAttempts.scorePercent,
          passed: evaluationAttempts.passed,
          attemptedAt: evaluationAttempts.attemptedAt,
        })
        .from(evaluationAttempts)
        .where(
          and(
            eq(evaluationAttempts.userId, userId),
            inArray(evaluationAttempts.moduleId, moduleIds),
          ),
        )
        .orderBy(desc(evaluationAttempts.attemptedAt), desc(evaluationAttempts.id)),
      db
        .select({ moduleId: learningStages.moduleId })
        .from(learningStages)
        .where(
          and(
            inArray(learningStages.moduleId, moduleIds),
            eq(learningStages.stageType, 'evaluation'),
          ),
        ),
      db
        .select({
          moduleId: xpTransactions.moduleId,
          xpDelta: xpTransactions.xpDelta,
        })
        .from(xpTransactions)
        .where(
          and(
            eq(xpTransactions.userId, userId),
            inArray(xpTransactions.moduleId, moduleIds),
            eq(xpTransactions.transactionType, 'base'),
          ),
        ),
    ]);

    const worksheetByModule = new Map(worksheetRows.map((w) => [w.moduleId, w]));
    const hasEvalStageSet = new Set(evalStageRows.map((s) => s.moduleId));
    const xpByModule = new Map<number, number>();
    for (const tx of xpTxRows) {
      if (tx.moduleId !== null) {
        xpByModule.set(tx.moduleId, (xpByModule.get(tx.moduleId) ?? 0) + tx.xpDelta);
      }
    }

    const evalCountByModule = new Map<number, number>();
    const latestEvalByModule = new Map<number, (typeof evalAttemptRows)[number]>();
    for (const attempt of evalAttemptRows) {
      evalCountByModule.set(attempt.moduleId, (evalCountByModule.get(attempt.moduleId) ?? 0) + 1);
      if (!latestEvalByModule.has(attempt.moduleId)) {
        latestEvalByModule.set(attempt.moduleId, attempt);
      }
    }

    const allRecords: MyLearningRecordItem[] = progressRows.map((row) => {
      const ws = worksheetByModule.get(row.moduleId);
      const wsReq = row.worksheetRequirement as WorksheetRequirement;
      const worksheetStatus: MyLearningRecordItem['worksheetStatus'] =
        ws?.status === 'submitted'
          ? 'submitted'
          : ws?.status === 'draft'
            ? 'draft'
            : wsReq === 'none'
              ? 'none'
              : 'not_started';

      const latestEval = latestEvalByModule.get(row.moduleId) ?? null;
      const tier = row.learningTier as LearningTier;

      return {
        moduleId: row.moduleId,
        code: row.code,
        title: row.title,
        categoryName: row.categoryName,
        learningTier: tier,
        competencyLevel: row.competencyLevel as CompetencyLevel,
        navigationMode: row.navigationMode as NavigationMode,
        status: row.status as ProgressStatus,
        progressPercent: row.progressPercent,
        completedStagesCount: Array.isArray(row.completedStages) ? row.completedStages.length : 0,
        requiredStagesCount: Array.isArray(row.requiredStagesConfig)
          ? row.requiredStagesConfig.length
          : 0,
        worksheetRequirement: wsReq,
        worksheetStatus,
        worksheetUpdatedAt: ws
          ? (ws.submittedAt ?? ws.updatedAt).toISOString()
          : null,
        requiresMandatoryEvaluation: row.requiresMandatoryEvaluation,
        hasEvaluationStage: hasEvalStageSet.has(row.moduleId),
        evaluationAttemptsCount: evalCountByModule.get(row.moduleId) ?? 0,
        evaluationPassed: row.evaluationPassed,
        latestEvaluationScore: latestEval ? latestEval.scorePercent : null,
        latestEvaluationAt: latestEval ? latestEval.attemptedAt.toISOString() : null,
        awardedXp: xpByModule.get(row.moduleId) ?? 0,
        eligibleBaseXp: xpMap.get(tier)?.xpAmount ?? 0,
        startedAt: row.startedAt ? row.startedAt.toISOString() : null,
        completedAt: row.completedAt ? row.completedAt.toISOString() : null,
        lastAccessedAt: row.lastAccessedAt ? row.lastAccessedAt.toISOString() : null,
      };
    });

    const filteredRecords =
      statusFilter === 'all'
        ? allRecords
        : allRecords.filter((r) => r.status === statusFilter);

    return {
      userId,
      counts: {
        totalEnrolled: allRecords.length,
        inProgress: allRecords.filter((r) => r.status === 'in_progress').length,
        completed: allRecords.filter((r) => r.status === 'completed').length,
        worksheetsSubmitted: allRecords.filter((r) => r.worksheetStatus === 'submitted').length,
        evaluationsAttempted: allRecords.filter((r) => r.evaluationAttemptsCount > 0).length,
      },
      distribution,
      records: filteredRecords,
      dataSource: 'postgresql',
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listEmployeeNotifications(
  userId: number,
): Promise<EmployeeNotificationsData> {
  try {
    const [items, unreadRow] = await Promise.all([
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
        .orderBy(desc(notifications.createdAt), desc(notifications.id))
        .limit(50),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false))),
    ]);

    return {
      userId,
      unreadCount: unreadRow[0]?.count ?? 0,
      items: items.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        category: n.category,
        deliveryMechanism: n.deliveryMechanism,
        isRead: n.isRead,
        relatedModuleId: n.relatedModuleId,
        createdAt: n.createdAt.toISOString(),
      })),
      dataSource: 'postgresql',
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function markNotificationRead(
  userId: number,
  notificationId: number,
): Promise<boolean> {
  const [updated] = await db
    .update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
    .returning({ id: notifications.id });
  return Boolean(updated);
}

export async function markAllNotificationsRead(userId: number): Promise<number> {
  const updated = await db
    .update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
    .returning({ id: notifications.id });
  return updated.length;
}
