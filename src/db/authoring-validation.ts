import { z } from 'zod';
import { activityTypes, type AdminModuleUpsertInput } from '../shared/types.ts';
import { safeMedia } from '../shared/lesson.ts';
import { moduleIssue } from '../lib/sampleModule.ts';
import { gradeActivity } from './activity.ts';

// No HTML parser. New content is plain text plus a closed list of formatting marks.
const text = (max: number) => z.string().max(max).regex(/^[^<\u0000-\u0008\u000b\u000c\u000e-\u001f]*$/);
const key = text(80).regex(/^[a-zA-Z0-9_-]+$/).refine(value => !(value in Object.prototype));
const minutes = (limit: number) => z.int().min(1).max(limit).nullable().default(null);
export const blocksSchema = z.array(z.discriminatedUnion('type', [
  z.strictObject({ type:z.literal('text'), text:text(25000), style:z.enum(['plain','bold','italic']).optional() }),
  z.strictObject({ type:z.enum(['callout','activity']), text:text(3000) }),
  z.strictObject({ type:z.enum(['video','image','document']), text:text(500), url:text(500) })
    .refine(block => !block.url || safeMedia(block.type,block.url)),
])).max(60);

const question = z.strictObject({
  id:key, prompt:text(500), options:z.array(text(300)).min(2).max(6),
  correctIndex:z.int().min(0).max(5), explanation:text(2000).optional(),
}).refine(q => q.correctIndex < q.options.length);
const stage = z.strictObject({
  id:z.int().positive().optional(), stageKey:key, sortOrder:z.int().min(0).max(200),
  title:text(160), stageType:z.enum(['overview','content','activity','worksheet','evaluation','feedback']),
  isRequired:z.boolean(), contentBody:text(25000).default(''), blocks:blocksSchema.optional(),
  estimatedMinutes:minutes(600),
  activityConfig:z.strictObject({
    activityType:z.enum(activityTypes).optional(), prompt:text(2000).optional(),
    checklistItems:z.array(text(300)).max(20).optional(), questions:z.array(question).max(30).optional(),
    bonus:z.strictObject({ enabled:z.literal(true), criterion:z.enum(['stage_completed','worksheet_submitted']),
      amount:z.int().positive().max(2147483647) }).optional(),
  }).default({}),
}).refine(s => {
  const { bonus, questions = [] } = s.activityConfig;
  if (new Set(questions.map(q=>q.id)).size !== questions.length) return false;
  if (s.blocks?.some(b=>b.type==='activity') && s.stageType!=='activity') return false;
  if (questions.length && !['activity','evaluation'].includes(s.stageType)) return false;
  if (!bonus) return true;
  return !s.isRequired && ((s.stageType==='activity' && bonus.criterion==='stage_completed') ||
    (s.stageType==='worksheet' && bonus.criterion==='worksheet_submitted'));
});
export const revision = z.int().nonnegative();
export const draftSchema = z.strictObject({
  rights:z.strictObject({source:text(2000), usage:text(2000), confirmed:z.boolean(), download:z.boolean().default(false)})
    .refine(r=>!r.download || (r.confirmed && !!r.source.trim() && !!r.usage.trim())).optional(),
  code:text(40).trim().toUpperCase().regex(/^[A-Z0-9_-]{2,40}$/), title:text(180),
  summary:text(1000).nullish(), categoryId:z.int().positive().nullable(),
  learningTier:z.enum(['light','standard','extended']), competencyLevel:z.enum(['L1','L2','L3','L4']),
  navigationMode:z.enum(['sequential','guided_flexible','hybrid']),
  worksheetRequirement:z.enum(['none','optional','required']), worksheetPrompt:text(3000).nullish(),
  learningObjectives:z.array(text(400)).max(20), topics:z.array(text(80)).max(20).default([]),
  requiresMandatoryEvaluation:z.boolean(), feedbackIsMandatory:z.boolean(),
  evaluationPassingScore:z.int().min(0).max(100), estimatedMinutes:minutes(2400),
  imageUrl:text(500).nullish().refine(url=>!url || safeMedia('image',url)), stages:z.array(stage).max(40),
}).refine(form => {
  const { stages } = form;
  if (new Set(stages.map(s=>s.stageKey)).size !== stages.length) return false;
  for (const type of ['worksheet','evaluation','feedback']) {
    if (stages.filter(s=>s.stageType===type).length>1) return false;
  }
  return stages.every(s => {
    if (s.stageType==='worksheet') return form.worksheetRequirement!=='none' &&
      s.isRequired===(form.worksheetRequirement==='required');
    if (s.stageType==='feedback') return s.isRequired===form.feedbackIsMandatory;
    if (s.stageType==='evaluation') return s.isRequired===form.requiresMandatoryEvaluation;
    return true;
  });
});

export const statusSchema = z.discriminatedUnion('status',[
  z.strictObject({ status:z.literal('reviewed'), revision, accuracy:z.literal(true), relevance:z.literal(true),
    rights:z.literal(true), sampleOnly:z.literal(true) }),
  z.strictObject({ status:z.enum(['published','archived','draft']), revision }),
]);

export function publishIssue(form: AdminModuleUpsertInput) {
  const issue = moduleIssue(form);
  if (issue) return issue;
  for (const { stageType, activityConfig: config } of form.stages) {
    if (stageType!=='activity') continue;
    const answer = config.questions?.length ? {choices:config.questions.map(q=>q.correctIndex)}
      : config.checklistItems?.length ? {checkedIndices:[0]} : {response:'Sample'};
    if (!gradeActivity(config,answer)) return 'Check the activity type and answers.';
  }
  return null;
}
