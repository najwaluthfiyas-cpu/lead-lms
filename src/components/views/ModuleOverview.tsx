import { useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Circle } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/progress';
import { options } from '@/src/lib/exploreUrl';
import { isDemo } from '@/src/lib/firebase';
import type { ModuleDetailPayload } from '@/src/shared/types';

const action = { not_started: 'Start', in_progress: 'Continue', completed: 'Review' };
const worksheet = { none: 'None', optional: 'Optional', required: 'Required' };
const heading = 'font-display text-lg font-bold text-primary';

export function ModuleOverview({ detail, onBack, onEnter }: {
  detail: ModuleDetailPayload;
  onBack: () => void;
  onEnter: () => void;
}) {
  const { module: mod, progress, stages, completion } = detail;
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);
  const available = stages.some(s => !s.isLocked);
  const evaluation = mod.requiresMandatoryEvaluation
    ? 'Minimum passing score ' + mod.evaluationPassingScore + '%'
    : stages.some(s => s.stageType === 'evaluation') ? 'Optional' : 'None';

  return (
    <section aria-label="Module details" className="mx-auto max-w-5xl space-y-4 [overflow-wrap:anywhere]">
      <Button variant="ghost" onClick={onBack}><ArrowLeft size={18} aria-hidden /> Back</Button>
      <Card className="grid gap-5 rounded-2xl p-5 sm:p-6 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-brand-blue-ink">
            {isDemo && 'Demo · '}{mod.code} · {mod.categoryName}
          </p>
          <h1 ref={title} tabIndex={-1} className="font-display text-2xl font-bold text-primary outline-none">
            {isDemo ? mod.title.replace(/^Sample /, '') : mod.title}
          </h1>
          <p className="text-sm text-muted-foreground">{options.level[mod.competencyLevel]} · {options.mode[mod.navigationMode]}</p>
          <p className="font-semibold">
            {mod.estimatedMinutes === null ? 'Duration unavailable' : mod.estimatedMinutes + ' min'}
            {' · '}{mod.baseXp} XP {completion.completed ? '· Complete' : 'on completion'}
          </p>
        </div>
        <div className="space-y-3 self-center">
          <p className="text-sm">{progress.completedStages.length} of {stages.length} stages complete · {progress.progressPercent}%</p>
          <Progress label="Module progress" value={progress.progressPercent} />
          {available ? <Button className="w-full hover:bg-brand-blue" onClick={onEnter}>
            {action[progress.status]} <ArrowRight size={16} aria-hidden />
          </Button> : <p role="status">No open stages. Go back and choose another module.</p>}
        </div>
      </Card>
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
        <Card className="space-y-4 rounded-2xl p-5">
          <h2 className={heading}>Learning objectives</h2>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed">
            {(mod.learningObjectives.length ? mod.learningObjectives : [mod.summary ?? mod.title]).map((goal, index) =>
              <li key={index}>{goal}</li>)}
          </ul>
          <h2 className={heading}>Completion requirements</h2>
          <p className="text-sm">Complete each required stage. You earn XP only once.</p>
          <dl className="space-y-2 text-sm">
            <dt className="font-semibold">Worksheet</dt>
            <dd>{mod.requiresWorksheet ? worksheet.required : worksheet[mod.worksheetRequirement]}</dd>
            <dt className="font-semibold">Evaluation</dt>
            <dd>{evaluation}</dd>
            {stages.some(s=>s.stageType==='feedback') && <>
              <dt className="font-semibold">Feedback</dt>
              <dd>{mod.feedbackIsMandatory ? 'Required' : 'Optional'}</dd>
            </>}
          </dl>
        </Card>
        <Card className="rounded-2xl p-5">
          <h2 className={heading}>Learning stages</h2>
          <ol className="mt-2 divide-y divide-border">
            {stages.map((stage, index) => {
              const Icon = stage.isCompleted ? CheckCircle2 : stage.isLocked ? Lock : Circle;
              return (
                <li key={stage.stageKey} className="flex items-start gap-3 py-3 text-sm">
                  <Icon size={18} className="mt-0.5 shrink-0 text-brand-blue" aria-hidden />
                  <div>
                    <p className="font-semibold">{index + 1}. {stage.title}</p>
                    <p className="mt-1 text-muted-foreground">
                      {stage.isCompleted ? 'Complete' : stage.isLocked ? 'Locked' : 'Open'}
                      {' · '}{stage.isRequired ? 'Required' : 'Optional'}
                      {stage.estimatedMinutes !== null && ' · ' + stage.estimatedMinutes + ' min'}
                    </p>
                    {stage.isLocked && stage.lockReason && <p className="text-muted-foreground">{stage.lockReason}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </section>
  );
}
