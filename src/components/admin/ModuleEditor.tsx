import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { moduleIssue, reorder } from '../../lib/sampleModule';
import { COMPETENCY_LEVEL_LABELS, LEARNING_TIER_LABELS, NAVIGATION_MODE_LABELS,
  type AdminModuleUpsertInput, type EvaluationQuestionAdmin, type LearningStageAdmin,
  type ModuleCategorySummary, type StageType } from '../../shared/types';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

interface Props {
  form: AdminModuleUpsertInput;
  setForm: Dispatch<SetStateAction<AdminModuleUpsertInput>>;
  categories: ModuleCategorySummary[];
  addStage: (type: StageType) => void;
  removeStage: (index: number) => void;
  updateStage: (index: number, patch: Partial<LearningStageAdmin>) => void;
  updateQuestion: (index: number, q: number, patch: Partial<EvaluationQuestionAdmin>) => void;
  addQuestion: (index: number) => void;
  save: () => Promise<string | void>;
  cancel: () => void;
  saving: boolean;
}

const field = 'w-full min-h-11 rounded-md border border-input bg-card p-2 text-sm font-normal';
const action = 'h-auto whitespace-normal text-left';
const heading = 'font-display text-lg font-bold text-primary';

export default function ModuleEditor({ form, setForm, categories, addStage, removeStage, updateStage,
  updateQuestion, addQuestion, save, cancel, saving }: Props) {
  const [index, select] = useState(0);
  const [preview, show] = useState(false);
  const [issue, setIssue] = useState('');
  const alert = useRef<HTMLParagraphElement>(null);
  const editor = useRef<HTMLInputElement>(null);
  const stages = form.stages;
  const stage = stages[index];
  const patch = (values: Partial<AdminModuleUpsertInput>) => setForm(prev => ({ ...prev, ...values }));
  function choose(next: number) {
    select(next);
    requestAnimationFrame(() => editor.current?.focus());
  }
  function move(next: number) {
    if (!stages[next]) return;
    patch({ stages: reorder(stages, index, next) });
    select(next);
  }
  function validate() {
    const message = moduleIssue(form);
    setIssue(message ?? '');
    if (message) requestAnimationFrame(() => alert.current?.focus());
    else show(true);
  }
  return <div lang="en-US" className="space-y-5 text-sm [overflow-wrap:anywhere] [&_input]:min-h-11 [&_input]:scroll-mt-24">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-[28px] font-bold text-primary">Module editor</h2>
      <Button variant="outline" onClick={cancel}>Cancel</Button>
    </div>
    <p>Sample data only. Preview the module before saving a draft. Reloading clears your changes.</p>
    <Card className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
      <label>Module code<Input value={form.code} maxLength={40} onChange={e => patch({ code: e.target.value })} /></label>
      <label className="xl:col-span-2">Module title<Input value={form.title} maxLength={180}
        onChange={e => patch({ title: e.target.value })} /></label>
      <label className="sm:col-span-full">Summary (optional)<textarea className={field} value={form.summary ?? ''}
        maxLength={1000} onChange={e => patch({ summary: e.target.value })} /></label>
      <label>Category<select className={field} value={form.categoryId ?? ''}
        onChange={e => patch({ categoryId: Number(e.target.value) })}>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      {([['competencyLevel', 'Level', COMPETENCY_LEVEL_LABELS], ['learningTier', 'Tier', LEARNING_TIER_LABELS],
        ['navigationMode', 'Navigation', NAVIGATION_MODE_LABELS]] as const).map(([key, label, options]) =>
        <label key={key}>{label}<select className={field} value={form[key]} onChange={e => patch({ [key]: e.target.value })}>
          {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select></label>)}
      <label>Evaluation<select className={field} value={Number(form.requiresMandatoryEvaluation)}
        onChange={e => patch({ requiresMandatoryEvaluation: e.target.value === '1' })}>
        <option value="0">Optional</option><option value="1">Required</option>
      </select></label>
    </Card>
    <div className="grid items-start gap-4 md:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_11rem]">
      <Card className="space-y-2 p-4">
        <h3 className={heading}>Stages</h3>
        {stages.map((s, i) => <Button key={s.stageKey} variant={index === i ? 'secondary' : 'ghost'}
          aria-pressed={index === i} className={action + ' w-full justify-start px-2'} onClick={() => choose(i)}>
          {i + 1}. {s.title || 'Untitled stage'}
        </Button>)}
      </Card>
      <Card className="min-w-0 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 aria-live="polite" className={heading}>Stage {index + 1} · {stage.stageType}</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label="Move stage up" aria-disabled={index === 0}
              onClick={() => move(index - 1)}><ArrowUp size={18} /></Button>
            <Button variant="outline" size="icon" aria-label="Move stage down" aria-disabled={index === stages.length - 1}
              onClick={() => move(index + 1)}><ArrowDown size={18} /></Button>
          </div>
        </div>
        <label className="block">Stage title<Input ref={editor} value={stage.title} maxLength={160}
          onChange={e => updateStage(index, { title: e.target.value })} /></label>
        <label className="block">Stage content<textarea className={field} rows={5} maxLength={25000} value={stage.contentBody}
          onChange={e => updateStage(index, { contentBody: e.target.value })} /></label>
        {stage.stageType === 'feedback' && <label>Feedback<select className={field} value={Number(stage.isRequired)}
          onChange={e => updateStage(index, { isRequired: e.target.value === '1' })}>
          <option value="0">Optional</option><option value="1">Required</option>
        </select></label>}
        {stage.stageType === 'evaluation' && <>
          {stage.activityConfig.questions?.map((q, j) => <fieldset key={q.id} className="min-w-0 space-y-3 border-t pt-3">
            <label className="block">Question {j + 1}<Input value={q.prompt} maxLength={500}
              onChange={e => updateQuestion(index, j, { prompt: e.target.value })} /></label>
            {q.options.map((answer, k) => <label className="block" key={k}>Answer {k + 1}
              <Input value={answer} maxLength={300} onChange={e => updateQuestion(index, j, {
                options: q.options.map((text, i) => i === k ? e.target.value : text),
              })} /></label>)}
            <label className="block">Correct answer<select className={field} value={q.correctIndex}
              onChange={e => updateQuestion(index, j, { correctIndex: Number(e.target.value) })}>
              {q.options.map((_, k) => <option key={k} value={k}>Answer {k + 1}</option>)}
            </select></label>
          </fieldset>)}
          <Button variant="outline" disabled={stage.activityConfig.questions?.length === 30}
            onClick={() => addQuestion(index)}>Add question</Button>
        </>}
        <Button className="block" variant="ghost" disabled={stages.length === 1}
          onClick={() => { removeStage(index); choose(Math.max(0, index - 1)); }}>Remove stage</Button>
      </Card>
      <Card className="space-y-2 p-4 md:max-xl:col-span-2">
        <h3 className={heading}>Add a stage</h3>
        {(['content', 'evaluation', 'feedback'] as const).map(type => <Button className={action + ' w-full capitalize'}
          variant="outline" key={type} disabled={stages.length >= 40 || (type === 'feedback' && stages.some(s => s.stageType === type))}
          onClick={() => { addStage(type); choose(stages.length); }}>{type}</Button>)}
      </Card>
    </div>
    {issue && <p role="alert" className="scroll-mt-24 text-destructive" tabIndex={-1} ref={alert}>{issue}</p>}
    <Dialog open={preview} onOpenChange={open => { if (open) validate(); else if (!saving) show(false); }}>
      <DialogTrigger asChild><Button>Preview module</Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-auto [overflow-wrap:anywhere] [&>button]:size-11">
        <DialogTitle className="pr-10 leading-tight">{form.title}</DialogTitle>
        <DialogDescription>Sample preview · {form.code} · {form.competencyLevel} · {LEARNING_TIER_LABELS[form.learningTier]}</DialogDescription>
        <p>{form.summary}</p>
        {stages.map((s, i) => <article className="space-y-2 border-t pt-3" key={s.stageKey}>
          <h3 className={heading}>{i + 1}. {s.title}</h3>
          <p className="text-sm text-muted-foreground">
            {(s.stageType === 'evaluation' ? form.requiresMandatoryEvaluation : s.isRequired) ? 'Required' : 'Optional'}
          </p>
          <p className="whitespace-pre-wrap">{s.contentBody}</p>
          {s.activityConfig.questions?.map(q => <div key={q.id}>
            <p className="font-bold">{q.prompt}</p>
            <ol className="list-decimal pl-5">{q.options.map((answer, k) => <li key={k}>{answer}</li>)}</ol>
          </div>)}
        </article>)}
        <Button disabled={saving} onClick={async () => {
          const failure = await save();
          if (failure) {
            setIssue(failure);
            show(false);
          }
        }}>Save draft</Button>
      </DialogContent>
    </Dialog>
  </div>;
}
