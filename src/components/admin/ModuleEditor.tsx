import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { moduleIssue, reorder } from '../../lib/sampleModule';
import { isDemo } from '../../lib/firebase';
import { LEARNING_TIER_LABELS, COMPETENCY_LEVEL_LABELS, NAVIGATION_MODE_LABELS, activityTypes,
  type AdminModuleUpsertInput, type LearningStageAdmin, type ModuleCategorySummary, type StageType } from '../../shared/types';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTrigger } from '../ui/dialog';
import { ModulePreview, dialog } from './ModuleReview';
import { BlockEditor, BonusEditor, Questions, field } from './StageContents';
import { useModuleDraft } from './useModuleDraft';

type Form = AdminModuleUpsertInput;
interface Props {
  initial:Form;
  id?:number;
  revision?:number;
  published:boolean;
  categories:ModuleCategorySummary[];
  suggestions:string[];
  done:()=>void;
}
const heading = 'font-display text-lg font-bold text-primary';
const names = {content:'Content',overview:'Overview',activity:'Activity',worksheet:'Worksheet',
  evaluation:'Evaluation',feedback:'Feedback'};

export function newStage(stageType:StageType,sortOrder:number):LearningStageAdmin {
  return {
    stageKey:crypto.randomUUID(),stageType,sortOrder,title:names[stageType],
    isRequired:['content','overview'].includes(stageType),estimatedMinutes:null,
    contentBody:'',blocks:stageType==='content' || stageType==='overview' ? [{type:'text',text:''}] :
      stageType==='activity' ? [{type:'activity',text:''}] : [],
    activityConfig:stageType==='activity' ? {activityType:'reflection'} : {},
  };
}

