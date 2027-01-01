import { and, eq, inArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { activityEvents, levels } from './schema.ts';
import type { XpRuleSummary } from '../shared/types.ts';
import { weeklyStreak } from '../shared/streak.ts';

// Both the Academy registry and the learner summary join users as u.
// Sum the full ledger, including any separately recorded adjustments or bonuses.
export const learningTotals = `
  (SELECT count(*)::int FROM completion_records WHERE user_id=u.id) AS "completedModules",
  (SELECT count(*)::int FROM module_progress WHERE user_id=u.id AND status='in_progress') AS "inProgressModules",
  (SELECT coalesce(sum(xp_delta),0)::float8 FROM xp_transactions WHERE user_id=u.id) AS "totalXp"`;

export async function configuredLevels() {
  const rows = await db.select({ levelNumber: levels.levelNumber, title: levels.title, minXp: levels.minXp })
    .from(levels).where(and(eq(levels.isConfigured, true), eq(levels.isActive, true))).orderBy(levels.minXp);
  return rows.flatMap(row => row.minXp === null ? [] : [{ ...row, minXp: row.minXp }]);
}

type Executor = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function readStreak(userId: number, now: Date, executor: Executor = db) {
  // Older failed evaluations can still have a true flag. Keep those rows intact.
  const events = await executor.select({ at: activityEvents.occurredAt }).from(activityEvents)
    .where(and(eq(activityEvents.userId, userId), eq(activityEvents.isQualifyingForStreak, true),
      or(inArray(activityEvents.eventType, ['stage_completed', 'worksheet_submitted', 'module_completed']),
        and(eq(activityEvents.eventType, 'evaluation_attempted'),
          sql`${activityEvents.metadata}->'passed' = 'true'::jsonb`))));
  return weeklyStreak(events.map(event => event.at), now, 8);
}

type XpRule = Pick<XpRuleSummary,
  'id' | 'learningTier' | 'awardType' | 'isActive' | 'isEligible' | 'xpAmount'>;

export function eligibleBaseRules(rules: XpRule[]) {
  const map = new Map<string, { ruleId: number; xpAmount: number }>();
  for (const rule of rules) {
    if (rule.awardType === 'base' && rule.learningTier && rule.isActive && rule.isEligible) {
      map.set(rule.learningTier, { ruleId: rule.id, xpAmount: rule.xpAmount });
    }
  }
  return map;
}

// Only compare required keys to required keys. Optional work has its own receipt.
export function requiredStageCounts(row: { completedStages: string[]; requiredStagesConfig: string[] }) {
  const required = new Set(Array.isArray(row.requiredStagesConfig) ? row.requiredStagesConfig : []);
  const completed = new Set(Array.isArray(row.completedStages) ? row.completedStages : []);
  return {
    completedStagesCount: [...required].filter(key => completed.has(key)).length,
    requiredStagesCount: required.size,
  };
}
