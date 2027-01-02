import { z } from 'zod';

// Wire contracts for fields consumed by the learning screens. Demo-only
// presentation fields can extend receipts, never the public question shape.
const text = z.string(), flag = z.boolean(), id = z.int().positive(), count = z.int().nonnegative();
const percent = count.max(100);
const owner = {userId:z.int(),dataSource:z.enum(['demo','postgresql'])};
const item = {moduleId:id,title:text};
const xp = {awardedXp:count,bonusXp:count};
const status = {status:z.enum(['not_started','in_progress','completed']),progressPercent:percent};
const level = z.object({levelNumber:id,title:text,minXp:count});
const metrics = {
  totalXp:z.int(),level:z.object({current:level.nullable(),next:level.nullable(),milestones:z.array(level)}),
  streak:z.object({currentStreakWeeks:count,longestStreakWeeks:count,
    recentWeeks:z.array(z.object({isoWeek:text,week:text,activities:count,active:flag}))}),
};
const category = z.object({id,slug:text,name:text});
const module = z.object({id,title:text,code:text,learningTier:z.enum(['light','standard','extended']),
  navigationMode:z.enum(['sequential','guided_flexible','hybrid']),baseXp:count,
  requiresMandatoryEvaluation:flag,feedbackIsMandatory:flag,worksheetRequirement:z.enum(['none','required','optional'])});
const attempt = z.strictObject({id,scorePercent:percent,passed:flag,attemptedAt:text});
const progress = z.object({...status,enrolled:flag,lastStageKey:text.nullable(),completedStages:z.array(text),
  evaluationPassed:flag,feedbackSubmitted:flag,worksheetSubmitted:flag,mandatoryRequirementsMet:flag});
const completion = z.object({...xp,completed:flag,completedAt:text.nullable(),remainingRequirements:z.array(text)});
const activityConfig = z.strictObject({
  activityType:text.optional(),prompt:text.optional(),checklistItems:z.array(text).optional(),
  questions:z.array(z.strictObject({id:text,prompt:text,options:z.array(text)})).optional(),
});
const detail = z.object({
  module:module.extend({learningObjectives:z.array(text),evaluationPassingScore:percent}),progress,completion,
  stages:z.array(z.object({id,stageKey:text,title:text,stageType:text,isLocked:flag,isCompleted:flag,isRequired:flag,
    activityConfig,latestResponse:z.object({attemptNumber:id,answeredAt:text,scorePercent:percent.nullable(),
      answer:z.union([z.strictObject({choices:z.array(count)}),z.strictObject({checkedIndices:z.array(count)}),
        z.strictObject({response:text})])}).nullable()})),
  bestEvaluationScore:percent.nullable(),latestEvaluationAttempt:attempt.nullable(),
  worksheet:z.object({id,responseText:text,status:z.enum(['draft','submitted']),updatedAt:text}).nullable(),
  feedback:z.object({id,rating:id.max(5),comment:text.nullable(),submittedAt:text}).nullable(),
});
const granted = z.strictObject({baseXp:count,bonusXp:count});
export const contracts = {
  'auth/me':z.object({user:z.object({id:z.int(),uid:text,fullName:text,roles:z.array(text),primaryRole:text,isActive:flag})}),
  'employee/home-dashboard':z.object({dashboard:z.object({...owner,gamification:z.object(metrics),
    snapshot:z.object({allPublishedCompleted:flag,activeModules:count,completedTotal:count}),continueLearning:z.array(z.object({...item,
      completedStagesCount:count,requiredStagesCount:count,progressPercent:percent})),
    recommendedLearning:z.array(z.object({...item,reason:text})),newLearningContent:z.array(z.object(item))})}),
  'employee/my-learning':z.object({myLearning:z.object({...owner,records:z.array(z.object({...item,...xp,...status,
    requiredStagesCount:count,completedStagesCount:count,bestEvaluationScore:percent.nullable(),
    evaluationAttemptsCount:count,evaluationPassed:flag}))})}),
  'employee/learning-summary':z.object({summary:z.object({...owner,...metrics,completedModules:count,
    recentXpTransactions:z.array(z.object({id,xpDelta:z.int(),reason:text,transactionType:text,awardedAt:text}))})}),
  'employee/knowledge-personal':z.object({knowledgePersonal:z.object({...owner,
    savedResources:z.array(z.object({resourceId:id,title:text})),accessHistory:z.array(z.object({resourceId:id,eventType:text}))})}),
  'employee/learning-interests':z.object({savedInterests:z.array(z.object({interestType:text,label:text})),
    options:z.object({categories:z.array(category),topics:z.array(z.object({topic:text}))})}),
  'learning/categories':z.object({categories:z.array(category)}),
  'learning/modules':z.object({modules:z.array(module.extend({stageCount:count,enrollment:z.object(status)}))}),
};
export const receipts = {
  detail:z.object({detail}),position:z.object({stageKey:text}),
  save:z.object({detail,granted}),error:z.object({error:text,code:text.optional()}),
  evaluation:z.object({detail,granted,result:z.object({attempt,passingScore:percent,totalQuestions:id,
    correctCount:count,moduleProgress:progress,completion})}),
};
