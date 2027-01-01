import { and, eq, isNull } from 'drizzle-orm';
import { moduleEdits } from './edit-schema.ts';
import { z } from 'zod';
import type { db } from './index.ts';
import { roles, userRoles, xpRules, xpTransactions, type learningModules, type learningStages } from './schema.ts';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Module = typeof learningModules.$inferSelect;
type Stage = typeof learningStages.$inferSelect;

const policy = z.strictObject({
  enabled: z.literal(true),
  criterion: z.enum(['stage_completed', 'worksheet_submitted']),
});

// Called only on the first validated completion, under the progress lock.
// Published criteria and the matching Academy rule must both allow the award.
export async function grantOptionalBonus(
  tx: Tx, userId: number, mod: Module, stage: Stage | undefined,
  event: { id: number; eventType: string; isOptionalActivity: boolean }, now: Date,
): Promise<number> {
  if (!stage || stage.isRequired || !event.isOptionalActivity) return 0;
  const config = policy.safeParse(stage.activityConfig?.bonus);
  if (!config.success || config.data.criterion !== event.eventType) return 0;

  let key: string;
  if (stage.stageType === 'activity' && stage.stageKey.trim() && event.eventType === 'stage_completed') {
    key = 'activity:' + stage.stageKey;
  } else if (stage.stageType === 'worksheet' && event.eventType === 'worksheet_submitted' &&
    mod.worksheetRequirement === 'optional' && !mod.requiresWorksheet) {
    // S24 stores one worksheet per module, even if an editor changes the stage key.
    key = 'worksheet';
  } else return 0;

  const scope = `module:${mod.id}:${key}`;
  const [rule] = await tx.select({ id: xpRules.id, amount: xpRules.xpAmount, author: xpRules.updatedBy }).from(xpRules)
    .where(and(eq(xpRules.ruleCode, 'bonus:' + scope),
      eq(xpRules.awardType, 'bonus'), eq(xpRules.isEligible, true), eq(xpRules.isActive, true),
      isNull(xpRules.learningTier))).for('share');
  if (!rule || !Number.isSafeInteger(rule.amount) || rule.amount <= 0) return 0;

  // S26 validates the actor under the account lock at publication. Later
  // role changes must not invalidate an already approved rule. Ignore drafts.
  const [edition] = await tx.select({ author: moduleEdits.publishedBy, amounts: moduleEdits.publishedBonus })
    .from(moduleEdits).where(eq(moduleEdits.moduleId,mod.id));
  if (edition?.author) {
    if (rule.author !== edition.author || edition.amounts[key] !== rule.amount) return 0;
  } else {
    // Legacy S25 rules carry no publication record.
    if (!rule.author) return 0;
    const [academy] = await tx.select({id:userRoles.id}).from(userRoles).innerJoin(roles,eq(roles.id,userRoles.roleId))
      .where(and(eq(userRoles.userId,rule.author),eq(roles.code,'learning_academy')));
    if (!academy) return 0;
  }

  const [inserted] = await tx.insert(xpTransactions).values({
    userId, moduleId: mod.id, activityEventId: event.id, xpRuleId: rule.id,
    transactionType: 'bonus', xpDelta: rule.amount, awardedAt: now,
    idempotencyKey: `bonus_xp:user:${userId}:${scope}`,
    reason: key === 'worksheet' ? 'Optional worksheet submitted' : 'Optional activity completed',
  }).onConflictDoNothing({ target: xpTransactions.idempotencyKey }).returning({ amount: xpTransactions.xpDelta });
  return inserted?.amount ?? 0;
}
