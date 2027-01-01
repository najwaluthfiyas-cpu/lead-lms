import type { PoolClient } from 'pg';
import type { z } from 'zod';
import type { AdminModuleUpsertInput } from '../shared/types.ts';
import { blocksOf } from '../shared/lesson.ts';
import { draftSchema, publishIssue, type statusSchema } from './authoring-validation.ts';
import { PeopleError, writeContent } from './accounts.ts';
import { notifyEmployeesOfPublishedModule } from './learning-repository.ts';

type Form = AdminModuleUpsertInput;
type Status = z.infer<typeof statusSchema>;
type State = {
  id: number; revision: number; status: string; draft: Form | null; reviewed_by: number | null;
  published_bonus: Record<string, number> | null;
};

async function current(tx: PoolClient, id: number, revision: number) {
  const { rows: [state] } = await tx.query<State>(`
    SELECT m.id,m.status,e.draft,e.reviewed_by,e.published_bonus,coalesce(e.revision,0) AS revision
    FROM learning_modules m LEFT JOIN module_edits e ON m.id=e.module_id
    WHERE m.id=$1 FOR UPDATE OF m`, [id]);
  if (!state) throw new PeopleError(404,'Module not found.');
  if (revision !== state.revision) throw new PeopleError(409,'Another editor saved a newer revision. Reopen the draft.');
  return state;
}

async function checkIdentity(tx: PoolClient, id: number, form: Form) {
  if (form.categoryId && !(await tx.query('SELECT id FROM module_categories WHERE id=$1 AND is_active',
    [form.categoryId])).rowCount) throw new PeopleError(400,'Choose an active category.');
  if ((await tx.query(`SELECT id FROM learning_modules m LEFT JOIN module_edits e ON e.module_id=m.id
    WHERE m.id<>$1 AND (upper(m.code)=$2 OR e.draft->>'code'=$2)`,[id,form.code])).rowCount) {
    throw new PeopleError(409,'Choose another module code.');
  }
  const {rows} = await tx.query('SELECT id,stage_key,stage_type,activity_config FROM learning_stages WHERE module_id=$1',[id]);
  // Preserve both identifiers. A swap of keys between two existing stages is also a conflict.
  if (rows.some(row => !form.stages.some(s => s.id===row.id && s.stageKey===row.stage_key &&
    s.stageType===row.stage_type && (s.stageType!=='activity' ||
      row.activity_config.activityType===s.activityConfig.activityType))) || form.stages.some(s=>s.id && !rows.some(row=>row.id===s.id &&
      row.stage_key===s.stageKey))) {
    throw new PeopleError(409,'Existing stage identities must be preserved. Reopen the module.');
  }
}

function scope(stage: Form['stages'][number]) {
  return stage.stageType==='worksheet' ? 'worksheet' : 'activity:'+stage.stageKey;
}

function bonuses(form: Form) {
  return Object.fromEntries(form.stages.flatMap(s=>s.activityConfig.bonus ?
    [[scope(s),s.activityConfig.bonus.amount]] : []));
}

async function audit(tx: PoolClient, actor: number, state: State, action: string, after: object) {
  const before = { status:state.status, revision:state.revision, published:state.published_bonus ?? {},
    rights:state.draft?.rights, draft:state.draft ? bonuses(state.draft) : null };
  await tx.query(`INSERT INTO audit_logs(actor_user_id,action,resource_type,resource_id,before_state,after_state)
    VALUES($1,$2,'learning_modules',$3,$4,$5)`, [actor,'learning_module.'+action,String(state.id),before,after]);
}

export function saveDraft(actor: number, form: Form, id?: number, revision=0) {
  return writeContent(actor,async tx=>{
    // writeContent checks the active Sample Academy role under the common account lock.
    if (!id) {
      const { rows } = await tx.query(`INSERT INTO learning_modules(code,title,learning_tier,created_by)
        VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id`,
        [form.code,form.title || 'Untitled draft',form.learningTier,actor]);
      if (!rows.length) throw new PeopleError(409,'Choose another module code.');
      id = Number(rows[0].id);
    }
    const state = await current(tx,id,revision);
    await checkIdentity(tx,id,form);
    const draft = { ...form, stages:form.stages.map((s,sortOrder)=>({...s,sortOrder})) };
    await tx.query(`INSERT INTO module_edits(module_id,revision,draft) VALUES($1,$2,$3)
      ON CONFLICT(module_id) DO UPDATE SET revision=$2,draft=$3,reviewed_by=null,updated_at=now()`,
      [id,revision+1,draft]);
    await audit(tx,actor,state,'draft_saved',{ revision:revision+1, draft:bonuses(draft), rights:draft.rights });
    return { ...draft,id,revision:revision+1,status:state.status,hasDraft:true };
  });
}

