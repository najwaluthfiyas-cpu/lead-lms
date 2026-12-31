import { useState } from 'react';
import { LEARNING_TIER_LABELS, type AdminModuleUpsertInput } from '../../shared/types';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

export const complexity = {
  L1: 'L1 Foundation & Basic Application',
  L2: 'L2 Independent Practitioner',
  L3: 'L3 Advanced Practitioner / Specialist',
  L4: 'L4 Expert / Strategic Authority',
};

export const navigation = {
  sequential: 'Sequential Learning',
  guided_flexible: 'Guided Flexible Learning',
  hybrid: 'Hybrid Navigation',
};

export function ModulePreview({ form, review = false }: { form: AdminModuleUpsertInput; review?: boolean }) {
  return <>
    <DialogTitle className="pr-10 leading-tight">{form.title}</DialogTitle>
    <DialogDescription>{review ? 'Learning Academy review' : 'Sample preview'} · {form.code} · {LEARNING_TIER_LABELS[form.learningTier]}</DialogDescription>
    <p className="text-sm">{complexity[form.competencyLevel]} · {navigation[form.navigationMode]}</p>
    <p>{form.summary}</p>
    {form.stages.map((s, i) => <article className="space-y-2 border-t pt-3" key={s.stageKey}>
      <h3 className="font-display text-lg font-bold text-primary">{i + 1}. {s.title}</h3>
      <p className="text-sm text-muted-foreground">
        {(s.stageType === 'evaluation' ? form.requiresMandatoryEvaluation : s.isRequired) ? 'Required' : 'Optional'}
      </p>
      <p className="whitespace-pre-wrap">{s.contentBody}</p>
      {s.activityConfig.questions?.map(q => <div key={q.id}>
        <p className="font-bold">{q.prompt}</p>
        <ol className="list-decimal pl-5">{q.options.map((answer, k) => <li key={k}>
          {answer}{review && k === q.correctIndex && <strong> · Correct</strong>}
        </li>)}</ol>
      </div>)}
    </article>)}
  </>;
}

export function ModuleReview({ form, publish, busy }: {
  form: AdminModuleUpsertInput; publish: () => Promise<void>; busy: boolean;
}) {
  const [checked, confirm] = useState(false);
  return <Dialog onOpenChange={() => confirm(false)}>
    <DialogTrigger asChild><Button disabled={busy}>Review draft</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-auto [overflow-wrap:anywhere] [&>button.absolute]:size-11">
      <ModulePreview form={form} review />
      <p className="text-sm">Publishing this sample does not complete a module or award XP.</p>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={checked} onChange={e => confirm(e.target.checked)} className="size-5 shrink-0" />
        I reviewed the stages, requirements, and answers.
      </label>
      <Button disabled={!checked || busy} onClick={() => void publish()}>Publish</Button>
    </DialogContent>
  </Dialog>;
}