export default function ModuleEditor({initial,id,revision,published,categories,suggestions,done}:Props) {
  const draft = useModuleDraft(initial,id,revision);
  const {form,setForm,save,saving,dirty,status,error,canSave} = draft;
  const [index,select] = useState(0);
  const [leaving,setLeaving] = useState(false);
  const [preview,show] = useState(false);
  const editor = useRef<HTMLInputElement>(null);
  const stages = form.stages;
  const stage = stages[index];
  const rights = form.rights ?? {source:'',usage:'',confirmed:false,download:false};
  const patch = (values:Partial<Form>)=>setForm(prev=>({
    ...prev,...values,
    // New or changed materials need a fresh permission check before review.
    ...(prev.rights && (values.stages || values.imageUrl!==undefined) &&
      {rights:{...prev.rights,confirmed:false,download:false}}),
  }));
  function choose(next:number) {
    select(next);
    requestAnimationFrame(()=>editor.current?.focus());
  }
  function add(type:StageType) {
    const next = newStage(type,stages.length);
    if (type==='evaluation') next.isRequired=form.requiresMandatoryEvaluation;
    if (type==='feedback') next.isRequired=form.feedbackIsMandatory;
    if (type==='worksheet') next.isRequired=form.worksheetRequirement==='required';
    patch({stages:[...stages,next],...(type==='worksheet' && form.worksheetRequirement==='none' &&
      {worksheetRequirement:'optional'})});
    choose(stages.length);
  }
  function update(values:Partial<LearningStageAdmin>) {
    const next = {...stage,...values};
    if (next.isRequired) next.activityConfig={...next.activityConfig,bonus:undefined};
    patch({stages:stages.map((s,i)=>i===index ? next:s),
      ...(next.stageType==='feedback' && {feedbackIsMandatory:next.isRequired}),
      ...(next.stageType==='worksheet' && {worksheetRequirement:next.isRequired?'required':'optional'}),
      ...(next.stageType==='evaluation' && {requiresMandatoryEvaluation:next.isRequired})});
  }
  function remove() {
    patch({stages:stages.filter((_,i)=>i!==index).map((s,sortOrder)=>({...s,sortOrder})),
      ...(stage.stageType==='feedback' && {feedbackIsMandatory:false}),
      ...(stage.stageType==='worksheet' && {worksheetRequirement:'none',worksheetPrompt:''}),
      ...(stage.stageType==='evaluation' && {requiresMandatoryEvaluation:false})});
    choose(Math.max(0,index-1));
  }
  function move(next:number) {
    if (!stages[next]) return;
    patch({stages:reorder(stages,index,next)});
    select(next);
  }
  async function closeSaved() {
    setLeaving(true);
    if ((!dirty && initial!==form && !isDemo) || await save()) done();
    else { setLeaving(false); show(false); window.scrollTo(0,0); }
  }
  const issue = moduleIssue(form);
  return <fieldset disabled={leaving} lang="en-US" className="min-w-0 space-y-5 text-sm [overflow-wrap:anywhere] [&_input]:min-h-11 [&_input]:scroll-mt-24 [&_label]:font-medium">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><p className="text-muted-foreground">Learning Academy · Sample</p>
        <h2 className="font-display text-[28px] font-bold text-primary">Module editor</h2>
        <p role="status">{status}</p></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={saving} onClick={()=>{
          if (!dirty || window.confirm('Leave without saving your latest changes?')) done();
        }}>Back to modules</Button>
        <Button disabled={!canSave} onClick={()=>void closeSaved()}>Save draft</Button>
      </div>
    </div>
    {error && <div role="alert" className="rounded-xl border p-4">
      <p>{error} Your edits are still here. Copy them before reopening another revision.</p>
      <Button variant="outline" disabled={!canSave} onClick={draft.retry}>Try again</Button>
    </div>}
    {published && <p className="rounded-xl bg-brand-blue-soft p-4 text-primary">A published version is in use.
      Changes affect learners after review and publication. Existing answers, positions, grades, XP and completions are kept.
      Published stages cannot be removed or repurposed.</p>}
    <Card className="grid min-w-0 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
      <label>Module code<Input value={form.code} maxLength={40} onChange={e=>patch({code:e.target.value})}/></label>
      <label className="xl:col-span-2">Module title<Input value={form.title} maxLength={180}
        onChange={e=>patch({title:e.target.value})}/></label>
      <label className="sm:col-span-full">Learning objectives (one per line)<textarea className={field}
        value={form.learningObjectives.join('\n')} onChange={e=>patch({learningObjectives:e.target.value.split('\n')})}/></label>
      <label className="sm:col-span-full">Summary (optional)<textarea className={field} value={form.summary ?? ''}
        maxLength={1000} onChange={e=>patch({summary:e.target.value})}/></label>
      <label>Category<select className={field} value={form.categoryId ?? ''} onChange={e=>patch({categoryId:Number(e.target.value)})}>
        {!form.categoryId && <option value="">Choose a category</option>}
        {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      {([['competencyLevel','Complexity',COMPETENCY_LEVEL_LABELS],['learningTier','Tier',LEARNING_TIER_LABELS],
        ['navigationMode','Navigation',NAVIGATION_MODE_LABELS]] as const).map(([key,label,options])=>
        <label key={key}>{label}<select className={field} value={form[key]} onChange={e=>patch({[key]:e.target.value})}>
          {Object.entries(options).map(([value,text])=><option key={value} value={value}>{text}</option>)}
        </select></label>)}
      <label>Estimated minutes<Input type="number" min="1" max="2400" value={form.estimatedMinutes ?? ''}
        onChange={e=>patch({estimatedMinutes:Number(e.target.value)||null})}/></label>
      <label>Cover image (Sample URL)<Input value={form.imageUrl ?? ''} onChange={e=>patch({imageUrl:e.target.value})}/></label>
      <label className="sm:col-span-full">Keywords (comma separated)<Input list="topics" value={form.topics?.join(',') ?? ''}
        onChange={e=>patch({topics:e.target.value.split(',')})}/></label>
      <datalist id="topics">{suggestions.map(topic=><option key={topic}>{topic}</option>)}</datalist>
    </Card>
    <div className="grid items-start gap-4 md:grid-cols-[12rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_11rem]">
      <Card className="min-w-0 space-y-2 p-4">
        <h3 className={heading}>Stages</h3>
        {stages.map((s,i)=><Button key={s.stageKey} variant={index===i?'secondary':'ghost'}
          aria-pressed={index===i} className="h-auto w-full justify-start whitespace-normal px-2 text-left" onClick={()=>choose(i)}>
          {i+1}. {s.title || 'Untitled stage'}
        </Button>)}
      </Card>
      {stage ? <Card className="min-w-0 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 aria-live="polite" className={heading}>Stage {index+1} · {stage.stageType}</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label="Move stage up" aria-disabled={index===0}
              onClick={()=>move(index-1)}><ArrowUp size={18}/></Button>
            <Button variant="outline" size="icon" aria-label="Move stage down" aria-disabled={index===stages.length-1}
              onClick={()=>move(index+1)}><ArrowDown size={18}/></Button>
          </div>
        </div>
        <label className="block">Stage title<Input ref={editor} value={stage.title} maxLength={160}
          onChange={e=>update({title:e.target.value})}/></label>
        <label className="block">{names[stage.stageType]} requirement<select className={field} value={Number(stage.isRequired)}
          onChange={e=>update({isRequired:e.target.value==='1'})}>
          <option value="0">Optional</option><option value="1">Required</option>
        </select></label>
        <label className="block">Stage minutes<Input type="number" min="1" max="600" value={stage.estimatedMinutes ?? ''}
          onChange={e=>update({estimatedMinutes:Number(e.target.value)||null})}/></label>
        <BlockEditor stage={stage} change={update}/>
        {stage.stageType==='worksheet' && <label className="block">Worksheet instructions<textarea className={field}
          value={form.worksheetPrompt ?? ''} maxLength={3000} onChange={e=>patch({worksheetPrompt:e.target.value})}/></label>}
        {stage.stageType==='evaluation' && <label className="block">Passing score (%)<Input type="number" min={0} max={100}
          value={form.evaluationPassingScore} onChange={e=>patch({evaluationPassingScore:Number(e.target.value)})}/></label>}
        {stage.stageType==='activity' && <>
          <label className="block">Activity type<select className={field} value={stage.activityConfig.activityType ?? 'reflection'}
            disabled={Boolean(stage.id || stage.activityConfig.questions?.length || stage.activityConfig.checklistItems?.some(Boolean))} onChange={e=>update({activityConfig:{...stage.activityConfig,
              checklistItems:undefined,activityType:e.target.value as typeof activityTypes[number]}})}>
            {activityTypes.map(type=><option key={type} value={type}>{type.replaceAll('_',' ')}</option>)}
          </select></label>
          <label className="block">Instructions<textarea className={field} value={stage.activityConfig.prompt ?? ''}
            onChange={e=>update({activityConfig:{...stage.activityConfig,prompt:e.target.value}})}/></label>
          {!stage.id && (Boolean(stage.activityConfig.questions?.length) || stage.activityConfig.checklistItems?.some(Boolean)) &&
            <p>Remove all questions or checklist items to change the activity type.</p>}
          {stage.activityConfig.activityType==='checklist' && <label>Checklist (one item per line)<textarea className={field}
            value={stage.activityConfig.checklistItems?.join('\n') ?? ''}
            onChange={e=>update({activityConfig:{...stage.activityConfig,checklistItems:e.target.value.split('\n')}})}/></label>}
        </>}
        {(stage.stageType==='evaluation' || stage.stageType==='activity' &&
          !['reflection','checklist'].includes(stage.activityConfig.activityType ?? '')) && <Questions stage={stage} change={update}/>}
        <BonusEditor stage={stage} change={update}/>
        <Button variant="ghost" disabled={Boolean(stage.id) || stages.length===1} onClick={remove}>Remove stage</Button>
      </Card> : <p>Add your first stage to start writing.</p>}
      <Card className="min-w-0 space-y-2 p-4 md:max-xl:col-span-2">
        <h3 className={heading}>Add a stage</h3>
        {(Object.keys(names) as StageType[]).map(type=><Button className="w-full" variant="outline" key={type}
          disabled={stages.length>=40 || (['worksheet','feedback','evaluation'].includes(type) && stages.some(s=>s.stageType===type))}
          onClick={()=>add(type)}>{names[type]}</Button>)}
      </Card>
    </div>
    <Card className="space-y-3 p-4">
      <h3 className={heading}>Sources and usage rights</h3>
      <p>List each item and its permission. Keep the module in draft if anything is unclear.</p>
      <label className="block">Sources<textarea className={field} value={rights.source} maxLength={2000}
        onChange={e=>patch({rights:{...rights,source:e.target.value,confirmed:false,download:false}})}/></label>
      <label className="block">Usage rights<textarea className={field} value={rights.usage} maxLength={2000}
        onChange={e=>patch({rights:{...rights,usage:e.target.value,confirmed:false,download:false}})}/></label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0"
        disabled={!rights.source.trim() || !rights.usage.trim()} checked={rights.confirmed}
        onChange={e=>patch({rights:{...rights,confirmed:e.target.checked,download:false}})}/>I verified usage rights for all materials.</label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0"
        disabled={!rights.confirmed} checked={rights.download}
        onChange={e=>patch({rights:{...rights,download:e.target.checked}})}/>Allow downloads under the recorded rights (permission only)</label>
    </Card>
    <p role="status">{status} · {issue ?? 'Ready for Academy review'}</p>
    <div className="flex flex-wrap gap-3">
      <Dialog open={preview} onOpenChange={show}>
        <DialogTrigger asChild><Button variant="outline">Preview module</Button></DialogTrigger>
        <DialogContent className={dialog}><ModulePreview form={form}/></DialogContent>
      </Dialog>
      <Button disabled={!canSave} onClick={()=>void closeSaved()}>Save and return</Button>
    </div>
  </fieldset>;
}
