import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { cn } from '@/src/lib/utils';
import type { Practice, QuizResult } from '@/src/lib/roomTypes';
import type { EvaluationQuestionPublic } from '@/src/shared/types';

type Choices = { values: number[]; change: (values: number[]) => void };

function RadioQuestion({ question, selected, choose }: {
  question: EvaluationQuestionPublic; selected?: number; choose: (index: number) => void;
}) {
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-3 font-semibold">{question.prompt}</legend>
      {question.options.map((option, i) => (
        <label key={i} className={cn('flex min-h-12 cursor-pointer items-center gap-3 rounded-md border p-3',
          'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
          selected === i ? 'border-brand-blue bg-brand-blue-soft' : 'hover:bg-muted')}>
          <input type="radio" name={question.id} checked={selected === i}
            className="size-5 shrink-0 accent-brand-blue" onChange={() => choose(i)} />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

function Sequence({ steps, values, change }: Choices & { steps: string[] }) {
  const order = values.length ? values : steps.map((_, i) => i);
  function move(i: number, delta: number) {
    const next = [...order];
    const j = i + delta;
    if (j < 0 || j >= steps.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  }

  return (
    <>
      <p>Use the up and down buttons to put the steps in order.</p>
      <ol className="space-y-2" aria-live="polite">
        {order.map((key, i) => (
          <li className="flex flex-wrap items-center gap-2 rounded-md border p-2" key={key}>
            <span className="min-w-0 flex-1 basis-32 pl-1">{i + 1}. {steps[key]}</span>
            <div className="ml-auto flex gap-1">
              {[-1, 1].map(delta => {
                const Icon = delta === -1 ? ArrowUp : ArrowDown;
                return (
                  <Button key={delta} size="icon" variant="outline"
                    className="aria-disabled:bg-muted aria-disabled:text-muted-foreground"
                    aria-disabled={!steps[i + delta]} onClick={() => move(i, delta)}
                    aria-label={(delta === -1 ? 'Move up ' : 'Move down ') + steps[key]}>
                    <Icon size={18} aria-hidden />
                  </Button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Exercise({ practice, values, change }: Choices & { practice: Practice }) {
  if ('question' in practice) {
    return <RadioQuestion question={practice.question} selected={values[0]} choose={i => change([i])} />;
  }
  if (practice.kind === 'sequencing') {
    return <Sequence steps={practice.steps} values={values} change={change} />;
  }
  return (
    <>
      <p>Match each term to a different answer.</p>
      {practice.left.map((term, i) => (
        <label key={term} className="block space-y-2">
          <span className="font-semibold">{term}</span>
          <select className="block min-h-12 w-full rounded-md border border-muted-foreground bg-card px-3 focus-visible:ring-2 focus-visible:ring-ring"
            value={values[i] ?? -1} onChange={event => {
              const next = [...values];
              next[i] = Number(event.target.value);
              change(next);
            }}>
            <option value={-1}>Choose a match</option>
            {practice.right.map((text, index) => <option key={text} value={index}>{text}</option>)}
          </select>
          {values[i] >= 0 && <span className="block text-sm text-muted-foreground @[18rem]:hidden">{practice.right[values[i]]}</span>}
        </label>
      ))}
      {values.some((v, i) => v >= 0 && values.indexOf(v) !== i) &&
        <p role="alert" className="text-destructive">Duplicate match. Choose a different answer.</p>}
    </>
  );
}

export function Quiz({ questions, values, change, page, turn, submit, error }: Choices & {
  questions: EvaluationQuestionPublic[]; page: number; error: boolean; turn: (page: number) => void; submit: () => void;
}) {
  const heading = useRef<HTMLParagraphElement>(null);
  const previous = useRef(page);
  useLayoutEffect(() => {
    if (previous.current !== page) heading.current?.focus();
    previous.current = page;
  }, [page]);
  const q = questions[page];
  return (
    <>
      <p ref={heading} tabIndex={-1} className="scroll-mt-24 text-sm font-semibold text-brand-blue">
        Question {page + 1} of {questions.length}
      </p>
      <Progress label="Quiz progress" value={100 * (page + 1) / questions.length} />
      <RadioQuestion key={q.id} question={q} selected={values[page]} choose={i => {
        const next = [...values];
        next[page] = i;
        change(next);
      }} />
      {error && <p role="alert" className="text-destructive">Could not confirm your submission. Try again.</p>}
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="outline" disabled={!page} onClick={() => turn(page - 1)}>Previous</Button>
        {page < questions.length - 1
          ? <Button disabled={values[page] == null} onClick={() => turn(page + 1)}>Next</Button>
          : <Button disabled={questions.some((_, i) => values[i] == null)} onClick={submit}>{error ? 'Try again' : 'Submit quiz'}</Button>}
      </div>
    </>
  );
}

export function Review({ quiz, questions, best }: { best: number | null; quiz: QuizResult; questions: EvaluationQuestionPublic[] }) {
  const { attempt, passingScore, correctCount, totalQuestions } = quiz;
  return (
    <>
      <div className="space-y-1 rounded-lg bg-brand-blue-soft p-4" role="status">
        <p className="text-sm">Quiz submitted · Attempt {attempt.id}</p>
        <p className="text-section font-bold text-primary">{attempt.passed ? 'Passed' : 'Not passed'} · {attempt.scorePercent}%</p>
        {best !== null && <p className="font-semibold">Best score: {best}%</p>}
        <p>{correctCount} of {totalQuestions} correct · Passing score {passingScore}%</p>
        {!attempt.passed && quiz.completion.completed && <p>Your previous pass and XP still count.</p>}
        {!attempt.passed && <p>Review the answers and try again.</p>}
      </div>
      <h3 className="font-bold text-primary">Answer review</h3>
      <ol className="space-y-4">
        {quiz.review.map(({ selected, expected, explanation }, i) => (
          <li key={i} className="space-y-1 border-t pt-4">
            <p className="font-semibold">{i + 1}. {questions[i].prompt}</p>
            <p>Your answer · {selected}</p>
            {selected === expected
              ? <p className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 size={16} aria-hidden />Correct</p>
              : <p className="font-semibold text-brand-blue">Correct answer · {expected}</p>}
            <p className="text-muted-foreground">{explanation}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
