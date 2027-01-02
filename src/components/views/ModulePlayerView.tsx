import type { RoomDraft } from '../../lib/roomDraft';
import { LessonBlocks } from '../room/LessonBlocks';
import { Activity } from '../room/Activity';
import { Drawer, Sidebar } from '../room/StageList';
import { ModuleOverview } from './ModuleOverview';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  Lock,
  MessageSquareHeart,
  PlayCircle,
  RefreshCw,
  Send,
  Star,
  Target,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Progress } from '@/src/components/ui/progress';
import { useToast } from '@/src/components/ui/toast';
import { ContextualTutorDrawer } from '@/src/components/ai/ContextualTutorDrawer';
import { authFetch } from '@/src/lib/firebase';
import {
  COMPETENCY_LEVEL_LABELS,
  LEARNING_TIER_LABELS,
  NAVIGATION_MODE_LABELS,
  WORKSHEET_REQUIREMENT_LABELS,
  type ActivityAnswer,
  type EvaluationAttemptResult,
  type LearningStagePublic,
  type LearningTier,
  type ModuleDetailPayload,
  type StageType,
  type XpGranted,
} from '@/src/shared/types';

const StudyRoom = import.meta.env.MODE === 'demo' ? lazy(() => import('../room/StudyRoom')) : null;

function tierVariant(tier: LearningTier): 'lime' | 'blue' | 'orange' {
  if (tier === 'light') return 'lime';
  if (tier === 'standard') return 'blue';
  return 'orange';
}

function stageTypeLabel(type: StageType): string {
  switch (type) {
    case 'overview':
      return 'Overview';
    case 'content':
      return 'Content';
    case 'activity':
      return 'Interactive Activity';
    case 'worksheet':
      return 'Worksheet';
    case 'evaluation':
      return 'Evaluation';
    case 'feedback':
      return 'Feedback';
  }
}

