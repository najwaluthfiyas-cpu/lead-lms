import { ContextualTutorDrawer } from '../ai/ContextualTutorDrawer';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, BookOpen, CircleHelp } from 'lucide-react';
import { authFetch } from '@/src/lib/firebase';
import type { RoomDetail, RoomStage } from '@/src/lib/roomTypes';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState } from '../ui/feedback';
import { Drawer, Sidebar } from './StageList';
import { Exercise, Quiz, Review } from './Exercises';

type Draft = { values: number[]; page: number };

function Reading({ stage }: { stage: RoomStage }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <p className="max-w-[72ch] whitespace-pre-line leading-[1.6]">{stage.contentBody}</p>
      {stage.video && (
        <figure className="space-y-2">
          <figcaption className="text-sm font-semibold text-brand-blue">
            {stage.video.title} · 10 seconds · No audio
          </figcaption>
          {failed ? (
            <div role="alert">
              <p>Video unavailable. Read the full text above or try again.</p>
              <Button variant="outline" onClick={() => setFailed(false)}>Try again</Button>
            </div>
          ) : (
            <video controls playsInline preload="metadata" aria-label={stage.video.title}
              src={stage.video.url} onError={() => setFailed(true)}
              className="aspect-video w-full max-w-lg rounded-lg bg-muted" />
          )}
        </figure>
      )}
    </>
  );
}

function ready(stage: RoomStage, values: number[]) {
  const p = stage.practice;
  if (!p) return true;
  if (p.kind === 'matching') {
    return p.left.every((_, i) => values[i] >= 0) && new Set(values).size === p.left.length;
  }
  return p.kind === 'sequencing' || values[0] != null;
}