async function publish(tx: PoolClient, actor: number, state: State, form: Form) {
  const { id } = state;
  const required = form.stages.filter(s=>s.isRequired).map(s=>s.stageKey);
  await tx.query(`UPDATE learning_modules SET code=$2,title=$3,summary=$4,category_id=$5,learning_tier=$6,
    competency_level=$7,navigation_mode=$8,worksheet_requirement=$9,worksheet_prompt=$10,learning_objectives=$11,
    topics=$12,requires_worksheet=$13,requires_mandatory_evaluation=$14,evaluation_passing_score=$15,
    feedback_is_mandatory=$16,estimated_minutes=$17,image_url=$18,required_stages_config=$19,
    status='published',published_at=coalesce(published_at,now()),updated_at=now() WHERE id=$1`,
    [id,form.code,form.title,form.summary,form.categoryId,form.learningTier,form.competencyLevel,
      form.navigationMode,form.worksheetRequirement,form.worksheetPrompt,JSON.stringify(form.learningObjectives),
      JSON.stringify(form.topics),form.worksheetRequirement==='required',form.requiresMandatoryEvaluation,
      form.evaluationPassingScore,form.feedbackIsMandatory,form.estimatedMinutes,form.imageUrl,JSON.stringify(required)]);
  for (const stage of form.stages) {
    const { bonus,...config } = stage.activityConfig;
    const blocks = blocksOf(stage);
    const activity = { ...config, blocks, ...(bonus && {bonus:{enabled:true,criterion:bonus.criterion}}) };
    await tx.query(`INSERT INTO learning_stages(module_id,stage_key,sort_order,title,stage_type,is_required,
      content_body,estimated_minutes,activity_config) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT(module_id,stage_key) DO UPDATE SET sort_order=$3,title=$4,is_required=$6,
      content_body=$7,estimated_minutes=$8,activity_config=$9,updated_at=now()`,
      [id,stage.stageKey,stage.sortOrder,stage.title,stage.stageType,stage.isRequired,
        blocks.map(b=>b.text).join('\n').slice(0,25000),stage.estimatedMinutes,activity]);
    if (!['worksheet','activity'].includes(stage.stageType)) continue;
    const code = 'bonus:module:'+id+':'+scope(stage);
    if (bonus) {
      await tx.query(`INSERT INTO xp_rules(rule_code,award_type,xp_amount,description,updated_by)
        VALUES($1,'bonus',$2,$3,$4) ON CONFLICT(rule_code) DO UPDATE SET xp_amount=$2,description=$3,
        updated_by=$4,is_eligible=true,is_active=true,updated_at=now(),award_type='bonus',learning_tier=null`,
        [code,bonus.amount,bonus.criterion,actor]);
    } else {
      await tx.query(`UPDATE xp_rules SET is_active=false,is_eligible=false,updated_by=$2,updated_at=now()
        WHERE rule_code=$1 AND award_type='bonus'`,[code,actor]);
    }
  }
  await tx.query(`INSERT INTO module_editions(module_id,revision,published_by,snapshot)
    VALUES($1,$2,$3,$4)`,[id,state.revision+1,actor,form]);
  await tx.query(`UPDATE module_edits SET draft=null,reviewed_by=null,published_by=$2,published_bonus=$3,
    revision=revision+1,updated_at=now() WHERE module_id=$1`,[id,actor,bonuses(form)]);
}

export async function changeStatus(actor: number, id: number, input: Status) {
  const {status,revision} = input;
  const notify = await writeContent(actor,async tx=>{
    const state = await current(tx,id,revision);
    if (status==='archived' || status==='draft') {
      if (status==='draft' && state.status==='published') throw new PeopleError(400,'Save a separate revision instead.');
      await tx.query('UPDATE learning_modules SET status=$2,updated_at=now() WHERE id=$1',[id,status]);
      await tx.query(`INSERT INTO module_edits(module_id,revision) VALUES($1,$2) ON CONFLICT(module_id)
        DO UPDATE SET revision=$2,reviewed_by=null,updated_at=now()`,[id,revision+1]);
      await audit(tx,actor,state,status,{status,revision:revision+1});
      return;
    }
    const parsed = draftSchema.safeParse(state.draft);
    if (!parsed.success) throw new PeopleError(400,'Save a valid draft first.');
    const form = parsed.data;
    const issue = publishIssue(form);
    if (issue) throw new PeopleError(400,issue);
    await checkIdentity(tx,id,form);
    if (input.status==='reviewed') {
      await tx.query('UPDATE module_edits SET reviewed_by=$2 WHERE module_id=$1',[id,actor]);
      await audit(tx,actor,state,'reviewed',input);
      return;
    }
    if (state.reviewed_by!==actor) throw new PeopleError(400,'Review this revision before publishing.');
    await publish(tx,actor,state,form);
    await audit(tx,actor,state,'published',{status,revision:revision+1,published:bonuses(form),rights:form.rights});
    if (state.status!=='published') return {id,...form};
  });
  if (notify) await notifyEmployeesOfPublishedModule(notify);
  return {id,status,revision:status==='reviewed' ? revision : revision+1};
}