export function ModulePlayerView({
  uid,
  roomDraft,
  moduleId,
  onBack,
  showOverview = false,
  onProgressChanged,
}: {
  uid: string;
  roomDraft: RoomDraft;
  moduleId: number;
  onBack: () => void;
  showOverview?: boolean;
  onProgressChanged?: () => void;
}) {
  const [overview, setOverview] = useState(showOverview);
  useEffect(() => {
    if (showOverview && !overview) {
      const stage = document.getElementById('module-workspace');
      stage?.focus({ preventScroll: true });
      stage?.scrollIntoView({ block: 'start' });
    }
  }, [showOverview, overview]);
  const { notify } = useToast();

  function showGrant({ baseXp, bonusXp }: XpGranted) {
    if (!baseXp && !bonusXp) return;
    notify({
      title: baseXp ? 'Module completed' : 'Optional work completed',
      description: [baseXp && `+${baseXp} Base XP`, bonusXp && `+${bonusXp} Bonus XP`].filter(Boolean).join(' · '),
      tone: 'success',
    });
  }

  const [detail, setDetail] = useState<ModuleDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [activeStageKey, setActiveStageKey] = useState<string | null>(null);

  const [drafts, setDrafts] = useState(new Map<string, ActivityAnswer>());
  const [worksheetVersion, setWorksheetVersion] = useState<string | null>(null);

  // Worksheet form state
  const [worksheetText, setWorksheetText] = useState('');
  const [worksheetActionPlan, setWorksheetActionPlan] = useState('');

  // Evaluation form state
  const [evalAnswers, setEvalAnswers] = useState<Record<string, number>>({});
  const [lastEvalResult, setLastEvalResult] = useState<EvaluationAttemptResult | null>(null);

  // Feedback state
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const [notice, setNotice] = useState('');
  const [editedQuiz, setEditedQuiz] = useState<number | null | undefined>(undefined);
  const [editedFeedback, setEditedFeedback] = useState(false);
  const worksheetDirty = !!detail && (worksheetText !== (detail.worksheet?.responseText ?? '') ||
    worksheetActionPlan !== (detail.worksheet?.actionPlan ?? ''));

  useLayoutEffect(() => {
    if (!detail?.progress.enrolled || StudyRoom) return;
    roomDraft.remember({
      uid, moduleId, stage:activeStageKey, drafts,
      worksheet:worksheetDirty ? {version:worksheetVersion, text:worksheetText, plan:worksheetActionPlan} : undefined,
      evaluation:editedQuiz !== undefined ? {answers:evalAnswers, previous:editedQuiz} : undefined,
      feedback:editedFeedback ? {rating:feedbackRating, comment:feedbackComment} : undefined,
    });
  }, [uid,moduleId,roomDraft,detail,activeStageKey,drafts,worksheetDirty,worksheetVersion,worksheetText,
    worksheetActionPlan,editedQuiz,evalAnswers,editedFeedback,feedbackRating,feedbackComment]);

  const syncFormStateFromDetail = useCallback((payload: ModuleDetailPayload) => {
    const pending = roomDraft.read(uid,payload);
    const sheet = pending?.worksheet;
    const saved = payload.worksheet;
    const same = sheet && sheet.text === saved?.responseText && sheet.plan === (saved.actionPlan ?? '');
    setWorksheetVersion(sheet && !same ? sheet.version : saved?.updatedAt ?? null);
    setWorksheetText(sheet?.text ?? saved?.responseText ?? '');
    setWorksheetActionPlan(sheet?.plan ?? saved?.actionPlan ?? '');
    setFeedbackRating(pending?.feedback?.rating ?? payload.feedback?.rating ?? 5);
    setFeedbackComment(pending?.feedback?.comment ?? payload.feedback?.comment ?? '');
    setEditedFeedback(!!pending?.feedback);
    setDrafts(pending?.drafts ?? new Map());
    setEvalAnswers(pending?.evaluation?.answers ?? {});
    setEditedQuiz(pending?.evaluation?.previous);
    setLastEvalResult(null);
    const stage = payload.stages.find(s => !s.isLocked && s.stageKey === pending?.stage);
    setActiveStageKey(stage?.stageKey ?? payload.progress.lastStageKey ??
      payload.stages.find(s => !s.isLocked && !s.isCompleted)?.stageKey ?? payload.stages[0]?.stageKey ?? null);
    if (pending) {
      setOverview(false);
      setNotice('Your local edits are here. Check the saved progress before submitting again.');
    }
  }, [uid,roomDraft]);

  const loadModule = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load learning module.');
      }
      const payload = data.detail as ModuleDetailPayload;
      setDetail(payload);
      syncFormStateFromDetail(payload);

    } catch (err) {
      setError('Could not update progress. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [moduleId, syncFormStateFromDetail]);

  useEffect(() => {
    void loadModule();
  }, [loadModule]);

  const activeStage: LearningStagePublic | null = useMemo(() => {
    if (!detail || detail.stages.length === 0) return null;
    return detail.stages.find((s) => s.stageKey === activeStageKey) ?? detail.stages[0] ?? null;
  }, [detail, activeStageKey]);

  function focusWorkspace() {
    requestAnimationFrame(() => {
      const workspace = document.getElementById('module-workspace');
      workspace?.focus({ preventScroll: true });
      workspace?.scrollIntoView({ block: 'start' });
    });
  }

  const handleEnroll = async () => {
    if (busyAction) return;
    setBusyAction('enroll');
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}/enroll`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to enroll in module.');
      }
      const payload = data.detail as ModuleDetailPayload;
      setDetail(payload);
      syncFormStateFromDetail(payload);
      setOverview(false);
      focusWorkspace();
      onProgressChanged?.();
    } catch (err) {
      notify({
        title: 'Enrollment failed',
        description: err instanceof TypeError ? 'Check your connection and try again. Keep this tab open.'
          : err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const choose = async (index: number) => {
    const stage = detail?.stages[index];
    if (!stage || stage.isLocked || busyAction || !detail?.progress.enrolled) return;
    setBusyAction('position');
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}/position`, {
        method: 'PUT', body: JSON.stringify({ stageKey: stage.stageKey }),
      });
      if (!res.ok || (await res.json()).stageKey !== stage.stageKey) throw new Error();
      setActiveStageKey(stage.stageKey);
    } catch {
      notify({ title: 'Could not save your position', description: 'Select the stage again.', tone: 'error' });
    } finally {
      setBusyAction(null);
      focusWorkspace();
    }
  };

  const handleCompleteStage = async (stage: LearningStagePublic, activityResponse?: ActivityAnswer) => {
    if (busyAction) return;
    if (stage.isCompleted && !activityResponse) {
      const index = detail!.stages.indexOf(stage);
      const next = detail!.stages.findIndex((s,i) => i > index && !s.isLocked);
      if (next >= 0) await choose(next);
      return;
    }
    setBusyAction(`stage:${stage.stageKey}`);
    try {
      const attemptNumber = activityResponse ? (stage.latestResponse?.attemptNumber ?? 0) + 1 : undefined;
      const res = await authFetch(
        `/api/learning/modules/${moduleId}/stages/${encodeURIComponent(stage.stageKey)}/complete`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activityResponse, attemptNumber }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'STALE_RESPONSE') throw new Error('Another attempt was saved. Refresh progress before trying again.');
        throw new Error(res.status === 400 && activityResponse
          ? 'Check your answer and try again. Responses are limited to 20 kB.'
          : 'Could not confirm the save. Try again.');
      }
      const payload = data.detail as ModuleDetailPayload;
      const saved = payload.stages.find(s => s.stageKey === stage.stageKey);
      if (!saved || (activityResponse && !saved.latestResponse)) throw new Error('Try again.');
      setDetail(payload);
      setDrafts(previous => {
        const next = new Map(previous);
        next.delete(stage.stageKey);
        return next;
      });
      setActiveStageKey(payload.progress.lastStageKey ?? stage.stageKey);
      if (activityResponse) setNotice('Answer submitted. Open the activity to review your response.');
      focusWorkspace();
      onProgressChanged?.();
      if (saved.latestResponse && saved.latestResponse.scorePercent !== null &&
        saved.latestResponse.scorePercent < 100) return;
      showGrant(data.granted);
    } catch (err) {
      notify({
        title: 'Unable to save progress',
        description: err instanceof TypeError ? 'Check your connection and try again. Keep this tab open.'
          : err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveWorksheet = async (status: 'draft' | 'submitted') => {
    if (!worksheetText.trim()) {
      notify({
        title: 'Worksheet response required',
        description: 'Please enter your worksheet reflection before saving.',
        tone: 'error',
      });
      return;
    }

    setBusyAction(`worksheet:${status}`);
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}/worksheet`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousUpdatedAt: worksheetVersion,
          responseText: worksheetText.trim(),
          actionPlan: worksheetActionPlan.trim() || null,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'STALE_RESPONSE') throw new Error('Your worksheet changed. Copy your edits before refreshing progress.');
        throw new Error('Could not confirm the save. Try again.');
      }
      const payload = data.detail as ModuleDetailPayload;
      setDetail(payload);
      setWorksheetVersion(payload.worksheet?.updatedAt ?? null);
      setWorksheetText(payload.worksheet?.responseText ?? '');
      setWorksheetActionPlan(payload.worksheet?.actionPlan ?? '');
      setNotice('');
      onProgressChanged?.();

      showGrant(data.granted);
    } catch (err) {
      notify({
        title: 'Worksheet save failed',
        description: err instanceof TypeError ? 'Check your connection and try again. Keep this tab open.'
          : err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitEvaluation = async (questionsCount: number) => {
    if (Object.keys(evalAnswers).length < questionsCount) {
      notify({
        title: 'Answer all questions',
        description: 'Please select an answer for every evaluation question before submitting.',
        tone: 'error',
      });
      return;
    }

    setBusyAction('evaluation');
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}/evaluation/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: evalAnswers, previousAttemptId:editedQuiz === undefined ? detail?.latestEvaluationAttempt?.id ?? null : editedQuiz }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'STALE_RESPONSE') {
          setNotice('An attempt was already recorded. Refresh progress and review the score before starting another attempt.');
          return;
        }
        throw new Error('Check your selections and try again.');
      }
      const result = data.result as EvaluationAttemptResult;
      setLastEvalResult(result);

      setDetail(data.detail);
      setEditedQuiz(undefined);
      setNotice('');
      onProgressChanged?.();

      if (result.attempt.passed) {
        notify({
          title: data.granted.baseXp > 0 ? 'Module Completed!' : 'Evaluation passed!',
          description: data.granted.baseXp > 0
            ? `Score: ${result.attempt.scorePercent}%. +${data.granted.baseXp} Base XP.`
            : `Score: ${result.attempt.scorePercent}% (passing: ${result.passingScore}%).`,
          tone: 'success',
        });
      } else {
        notify({
          title: 'Keep trying',
          description: `Score: ${result.attempt.scorePercent}%. Minimum passing score is ${result.passingScore}%.`,
          tone: 'info',
        });
      }
    } catch (err) {
      notify({
        title: 'Evaluation submission failed',
        description: err instanceof TypeError ? 'Check your connection and try again. Keep this tab open.'
          : err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitFeedback = async () => {
    setBusyAction('feedback');
    try {
      const res = await authFetch(`/api/learning/modules/${moduleId}/feedback`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: feedbackRating,
          comment: feedbackComment.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit feedback.');
      }
      const payload = data.detail as ModuleDetailPayload;
      setDetail(payload);
      setEditedFeedback(false);
      setNotice('');
      if (data.granted.baseXp) showGrant(data.granted);
      if (payload.completion.completed && !detail?.completion.completed) onProgressChanged?.();
      notify({
        title: 'Thank you for your feedback',
        description: 'Your rating and comment have been saved.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Feedback failed',
        description: err instanceof TypeError ? 'Check your connection and try again. Keep this tab open.'
          : err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  if (loading && !detail) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>
        <Card>
          <LoadingState label="Loading stages and progress…" rows={6} />
        </Card>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>
        <EmptyState
          icon={AlertCircle}
          title="Could not open module"
          description="Try again or go back and choose another module."
          action={
            <Button variant="default" size="sm" onClick={() => void loadModule()}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try again</span>
            </Button>
          }
        />
      </div>
    );
  }

  if (overview) {
    return <ModuleOverview detail={detail} onBack={onBack} onEnter={() => {
      if (StudyRoom || detail.progress.enrolled) setOverview(false);
      else void handleEnroll();
    }} />;
  }

  if (StudyRoom) {
    return (
      <Suspense fallback={<LoadingState label="Loading study room…" />}>
        <StudyRoom initial={detail} onBack={onBack} />
      </Suspense>
    );
  }

  const { module: mod, stages, progress, completion } = detail;

  const nav = { detail, current: stages.findIndex(s => s.stageKey === activeStageKey), choose, busy: !!busyAction };

  return (
    <div className="@container space-y-6 [overflow-wrap:anywhere] [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:h-auto [&_button]:min-h-11">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <ContextualTutorDrawer title={mod.title} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadModule()}
            disabled={loading || !!busyAction}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Progress</span>
          </Button>
        </div>
      </div>

      {error && <div role="alert">{error} <Button onClick={() => void loadModule()}>Try again</Button></div>}
      {notice && <p role="status" className="text-sm font-semibold text-primary">{notice}</p>}
      {/* Module Overview Header */}
      <Card variant="cream" className="p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={tierVariant(mod.learningTier)}>
                {LEARNING_TIER_LABELS[mod.learningTier]} · {mod.baseXp} Base XP
              </Badge>
              <Badge variant="blue">{COMPETENCY_LEVEL_LABELS[mod.competencyLevel]}</Badge>
              <Badge variant="neutral">{NAVIGATION_MODE_LABELS[mod.navigationMode]}</Badge>
              {mod.categoryName && <Badge variant="cream">{mod.categoryName}</Badge>}
              <span className="font-mono text-xs text-muted-foreground">{mod.code}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {mod.title}
            </h2>

            {mod.summary && (
              <p className="text-sm text-muted-foreground leading-relaxed">{mod.summary}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              {mod.estimatedMinutes !== null && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-brand-blue" />
                  {mod.estimatedMinutes} min estimated
                </span>
              )}
              <span>{WORKSHEET_REQUIREMENT_LABELS[mod.worksheetRequirement]}</span>
              <span>
                {mod.requiresMandatoryEvaluation
                  ? `Required Evaluation (min. ${mod.evaluationPassingScore}%)`
                  : stages.some((s) => s.stageType === 'evaluation')
                    ? 'Optional Evaluation'
                    : 'No Evaluation'}
              </span>
              <span>Feedback {mod.feedbackIsMandatory ? 'required' : 'optional'}</span>
            </div>
          </div>

          <div className="shrink-0 w-full lg:w-64 space-y-3">
            <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Your Progress</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {progress.progressPercent}%
                </span>
              </div>
              <Progress
                value={progress.progressPercent}
                tone={completion.completed ? 'lime' : 'blue'}
                label="Module completion progress"
              />
              {!progress.enrolled ? (
                <Button
                  variant="default"
                  size="sm"
                  className="w-full"
                  onClick={() => void handleEnroll()}
                  disabled={busyAction === 'enroll'}
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>{busyAction === 'enroll' ? 'Starting...' : 'Start Learning'}</span>
                </Button>
              ) : completion.completed ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-success pt-1">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Completed</span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {completion.remainingRequirements.length} mandatory item(s) remaining
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Learning Objectives */}
        {mod.learningObjectives.length > 0 && (
          <div className="pt-4 border-t border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">
              Learning Objectives
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {mod.learningObjectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-foreground">
                  <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {completion.bonusXp > 0 && (
        <p className="text-sm font-semibold text-primary">{completion.bonusXp} Bonus XP recorded for this module</p>
      )}

      {/* Completion Banner */}
      {completion.completed && (
        <Card variant="lime" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-success text-white flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">
                Module completed
              </h3>
              <p className="text-xs text-success mt-0.5">
                Your completion is recorded.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="tabular-nums">
              {completion.awardedXp} Base XP
            </Badge>
            <Badge variant="blue" className="tabular-nums">
              <Flame className="h-3.5 w-3.5" />
              Streak: {completion.currentStreakWeeks} wk
            </Badge>
          </div>
        </Card>
      )}

      {progress.enrolled && <div className="grid grid-cols-1 items-start gap-5 @[46rem]:grid-cols-[minmax(0,1fr)_17rem]">
        <div id="module-workspace" tabIndex={-1} className="min-w-0 space-y-4 scroll-mt-28">
          <Drawer {...nav} />
          {!activeStage ? (
            <EmptyState
              icon={BookOpen}
              title="No stage selected"
              description="Choose an available stage from the stage list."
            />
          ) : (
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={activeStage.stageType === 'feedback' ? 'cream' : 'blue'}>
                      {stageTypeLabel(activeStage.stageType)}
                    </Badge>
                    {activeStage.isRequired ? (
                      <Badge variant="orange">Required</Badge>
                    ) : (
                      <Badge variant="neutral">Optional</Badge>
                    )}
                    {activeStage.estimatedMinutes !== null && (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {activeStage.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                  {activeStage.isCompleted && (
                    <Badge variant="lime">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed
                    </Badge>
                  )}
                </div>
                <CardTitle className="mt-2 text-xl text-foreground">{activeStage.title}</CardTitle>
              </CardHeader>

              <CardContent className="pt-6 space-y-6">
                {activeStage.isLocked ? (
                  <div className="rounded-xl border border-border bg-background p-5 flex items-start gap-3">
                    <Lock className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">Stage currently locked</p>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {activeStage.lockReason ||
                          'Complete the preceding required stage before opening this section.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <LessonBlocks stage={activeStage} />
                    {activeStage.material && (activeStage.material.download ?
                      <Button variant="outline" onClick={async ()=>{
                        try {
                          const res = await authFetch(`/api/learning/modules/${moduleId}/stages/${activeStage.stageKey}/material`,{
                            method:'POST',headers:{'Content-Type':'application/json'},
                            body:JSON.stringify({edition:activeStage.material?.edition,action:'download'}),
                          });
                          if (!res.ok) throw Error();
                          const file = await res.json();
                          const anchor = document.createElement('a');
                          anchor.href = URL.createObjectURL(new Blob([file.contentBody],{type:'text/plain'}));
                          anchor.download = file.filename;
                          anchor.click();
                          setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
                        } catch {
                          notify({title:'Download unavailable',description:'Reopen this lesson and try again.',tone:'error'});
                        }
                      }}>Download Sample text</Button> : <p className="text-sm">Preview only</p>)}

                    {/* Overview / Content Stages */}
                    {(activeStage.stageType === 'overview' || activeStage.stageType === 'content') && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground">
                          Mark this stage complete once you have finished reading.
                        </p>
                        <Button
                          variant={activeStage.isCompleted ? 'outline' : 'default'}
                          onClick={() => void handleCompleteStage(activeStage)}
                          disabled={!!busyAction || (activeStage.isCompleted && !stages.slice(nav.current + 1).some(s => !s.isLocked))}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>
                            {busyAction === `stage:${activeStage.stageKey}`
                              ? 'Saving...'
                              : activeStage.isCompleted
                                ? stages.slice(nav.current + 1).some(s => !s.isLocked) ? 'Saved · Review Next' : 'Saved'
                                : 'Mark Complete & Continue'}
                          </span>
                        </Button>
                      </div>
                    )}

                    {activeStage.stageType === 'activity' && (
                      <Activity stage={activeStage} busy={!!busyAction} draft={drafts.get(activeStage.stageKey)}
                        change={answer => setDrafts(previous => new Map(previous).set(activeStage.stageKey, answer))}
                        submit={answer => void handleCompleteStage(activeStage, answer)} />
                    )}

                    {/* Worksheet Stage */}
                    {activeStage.stageType === 'worksheet' && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border bg-background p-4">
                          <p className="text-xs font-semibold text-accent mb-1">
                            {mod.worksheetRequirement === 'required'
                              ? 'Required Worksheet Assignment'
                              : 'Optional Worksheet Practice'}
                          </p>
                          <p className="text-sm text-foreground leading-relaxed">
                            {mod.worksheetPrompt ||
                              'Document how you will apply the concepts from this module in your current role.'}
                          </p>
                        </div>

                        {worksheetDirty && worksheetVersion !== (detail.worksheet?.updatedAt ?? null) &&
                          <div role="alert">A different worksheet was saved. Copy your edits before replacing them.
                            <Button variant="outline" onClick={() => {
                              setWorksheetVersion(detail.worksheet?.updatedAt ?? null);
                              setWorksheetText(detail.worksheet?.responseText ?? '');
                              setWorksheetActionPlan(detail.worksheet?.actionPlan ?? '');
                            }}>Use saved worksheet</Button>
                          </div>}
                        {worksheetDirty && (
                          <p role="status" className="text-sm font-semibold text-brand-blue">Changes not saved</p>
                        )}
                        {!worksheetDirty && detail.worksheet?.status === 'draft' && (
                          <p role="status" className="text-sm font-semibold text-brand-blue">Draft saved · Not submitted</p>
                        )}
                        {!worksheetDirty && detail.worksheet?.status === 'submitted' && (
                          <div role="status" className="rounded-lg border border-border bg-success-soft/50 px-4 py-2.5 text-xs text-success flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                              Worksheet submitted. You can still update your
                              notes if needed.
                            </span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <label htmlFor="response" className="text-xs font-semibold text-foreground block">
                            Worksheet Response *
                          </label>
                          <textarea
                            id="response" disabled={!!busyAction}
                            value={worksheetText}
                            onChange={(e) => setWorksheetText(e.target.value)}
                            rows={5}
                            placeholder="Write your analysis, key insights, or workplace application..."
                            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="plan" className="text-xs font-semibold text-foreground block">
                            Action Plan (Optional)
                          </label>
                          <textarea
                            id="plan" disabled={!!busyAction}
                            value={worksheetActionPlan}
                            onChange={(e) => setWorksheetActionPlan(e.target.value)}
                            rows={3}
                            placeholder="Concrete next step you commit to trying within the next 2 weeks..."
                            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
                          <Button
                            variant="outline"
                            onClick={() => void handleSaveWorksheet('draft')}
                            disabled={!!busyAction || progress.worksheetSubmitted}
                          >
                            {busyAction === 'worksheet:draft' ? 'Saving...' : 'Save Draft'}
                          </Button>
                          <Button
                            variant="default"
                            onClick={() => void handleSaveWorksheet('submitted')}
                            disabled={busyAction !== null}
                          >
                            <Send className="h-4 w-4" />
                            <span>
                              {busyAction === 'worksheet:submitted'
                                ? 'Submitting...'
                                : detail.worksheet?.status === 'submitted'
                                  ? 'Update Submitted Worksheet'
                                  : 'Submit Worksheet'}
                            </span>
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Evaluation Stage (Server-Graded) */}
                    {activeStage.stageType === 'evaluation' && (
                      <div className="space-y-5">
                        <div className="rounded-xl border border-border bg-brand-blue-soft/60 p-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-brand-blue-ink">
                              {mod.requiresMandatoryEvaluation
                                ? 'Required Evaluation · Server-Graded'
                                : 'Optional Evaluation · Server-Graded'}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {mod.requiresMandatoryEvaluation
                                ? `Minimum passing score: ${mod.evaluationPassingScore}%. Passing is required before this module is marked Completed.`
                                : `Optional: You may skip this evaluation and still complete the module. If attempted, your score is saved (reference pass score: ${mod.evaluationPassingScore}%).`}
                            </p>
                          </div>
                          {detail.bestEvaluationScore !== null && (
                            <Badge variant={progress.evaluationPassed ? 'lime' : 'orange'}>
                              Best score: {detail.bestEvaluationScore}%{' '}
                              {progress.evaluationPassed ? 'Passed' : 'Not Passed'}
                            </Badge>
                          )}
                        </div>

                        {editedQuiz !== undefined && editedQuiz !== (detail.latestEvaluationAttempt?.id ?? null) &&
                          <div role="alert">A newer attempt is on record. Latest score {detail.latestEvaluationAttempt?.scorePercent}%.
                            <Button onClick={() => { setEditedQuiz(detail.latestEvaluationAttempt?.id ?? null); setNotice(''); }}>
                              Start another attempt with these selections
                            </Button>
                          </div>}
                        {lastEvalResult && (
                          <div
                            className={`rounded-xl border p-4 text-sm ${
                              lastEvalResult.attempt.passed
                                ? 'border-border bg-success-soft/50 text-foreground'
                                : 'border-border bg-background text-foreground'
                            }`}
                          >
                            <p className="font-semibold">
                              This attempt: {lastEvalResult.attempt.scorePercent}% (
                              {lastEvalResult.correctCount}/{lastEvalResult.totalQuestions} correct)
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {lastEvalResult.attempt.passed
                                ? 'You passed the evaluation requirement!'
                                : progress.evaluationPassed ? 'Your previous pass and best score still count.'
                                : `You need at least ${lastEvalResult.passingScore}% to pass. Review the material and try again.`}
                            </p>
                          </div>
                        )}

                        {(activeStage.activityConfig.questions ?? []).length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            No evaluation questions are configured for this module.
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {(activeStage.activityConfig.questions ?? []).map((q, qIdx) => (
                              <div
                                key={q.id}
                                className="rounded-xl border border-border bg-background p-4 space-y-3"
                              >
                                <p className="text-sm font-semibold text-foreground">
                                  {qIdx + 1}. {q.prompt}
                                </p>
                                <div className="space-y-2">
                                  {q.options.map((opt, optIdx) => {
                                    const selected = evalAnswers[q.id] === optIdx;
                                    return (
                                      <label
                                        key={optIdx}
                                        className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                                          selected
                                            ? 'border-brand-blue bg-brand-blue-soft/60 text-foreground font-medium'
                                            : 'border-border bg-card hover:bg-muted/30 text-foreground'
                                        }`}
                                      >
                                        <input
                                          type="radio"
                                          name={`eval-${q.id}`}
                                          checked={selected}
                                          disabled={!!busyAction}
                                          onChange={() => {
                                            if (editedQuiz === undefined) setEditedQuiz(detail.latestEvaluationAttempt?.id ?? null);
                                            setEvalAnswers((prev) => ({
                                              ...prev,
                                              [q.id]: optIdx,
                                            }));
                                          }}
                                          className="h-4 w-4 accent-brand-blue"
                                        />
                                        <span>{opt}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}

                            <div className="flex justify-end pt-2 border-t border-border">
                              <Button
                                variant="default"
                                onClick={() =>
                                  void handleSubmitEvaluation(
                                    (activeStage.activityConfig.questions ?? []).length,
                                  )
                                }
                                disabled={!!busyAction}
                              >
                                <ClipboardList className="h-4 w-4" />
                                <span>
                                  {busyAction === 'evaluation'
                                    ? 'Grading...'
                                    : progress.evaluationPassed
                                      ? 'Retake Evaluation'
                                      : 'Submit Answers'}
                                </span>
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* End-of-Module Feedback Stage */}
                    {activeStage.stageType === 'feedback' && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border bg-background/70 p-4">
                          <p className="text-xs font-semibold text-accent">
                            {mod.feedbackIsMandatory ? 'Required feedback' : 'Optional feedback'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Share how useful this module was to help Learning Academy improve future
                            content. {mod.feedbackIsMandatory && 'Submit a rating to complete this module.'}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-foreground block">
                            Rating (1–5)
                          </label>
                          <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-pressed={feedbackRating === star}
                                disabled={!!busyAction}
                                onClick={() => { setFeedbackRating(star); setEditedFeedback(true); }}
                                aria-label={`Rate ${star} out of 5`}
                                className={`h-10 w-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  star <= feedbackRating
                                    ? 'border-border bg-secondary text-primary'
                                    : 'border-border bg-card text-muted-foreground'
                                }`}
                              >
                                <Star
                                  className="h-5 w-5"
                                  fill={star <= feedbackRating ? 'currentColor' : 'none'}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-foreground block">
                            Comment (Optional)
                          </label>
                          <textarea
                            value={feedbackComment}
                            aria-label="Comment (Optional)" disabled={!!busyAction} maxLength={2000}
                            onChange={(e) => { setFeedbackComment(e.target.value); setEditedFeedback(true); }}
                            rows={3}
                            placeholder="What worked well? What could be improved?"
                            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <div className="flex justify-end pt-2 border-t border-border">
                          <Button
                            variant="secondary"
                            onClick={() => void handleSubmitFeedback()}
                            disabled={!!busyAction}
                          >
                            <MessageSquareHeart className="h-4 w-4" />
                            <span>
                              {busyAction === 'feedback'
                                ? 'Saving...'
                                : detail.feedback
                                  ? 'Update Feedback'
                                  : 'Send feedback'}
                            </span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Remaining Requirements Summary */}
          {!completion.completed && completion.remainingRequirements.length > 0 && (
            <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Mandatory Requirements Remaining ({completion.remainingRequirements.length})
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {completion.remainingRequirements.join(' · ')}
                </p>
              </div>
              {activeStage && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const next = stages.find((s) => !s.isLocked && !s.isCompleted && s.isRequired);
                    if (next) void choose(stages.indexOf(next));
                  }}
                >
                  <span>Jump to next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </Card>
          )}
        </div>
        <Sidebar {...nav} />
      </div>}

    </div>
  );
}
