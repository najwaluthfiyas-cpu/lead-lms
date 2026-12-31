import { ModuleOverview } from './ModuleOverview';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Flame,
  Lock,
  MessageSquareHeart,
  PlayCircle,
  RefreshCw,
  Send,
  Sparkles,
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
  type EvaluationAttemptResult,
  type LearningStagePublic,
  type LearningTier,
  type ModuleDetailPayload,
  type StageType,
} from '@/src/shared/types';

const StudyRoom = import.meta.env.MODE === 'demo' ? lazy(() => import('../room/StudyRoom')) : null;

function tierVariant(tier: LearningTier): 'lime' | 'blue' | 'orange' {
  if (tier === 'light') return 'lime';
  if (tier === 'standard') return 'blue';
  return 'orange';
}

function stageIcon(type: StageType) {
  switch (type) {
    case 'overview':
      return Target;
    case 'content':
      return BookOpen;
    case 'activity':
      return Sparkles;
    case 'worksheet':
      return FileText;
    case 'evaluation':
      return ClipboardList;
    case 'feedback':
      return MessageSquareHeart;
  }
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
      return 'Optional Feedback';
  }
}

export function ModulePlayerView({
  moduleId,
  onBack,
  showOverview = false,
  onProgressChanged,
}: {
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
  const [detail, setDetail] = useState<ModuleDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [activeStageKey, setActiveStageKey] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);

  // Interactive activity local state keyed by stageKey
  const [reflectionResponses, setReflectionResponses] = useState<Record<string, string>>({});
  const [checklistState, setChecklistState] = useState<Record<string, Record<number, boolean>>>({});

  // Worksheet form state
  const [worksheetText, setWorksheetText] = useState('');
  const [worksheetActionPlan, setWorksheetActionPlan] = useState('');

  // Evaluation form state
  const [evalAnswers, setEvalAnswers] = useState<Record<string, number>>({});
  const [lastEvalResult, setLastEvalResult] = useState<EvaluationAttemptResult | null>(null);

  // Optional feedback state
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const syncFormStateFromDetail = useCallback((payload: ModuleDetailPayload) => {
    setWorksheetText(payload.worksheet?.responseText ?? '');
    setWorksheetActionPlan(payload.worksheet?.actionPlan ?? '');
    if (payload.feedback) {
      setFeedbackRating(payload.feedback.rating);
      setFeedbackComment(payload.feedback.comment ?? '');
    }
    setActiveStageKey((prev) => {
      if (prev && payload.stages.some((s) => s.stageKey === prev)) {
        return prev;
      }
      const firstIncompleteUnlocked = payload.stages.find((s) => !s.isLocked && !s.isCompleted);
      return firstIncompleteUnlocked?.stageKey ?? payload.stages[0]?.stageKey ?? null;
    });
  }, []);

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
      setError(err instanceof Error ? err.message : 'Unable to load this learning module.');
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

  const handleEnroll = async () => {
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
      onProgressChanged?.();
      notify({
        title: 'Learning started',
        description: `You are now enrolled in "${payload.module.title}".`,
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Enrollment failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCompleteStage = async (stage: LearningStagePublic) => {
    setBusyAction(`stage:${stage.stageKey}`);
    try {
      let activityResponse: Record<string, unknown> | undefined;
      if (stage.stageType === 'activity') {
        if (stage.activityConfig.activityType === 'checklist') {
          const checks = checklistState[stage.stageKey] ?? {};
          activityResponse = { checkedIndices: Object.keys(checks).filter((k) => checks[Number(k)]) };
        } else {
          const text = (reflectionResponses[stage.stageKey] ?? '').trim();
          if (stage.activityConfig.prompt && text.length < 3) {
            notify({
              title: 'Response required',
              description: 'Please enter a brief response for this learning activity before continuing.',
              tone: 'error',
            });
            setBusyAction(null);
            return;
          }
          activityResponse = { response: text };
        }
      }

      const res = await authFetch(
        `/api/learning/modules/${moduleId}/stages/${encodeURIComponent(stage.stageKey)}/complete`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activityResponse }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save stage progress.');
      }
      const payload = data.detail as ModuleDetailPayload;
      const wasCompleted = detail?.completion.completed ?? false;
      setDetail(payload);
      onProgressChanged?.();

      if (payload.completion.completed && !wasCompleted) {
        notify({
          title: 'Module Completed!',
          description: `Congratulations! Earned ${payload.completion.awardedXp} Base XP.`,
          tone: 'success',
        });
      } else {
        notify({
          title: 'Stage saved',
          description: `"${stage.title}" marked complete.`,
          tone: 'success',
        });
      }

      const currentIdx = payload.stages.findIndex((s) => s.stageKey === stage.stageKey);
      const nextStage = payload.stages
        .slice(currentIdx + 1)
        .find((s) => !s.isLocked && !s.isCompleted);
      if (nextStage) {
        setActiveStageKey(nextStage.stageKey);
      }
    } catch (err) {
      notify({
        title: 'Unable to save progress',
        description: err instanceof Error ? err.message : 'Please try again.',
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
          responseText: worksheetText.trim(),
          actionPlan: worksheetActionPlan.trim() || null,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save worksheet.');
      }
      const payload = data.detail as ModuleDetailPayload;
      const wasCompleted = detail?.completion.completed ?? false;
      setDetail(payload);
      syncFormStateFromDetail(payload);
      onProgressChanged?.();

      if (status === 'submitted' && payload.completion.completed && !wasCompleted) {
        notify({
          title: 'Module Completed!',
          description: `Worksheet submitted and ${payload.completion.awardedXp} Base XP awarded.`,
          tone: 'success',
        });
      } else {
        notify({
          title: status === 'submitted' ? 'Worksheet submitted' : 'Draft saved',
          description:
            status === 'submitted'
              ? 'Your worksheet has been recorded in PostgreSQL.'
              : 'Your worksheet draft is safely saved.',
          tone: 'success',
        });
      }
    } catch (err) {
      notify({
        title: 'Worksheet save failed',
        description: err instanceof Error ? err.message : 'Please try again.',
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
        body: JSON.stringify({ answers: evalAnswers }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to grade evaluation.');
      }
      const result = data.result as EvaluationAttemptResult;
      setLastEvalResult(result);

      await loadModule();
      onProgressChanged?.();

      if (result.attempt.passed) {
        notify({
          title: result.completion.completed ? 'Module Completed!' : 'Evaluation passed!',
          description: result.completion.completed
            ? `Score: ${result.attempt.scorePercent}%. Awarded ${result.completion.awardedXp} Base XP.`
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
        description: err instanceof Error ? err.message : 'Please try again.',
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
        throw new Error(data.error || 'Failed to submit optional feedback.');
      }
      const payload = data.detail as ModuleDetailPayload;
      setDetail(payload);
      notify({
        title: 'Thank you for your feedback',
        description: 'Your optional rating and comment have been saved.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Feedback failed',
        description: err instanceof Error ? err.message : 'Please try again.',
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
          <span>Kembali</span>
        </Button>
        <Card>
          <LoadingState label="Memuat tahap dan kemajuan belajar…" rows={6} />
        </Card>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </Button>
        <EmptyState
          icon={AlertCircle}
          title="Modul belum bisa dibuka"
          description="Coba muat ulang atau kembali untuk memilih modul lain."
          action={
            <Button variant="default" size="sm" onClick={() => void loadModule()}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Coba lagi</span>
            </Button>
          }
        />
      </div>
    );
  }

  if (overview) {
    return <ModuleOverview detail={detail} onBack={onBack} onEnter={() => setOverview(false)} />;
  }

  if (StudyRoom) {
    return (
      <Suspense fallback={<LoadingState label="Memuat ruang belajar…" />}>
        <StudyRoom initial={detail} onBack={onBack} />
      </Suspense>
    );
  }

  const { module: mod, stages, progress, completion } = detail;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTutorOpen(true)}
            className="border-brand-blue/40 text-brand-blue-ink hover:bg-brand-blue-soft/30"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-blue" />
            <span>Ask Learning Tutor</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadModule()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Progress</span>
          </Button>
        </div>
      </div>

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
              <span>Feedback optional</span>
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
          <div className="pt-4 border-t border-[#f0dfc6]">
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

      {/* Completion Banner */}
      {completion.completed && (
        <Card variant="lime" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-success text-white flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">
                Module Completed & Verified in PostgreSQL
              </h3>
              <p className="text-xs text-success mt-0.5">
                All mandatory requirements are fulfilled. End-of-module feedback remains optional.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="tabular-nums">
              +{completion.awardedXp} Base XP
            </Badge>
            <Badge variant="blue" className="tabular-nums">
              <Flame className="h-3.5 w-3.5" />
              Streak: {completion.currentStreakWeeks} wk
            </Badge>
          </div>
        </Card>
      )}

      {/* Main Split Layout: Stage Sidebar + Active Stage Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stage List */}
        <Card className="lg:col-span-4 p-3 space-y-1.5">
          <div className="px-3 py-2 border-b border-border mb-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Learning Stages ({stages.length})
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Mode: {NAVIGATION_MODE_LABELS[mod.navigationMode]}
              {mod.navigationMode === 'guided_flexible' ? ' (recommended order)' : ''}
            </p>
          </div>

          {stages.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">
              No stages have been configured for this module yet.
            </p>
          ) : (
            stages.map((stage, idx) => {
              const Icon = stageIcon(stage.stageType);
              const isSelected = activeStage?.stageKey === stage.stageKey;
              return (
                <button
                  key={stage.stageKey}
                  type="button"
                  onClick={() => setActiveStageKey(stage.stageKey)}
                  className={`w-full text-left rounded-xl p-3 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-brand-blue-soft border border-[#bfdbfe]'
                      : 'hover:bg-muted/60 border border-transparent'
                  }`}
                >
                  <div
                    className={`mt-0.5 h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                      stage.isCompleted
                        ? 'bg-success-soft text-success'
                        : stage.isLocked
                          ? 'bg-muted text-muted-foreground'
                          : isSelected
                            ? 'bg-brand-blue text-white'
                            : 'bg-background border border-border text-foreground'
                    }`}
                  >
                    {stage.isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : stage.isLocked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {String(idx + 1).padStart(2, '0')} · {stageTypeLabel(stage.stageType)}
                      </span>
                      {!stage.isRequired && (
                        <Badge variant="neutral" className="text-[10px] py-0 px-1.5">
                          Optional
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-foreground leading-snug mt-0.5">
                      {stage.title}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </Card>

        {/* Active Stage Workspace */}
        <div id="module-workspace" tabIndex={-1} className="lg:col-span-8 space-y-4 scroll-mt-28">
          {!activeStage ? (
            <EmptyState
              icon={BookOpen}
              title="No stage selected"
              description="Select a stage from the left panel to begin learning."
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
                  <div className="rounded-xl border border-[#E3E8F1] bg-background p-5 flex items-start gap-3">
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
                    {/* Prose / Learning Material */}
                    {activeStage.contentBody && (
                      <div className="rounded-xl border border-border bg-background p-5 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                        {activeStage.contentBody}
                      </div>
                    )}

                    {/* Overview / Content Stages */}
                    {(activeStage.stageType === 'overview' || activeStage.stageType === 'content') && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground">
                          {progress.enrolled
                            ? 'Mark this stage complete once you have finished reading.'
                            : 'Completing this stage will automatically enroll you in the module.'}
                        </p>
                        <Button
                          variant={activeStage.isCompleted ? 'outline' : 'default'}
                          onClick={() => void handleCompleteStage(activeStage)}
                          disabled={busyAction === `stage:${activeStage.stageKey}`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>
                            {busyAction === `stage:${activeStage.stageKey}`
                              ? 'Saving...'
                              : activeStage.isCompleted
                                ? 'Saved · Review Next'
                                : 'Mark Complete & Continue'}
                          </span>
                        </Button>
                      </div>
                    )}

                    {/* Interactive Activity Stage */}
                    {activeStage.stageType === 'activity' && (
                      <div className="space-y-4">
                        {activeStage.activityConfig.prompt && (
                          <div className="rounded-xl border border-[#bfdbfe] bg-brand-blue-soft/60 p-4">
                            <p className="text-xs font-semibold text-brand-blue-ink mb-1">
                              Activity Prompt
                            </p>
                            <p className="text-sm text-foreground leading-relaxed">
                              {activeStage.activityConfig.prompt}
                            </p>
                          </div>
                        )}

                        {activeStage.activityConfig.activityType === 'checklist' &&
                        activeStage.activityConfig.checklistItems?.length ? (
                          <div className="space-y-2">
                            {activeStage.activityConfig.checklistItems.map((item, idx) => {
                              const checked = Boolean(checklistState[activeStage.stageKey]?.[idx]);
                              return (
                                <label
                                  key={idx}
                                  className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 cursor-pointer hover:bg-muted/30"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) =>
                                      setChecklistState((prev) => ({
                                        ...prev,
                                        [activeStage.stageKey]: {
                                          ...(prev[activeStage.stageKey] ?? {}),
                                          [idx]: e.target.checked,
                                        },
                                      }))
                                    }
                                    className="mt-0.5 h-4 w-4 accent-[#041562]"
                                  />
                                  <span className="text-sm text-foreground">{item}</span>
                                </label>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <label className="text-xs font-semibold text-foreground block">
                              Your Reflection / Scenario Response
                            </label>
                            <textarea
                              value={reflectionResponses[activeStage.stageKey] ?? ''}
                              onChange={(e) =>
                                setReflectionResponses((prev) => ({
                                  ...prev,
                                  [activeStage.stageKey]: e.target.value,
                                }))
                              }
                              rows={4}
                              placeholder="Write your key takeaway or how you will apply this in your work..."
                              className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                        )}

                        <div className="flex justify-end pt-2 border-t border-border">
                          <Button
                            variant="default"
                            onClick={() => void handleCompleteStage(activeStage)}
                            disabled={busyAction === `stage:${activeStage.stageKey}`}
                          >
                            <Send className="h-4 w-4" />
                            <span>
                              {busyAction === `stage:${activeStage.stageKey}`
                                ? 'Saving...'
                                : activeStage.isCompleted
                                  ? 'Activity Completed'
                                  : 'Complete Activity'}
                            </span>
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Worksheet Stage */}
                    {activeStage.stageType === 'worksheet' && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-[#E3E8F1] bg-background p-4">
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

                        {detail.worksheet?.status === 'submitted' && (
                          <div className="rounded-lg border border-[#c6e6a7] bg-success-soft/50 px-4 py-2.5 text-xs text-success flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                              Worksheet submitted and saved in PostgreSQL. You can still update your
                              notes if needed.
                            </span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-foreground block">
                            Worksheet Response *
                          </label>
                          <textarea
                            value={worksheetText}
                            onChange={(e) => setWorksheetText(e.target.value)}
                            rows={5}
                            placeholder="Write your analysis, key insights, or workplace application..."
                            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-foreground block">
                            Action Plan (Optional)
                          </label>
                          <textarea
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
                            disabled={busyAction !== null}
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
                        <div className="rounded-xl border border-[#bfdbfe] bg-brand-blue-soft/60 p-4 flex flex-wrap items-center justify-between gap-2">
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
                          {detail.latestEvaluationAttempt && (
                            <Badge variant={detail.latestEvaluationAttempt.passed ? 'lime' : 'orange'}>
                              Latest: {detail.latestEvaluationAttempt.scorePercent}%{' '}
                              {detail.latestEvaluationAttempt.passed ? 'Passed' : 'Not Passed'}
                            </Badge>
                          )}
                        </div>

                        {lastEvalResult && (
                          <div
                            className={`rounded-xl border p-4 text-sm ${
                              lastEvalResult.attempt.passed
                                ? 'border-[#c6e6a7] bg-success-soft/50 text-foreground'
                                : 'border-[#E3E8F1] bg-background text-foreground'
                            }`}
                          >
                            <p className="font-semibold">
                              Score: {lastEvalResult.attempt.scorePercent}% (
                              {lastEvalResult.correctCount}/{lastEvalResult.totalQuestions} correct)
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {lastEvalResult.attempt.passed
                                ? 'You passed the evaluation requirement!'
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
                                          onChange={() =>
                                            setEvalAnswers((prev) => ({
                                              ...prev,
                                              [q.id]: optIdx,
                                            }))
                                          }
                                          className="h-4 w-4 accent-[#11468F]"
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
                                disabled={busyAction === 'evaluation'}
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

                    {/* Optional End-of-Module Feedback Stage */}
                    {activeStage.stageType === 'feedback' && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border bg-background/70 p-4">
                          <p className="text-xs font-semibold text-accent">
                            Optional Feedback — Never Blocks Completion
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Share how useful this module was to help Learning Academy improve future
                            content. Submitting feedback is completely optional.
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
                                onClick={() => setFeedbackRating(star)}
                                aria-label={`Rate ${star} out of 5`}
                                className={`h-10 w-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  star <= feedbackRating
                                    ? 'border-[#E3E8F1] bg-secondary text-primary'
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
                            onChange={(e) => setFeedbackComment(e.target.value)}
                            rows={3}
                            placeholder="What worked well? What could be improved?"
                            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <div className="flex justify-end pt-2 border-t border-border">
                          <Button
                            variant="secondary"
                            onClick={() => void handleSubmitFeedback()}
                            disabled={busyAction === 'feedback'}
                          >
                            <MessageSquareHeart className="h-4 w-4" />
                            <span>
                              {busyAction === 'feedback'
                                ? 'Saving...'
                                : detail.feedback
                                  ? 'Update Feedback'
                                  : 'Send Optional Feedback'}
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
                    if (next) setActiveStageKey(next.stageKey);
                  }}
                >
                  <span>Jump to next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>

      <ContextualTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        contextType="module"
        moduleId={mod.id}
        stageKey={
          activeStage && activeStage.stageType !== 'feedback' ? activeStage.stageKey : null
        }
        contextTitle={mod.title}
        contextSubtitle={
          activeStage && activeStage.stageType !== 'feedback' ? activeStage.title : null
        }
      />
    </div>
  );
}