export default function StudyRoom({ initial, onBack }: { initial: RoomDetail; onBack: () => void }) {
  const [detail, setDetail] = useState(initial);
  const [current, setCurrent] = useState(() => {
    const saved = initial.stages.findIndex(s => s.stageKey === initial.progress.lastStageKey && !s.isLocked);
    if (saved >= 0) return saved;
    const next = initial.stages.findIndex(s => !s.isLocked && !s.isCompleted);
    return next >= 0 ? next : initial.stages.findIndex(s => !s.isLocked);
  });
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [awarded, setAwarded] = useState(false);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { module: mod, stages, completion } = detail;
  const stage = stages[current];

  function focusStage() {
    heading.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: 'start' });
  }
  useLayoutEffect(focusStage, [current, finished, detail]);

  if (!stage || stage.isLocked) {
    return <EmptyState icon={BookOpen} title="No stages available"
      description="Go back and choose another module." action={<Button onClick={onBack}>Back</Button>} />;
  }

  const key = stage.stageKey;
  const draft = drafts[key];
  const values = draft?.values ?? [];
  const page = draft?.page ?? 0;
  const evaluation = stage.stageType === 'evaluation';
  const questions = stage.activityConfig.questions ?? [];
  const result = draft ? undefined : stage.submission;
  const quiz = !draft && evaluation ? detail.quiz : undefined;
  const interactive = stage.practice || evaluation;
  const editing = interactive && !result && !quiz;
  const next = stages.findIndex(s => !s.isCompleted && !s.isLocked);
  const following = stages[current + 1];
  const destination = following && !following.isLocked && (completion.completed || !following.isCompleted)
    ? current + 1 : next;
  const nav = { detail, current, choose, busy };

  function choose(index: number) {
    if (!stages[index] || stages[index].isLocked || busy) return;
    setError(false);
    if (index === current) focusStage();
    if (detail.progress.enrolled) {
      void authFetch('/api/learning/modules/' + mod.id + '/position', {
        method: 'PUT', body: JSON.stringify({ stageKey: stages[index].stageKey }),
      }).catch(() => setError(true));
    }
    setCurrent(index);
  }

  function edit(values: number[], page: number) {
    setError(false);
    setDrafts(prev => ({ ...prev, [key]: { values, page } }));
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(false);
    const path = '/api/learning/modules/' + mod.id + '/';
    try {
      if (!detail.progress.enrolled) {
        const enrollment = await authFetch(path + 'enroll', { method: 'POST' });
        if (!enrollment.ok) throw new Error();
      }
      const action = evaluation ? 'evaluation/attempt' : 'stages/' + encodeURIComponent(key) + '/complete';
      const choices = stage.practice?.kind === 'sequencing' && !values.length
        ? stage.practice.steps.map((_, i) => i) : values;
      const body = evaluation ? {
        attemptNumber: (detail.latestEvaluationAttempt?.id ?? 0) + 1,
        answers: Object.fromEntries(questions.map((q, i) => [q.id, values[i]])),
      } : stage.practice ? {
        activityResponse: { choices }, attemptNumber: (stage.latestResponse?.attemptNumber ?? 0) + 1,
      } : {};
      const response = await authFetch(path + action, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error();
      const receipt = await response.json();
      const updated: RoomDetail = receipt.detail;
      if (!updated?.stages?.length) throw new Error();
      setAwarded(receipt.granted.baseXp > 0);
      setDetail(updated);
      setDrafts(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      if (!interactive) {
        if (updated.completion.completed) setFinished(true);
        else setCurrent(updated.stages.findIndex(s => !s.isLocked && !s.isCompleted));
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const change = (values: number[]) => edit(values, page);
  const retry = () => {
    edit([], 0);
    focusStage();
  };

  return (
    <section aria-label="Study room" className="@container space-y-4 [overflow-wrap:anywhere] [&_button]:max-w-full [&_button]:min-w-11 [&_button]:scroll-my-24 [&_button]:whitespace-normal [&_button]:h-auto">
      <div ref={top} className="flex scroll-mt-20 flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={onBack}><ArrowLeft size={18} aria-hidden />Back</Button>
        {!finished && <ContextualTutorDrawer title={mod.title + " · " + stage.title}
          hint={mod.id === 1
            ? 'Distinguish trends from comparisons. Calculate the change without assuming what caused it.'
            : mod.id === 2 ? 'Separate findings from assumptions. Ask for a specific action you can verify.' : undefined} />}
        {!finished && <Drawer {...nav} />}
      </div>
      <div className="grid grid-cols-1 items-start gap-5 @[46rem]:grid-cols-[minmax(0,1fr)_17rem]">
        <Card className="min-w-0 space-y-4 p-3 @[18rem]:p-5 @[32rem]:p-7">
          <p className="text-sm font-semibold text-brand-blue">{mod.code} · {mod.title}</p>
          <h1 id="module-workspace" tabIndex={-1} ref={heading}
            className="scroll-mt-32 text-section font-bold text-primary focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-title">
            {finished ? 'Module complete' : stage.title}
          </h1>
          {finished ? (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-lg bg-secondary p-5 text-section font-bold text-primary">
                <Award size={32} aria-hidden />{completion.awardedXp} XP {awarded ? 'earned' : 'already recorded'}
              </div>
              <p>All stages complete. Repeating this module earns no extra XP.</p>
              <p className="text-sm text-muted-foreground">Reloading the page resets demo progress.</p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={onBack}>Back to learning <ArrowRight size={16} aria-hidden /></Button>
                <Button variant="outline" onClick={() => { setAwarded(false); setFinished(false); choose(0); }}>Review module</Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Stage {current + 1} of {stages.length} · {stage.estimatedMinutes} min
                {stage.isCompleted && ' · Complete'}
              </p>
              <fieldset disabled={busy} className="min-w-0 space-y-4">
                {editing && <p className="text-sm font-semibold text-brand-blue">
                  {busy ? 'Submitting…' : 'Draft · Not submitted'}
                </p>}
                {evaluation ? quiz ? <Review quiz={quiz} questions={questions} best={detail.bestEvaluationScore} /> : (
                  <>
                    <p className="text-sm">Passing score {mod.evaluationPassingScore}%. Review answers after submission.</p>
                    <Quiz {...{ questions, values, page, change, submit }} error={error} turn={i => edit(values, i)} />
                  </>
                ) : stage.practice ? result ? (
                  <div role="status" className="space-y-2 rounded-lg bg-brand-blue-soft p-4">
                    <p className="font-bold text-primary">Answer submitted · {result.correct ? 'Correct' : 'Not quite'}</p>
                    <p>{result.explanation}</p>
                  </div>
                ) : <Exercise practice={stage.practice} values={values} change={change} />
                  : <Reading key={key} stage={stage} />}
                {error && !evaluation && <p role="alert" className="text-destructive">Could not confirm your submission. Try again.</p>}
                <div className="flex flex-wrap items-center gap-2">
                  {error && !evaluation ? <Button onClick={submit}>Try again</Button> : (
                    <>
                      {(!evaluation && !result && (!stage.isCompleted || stage.practice)) && (
                        <Button disabled={!ready(stage, values)} onClick={submit}>
                          {stage.practice ? 'Submit answer' : 'Finish reading'}
                        </Button>
                      )}
                      {(result || quiz) && (
                        <Button variant={stage.isCompleted ? 'outline' : 'default'} onClick={retry}>Try again</Button>
                      )}
                      {stage.isCompleted && (!editing || !draft) && (
                        <Button variant={editing ? 'outline' : 'default'}
                          onClick={() => destination >= 0 ? choose(destination) : setFinished(true)}>
                          {destination >= 0 ? 'Continue' : 'View module results'} <ArrowRight size={16} aria-hidden />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </fieldset>
            </>
          )}
        </Card>
        {!finished && <Sidebar {...nav} />}
      </div>
      {!finished && (
        <details className="max-w-[72ch] rounded-md text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-brand-blue">
            <CircleHelp size={18} aria-hidden />Learning help
          </summary>
          <p>Choose an open stage. Answer correctly to continue. Drafts stay available across stages until you leave. Reloading resets demo progress.</p>
        </details>
      )}
    </section>
  );
}
