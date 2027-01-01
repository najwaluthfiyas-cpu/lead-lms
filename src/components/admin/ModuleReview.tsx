import { useState } from 'react';
import type { AdminModuleUpsertInput, AdminModuleDetailPayload } from '../../shared/types';
import { LEARNING_TIER_LABELS, COMPETENCY_LEVEL_LABELS as complexity, NAVIGATION_MODE_LABELS as navigation } from '../../shared/types';
import { moduleIssue } from '../../lib/sampleModule';
import { authFetch, isDemo } from '../../lib/firebase';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { LessonBlocks } from '../room/LessonBlocks';

export const dialog = 'max-h-[90dvh] overflow-auto [overflow-wrap:anywhere] [&>button.absolute]:size-11';

export function ModulePreview({ form, review = false }: { form: AdminModuleUpsertInput; review?: boolean }) {
  return <>
    <DialogTitle className="pr-10 leading-tight">{form.title || 'Untitled module'}</DialogTitle>
    <DialogDescription>{review ? 'Learning Academy review' : 'Learner preview'} · {form.code} · {LEARNING_TIER_LABELS[form.learningTier]}</DialogDescription>
    <p className="text-sm">{complexity[form.competencyLevel]} · {navigation[form.navigationMode]}</p>
    <p>{form.summary}</p>
    <ul className="list-disc pl-5">{form.learningObjectives.map((o,i)=><li key={i}>{o}</li>)}</ul>
    <p className="text-sm">Worksheet · {form.worksheetRequirement} · Feedback {form.feedbackIsMandatory?'required':'optional'}</p>
    <p className="text-sm text-muted-foreground">Read only. No submissions, progress or XP.</p>
    {form.stages.map((s, i) => <article className="min-w-0 space-y-2 border-t pt-3" key={s.stageKey}>
      <h3 className="font-display text-lg font-bold text-primary">{i+1}. {s.title}</h3>
      <p className="text-sm text-muted-foreground">{s.isRequired ? 'Required' : 'Optional'} · {s.stageType}
        {s.stageType==='evaluation' && ' · Pass at '+form.evaluationPassingScore+'%'}
      </p>
      <LessonBlocks stage={s}/>
      {s.stageType==='worksheet' && <p>{form.worksheetPrompt}</p>}
      {s.activityConfig.prompt && <p>{s.activityConfig.prompt}</p>}
      {s.activityConfig.checklistItems?.map((item,j)=><p key={j}>{item}</p>)}
      {review && s.activityConfig.bonus && <p>+{s.activityConfig.bonus.amount} Bonus XP · {
        s.activityConfig.bonus.criterion==='stage_completed' ? 'Activity completed' : 'Worksheet submitted'}</p>}
      {s.activityConfig.questions?.map(q => <div key={q.id}>
        <p className="font-bold">{q.prompt}</p>
        <ol className="list-decimal pl-5">{q.options.map((answer,k)=><li key={k}>
          {answer}{review && k===q.correctIndex && <strong> · Correct</strong>}
        </li>)}</ol>
        {review && <p>{q.explanation}</p>}
      </div>)}
    </article>)}
    {review && <div className="space-y-2 border-t pt-4">
      <strong>Sources and permissions</strong>
      <p className="whitespace-pre-wrap">{form.rights?.source}</p>
      <p className="whitespace-pre-wrap">{form.rights?.usage}</p>
      <p>Download permission · {form.rights?.download ? 'Enabled' : 'Off'}</p>
    </div>}
  </>;
}

export async function setStatus(id:number,revision:number,status:'reviewed'|'published'|'archived') {
  const review = status==='reviewed' ? { accuracy:true,relevance:true,rights:true,sampleOnly:true } : {};
  const res = await authFetch('/api/admin/modules/'+id+'/status',{
    method:'POST',body:JSON.stringify({status,revision,...review,...(isDemo && {reviewed:true})}),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Refresh the list and review again.');
}

export function ModuleReview({id,done}:{id:number;done:()=>void}) {
  const [checked,confirm] = useState(false);
  const [busy,setBusy] = useState(false);
  const [form,setForm] = useState<AdminModuleDetailPayload>();
  const [error,setError] = useState('');
  async function load() {
    setForm(undefined);
    setError('');
    confirm(false);
    try {
      const res = await authFetch('/api/admin/modules/'+id);
      if (!res.ok) throw new Error();
      setForm((await res.json()).module);
    } catch { setError('Unable to open the draft. Close and try again.'); }
  }
  async function publish() {
    if (!form || !checked || busy) return;
    setBusy(true);
    try {
      if (!isDemo) await setStatus(id,form.revision,'reviewed');
      await setStatus(id,form.revision,'published');
      done();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to publish. Reopen the draft.');
      confirm(false);
    } finally { setBusy(false); }
  }
  const issue = form && moduleIssue(form);
  return <Dialog onOpenChange={open=>{if(open) void load();}}>
    <DialogTrigger asChild><Button>Review draft</Button></DialogTrigger>
    <DialogContent className={dialog}>
      {form ? <>
        <ModulePreview form={form} review/>
        {form.publishedAt && <p>Updating this module changes what learners see. Existing answers, completions and XP are kept.</p>}
        {issue ? <p role="alert">{issue} Close and select Edit.</p> :
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={checked} onChange={e=>confirm(e.target.checked)} className="size-5 shrink-0"/>
            I checked accuracy, relevance, answers, sources and usage rights. All items are Sample materials.
          </label>}
        <Button disabled={Boolean(issue) || !checked || busy} onClick={()=>void publish()}>Publish</Button>
      </> : <><DialogTitle>Review draft</DialogTitle><DialogDescription>{error || 'Loading…'}</DialogDescription></>}
      {error && form && <p role="alert">{error}</p>}
    </DialogContent>
  </Dialog>;
}
