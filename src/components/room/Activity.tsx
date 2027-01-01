import type { ActivityAnswer, LearningStagePublic } from '@/src/shared/types';
import { Exercise } from './Exercises';
import { Button } from '../ui/button';

export function Activity({ stage, draft, change, busy, submit }: {
  stage: LearningStagePublic;
  draft?: ActivityAnswer;
  change: (answer: ActivityAnswer) => void;
  busy: boolean;
  submit: (answer: ActivityAnswer) => void;
}) {
  const { activityType: type, questions = [], checklistItems = [], prompt } = stage.activityConfig;
  const receipt = stage.latestResponse;
  const answer = draft ?? receipt?.answer;
  const choices = answer && 'choices' in answer ? answer.choices : [];
  const checked = answer && 'checkedIndices' in answer ? answer.checkedIndices : [];
  const text = answer && 'response' in answer ? answer.response : '';
  const order = type === 'sequencing' && !choices.length ? questions.map((_,i) => i) : choices;
  const pick = (choices: number[]) => change({ choices });
  const permutation = type === 'matching' || type === 'sequencing';
  const ready = questions.length
    ? questions.every((q,i) => order[i] >= 0 && order[i] < q.options.length) &&
      (!permutation || new Set(order).size === questions.length)
    : checklistItems.length ? checked.length > 0 : text.trim().length >= (prompt ? 3 : 1);
  const response = questions.length ? { choices: order }
    : checklistItems.length ? { checkedIndices: checked } : { response: text.trim() };
  if (!type || (!questions.length && (permutation || ['quiz','knowledge_check','interactive_video'].includes(type))) ||
    (type === 'checklist' && !checklistItems.length)) {
    return <p role="alert">This activity is unavailable. Contact Learning Academy.</p>;
  }
  return (
    <fieldset disabled={busy} className="min-w-0 space-y-4">
      {prompt && <legend className="mb-3 font-semibold text-primary">{prompt}</legend>}
      {receipt && (
        <p role="status" className="rounded-lg bg-brand-blue-soft p-3 text-sm text-primary">
          Answer submitted · Attempt {receipt.attemptNumber}
          {receipt.scorePercent !== null &&
            ` · ${receipt.scorePercent}% · ${receipt.scorePercent === 100 ? 'Correct' : 'Not quite'}`}
        </p>
      )}
      {questions.length ? type === 'matching' ? (
        <Exercise practice={{ kind: 'matching', left: questions.map(q => q.prompt), right: questions[0].options }}
          values={choices} change={pick} />
      ) : type === 'sequencing' ? (
        <Exercise practice={{ kind: 'sequencing', steps: questions[0].options }} values={order} change={pick} />
      ) : questions.map((q,i) => (
        <Exercise key={q.id} practice={{ kind: type === 'scenario' ? 'scenario' : 'knowledge_check', question: q }}
          values={[choices[i]]} change={([value]) => {
            const next = [...choices];
            next[i] = value;
            pick(next);
          }} />
      )) : checklistItems.length ? checklistItems.map((item,i) => (
        <label key={i} className="flex min-h-12 items-center gap-3 rounded-lg border p-3">
          <input type="checkbox" className="size-5 shrink-0 accent-brand-blue" checked={checked.includes(i)}
            onChange={event => change({ checkedIndices: event.target.checked
              ? [...checked, i] : checked.filter(n => n !== i) })} />
          {item}
        </label>
      )) : (
        <label className="block text-sm font-semibold">
          Your response
          <textarea value={text} rows={4} onChange={e => change({ response: e.target.value })}
            className="mt-2 w-full rounded-xl border border-input bg-card p-3 font-normal focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
      )}
      {draft && <p className="text-sm text-muted-foreground">Draft · Not submitted</p>}
      <Button disabled={!ready || busy} onClick={() => submit(response)}>
        {busy ? 'Saving…' : receipt ? 'Try again' : 'Submit answer'}
      </Button>
    </fieldset>
  );
}
