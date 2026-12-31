import { useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Circle } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/progress';
import { options } from '@/src/lib/exploreUrl';
import { isDemo } from '@/src/lib/firebase';
import type { ModuleDetailPayload } from '@/src/shared/types';

const action = { not_started: 'Mulai', in_progress: 'Lanjutkan', completed: 'Ulas' };
const worksheet = { none: 'Tidak ada', optional: 'Opsional', required: 'Wajib dikirim' };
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
    ? 'Wajib lulus dengan nilai minimal ' + mod.evaluationPassingScore + '%'
    : stages.some(s => s.stageType === 'evaluation') ? 'Opsional' : 'Tidak ada';

  return (
    <section aria-label="Detail modul" className="mx-auto max-w-5xl space-y-4 [overflow-wrap:anywhere]">
      <Button variant="ghost" onClick={onBack}><ArrowLeft size={18} aria-hidden /> Kembali</Button>
      <Card className="grid gap-5 rounded-2xl p-5 sm:p-6 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-brand-blue-ink">
            {isDemo && 'Contoh · '}{mod.code} · {mod.categoryName}
          </p>
          <h1 ref={title} tabIndex={-1} className="font-display text-2xl font-bold text-primary outline-none">
            {isDemo ? mod.title.replace(/^Contoh /, '') : mod.title}
          </h1>
          <p className="text-sm text-muted-foreground">{mod.competencyLevel} · {options.mode[mod.navigationMode]}</p>
          <p className="font-semibold">
            {mod.estimatedMinutes === null ? 'Durasi belum tersedia' : mod.estimatedMinutes + ' menit'}
            {' · '}{mod.baseXp} XP {completion.completed ? '· Selesai' : 'saat selesai'}
          </p>
        </div>
        <div className="space-y-3 self-center">
          <p className="text-sm">{progress.completedStages.length} dari {stages.length} tahap selesai · {progress.progressPercent}%</p>
          <Progress label="Kemajuan modul" value={progress.progressPercent} />
          {available ? <Button className="w-full hover:bg-brand-blue" onClick={onEnter}>
            {action[progress.status]} <ArrowRight size={16} aria-hidden />
          </Button> : <p role="status">Belum ada tahap terbuka. Kembali untuk memilih modul lain.</p>}
        </div>
      </Card>
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
        <Card className="space-y-4 rounded-2xl p-5">
          <h2 className={heading}>Tujuan belajar</h2>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed">
            {(mod.learningObjectives.length ? mod.learningObjectives : [mod.summary ?? mod.title]).map((goal, index) =>
              <li key={index}>{goal}</li>)}
          </ul>
          <h2 className={heading}>Syarat selesai</h2>
          <p className="text-sm">Selesaikan setiap tahap wajib. XP hanya diberikan satu kali.</p>
          <dl className="space-y-2 text-sm">
            <dt className="font-semibold">Lembar kerja (worksheet)</dt>
            <dd>{mod.requiresWorksheet ? worksheet.required : worksheet[mod.worksheetRequirement]}</dd>
            <dt className="font-semibold">Evaluasi</dt>
            <dd>{evaluation}</dd>
          </dl>
        </Card>
        <Card className="rounded-2xl p-5">
          <h2 className={heading}>Tahap belajar</h2>
          <ol className="mt-2 divide-y divide-border">
            {stages.map((stage, index) => {
              const Icon = stage.isCompleted ? CheckCircle2 : stage.isLocked ? Lock : Circle;
              return (
                <li key={stage.stageKey} className="flex items-start gap-3 py-3 text-sm">
                  <Icon size={18} className="mt-0.5 shrink-0 text-brand-blue" aria-hidden />
                  <div>
                    <p className="font-semibold">{index + 1}. {stage.title}</p>
                    <p className="mt-1 text-muted-foreground">
                      {stage.isCompleted ? 'Selesai' : stage.isLocked ? 'Terkunci' : 'Terbuka'}
                      {' · '}{stage.isRequired ? 'Wajib' : 'Opsional'}
                      {stage.estimatedMinutes !== null && ' · ' + stage.estimatedMinutes + ' menit'}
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
