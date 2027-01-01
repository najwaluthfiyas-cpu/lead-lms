import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  Archive,
  BookMarked,
  CheckCircle2,
  Edit3,
  Globe,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Input } from '@/src/components/ui/input';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  COMPETENCY_LEVEL_LABELS,
  LEARNING_TIER_LABELS,
  NAVIGATION_MODE_LABELS,
  normalizeTopicKeywords,
  WORKSHEET_REQUIREMENT_LABELS,
  type AdminAuthoringTopicSuggestion,
  type AdminModuleDetailPayload,
  type AdminModuleRow,
  type AdminModuleUpsertInput,
  type CompetencyLevel,
  type EvaluationQuestionAdmin,
  type LearningStageAdmin,
  type LearningTier,
  type ModuleCategorySummary,
  type ModuleStatus,
  type NavigationMode,
  type StageType,
  type WorksheetRequirement,
} from '@/src/shared/types';

const ReviewDraft = import.meta.env.MODE === 'demo'
  ? lazy(() => import('../admin/ModuleReview').then(m => ({ default: m.ModuleReview }))) : null;

const SampleEditor = import.meta.env.MODE === 'demo' ? lazy(() => import('../admin/ModuleEditor')) : null;

function defaultNewStages(): LearningStageAdmin[] {
  return [
    {
      stageKey: 'overview',
      sortOrder: 0,
      title: 'Module Overview & Context',
      stageType: 'overview',
      isRequired: true,
      contentBody: 'Introduce the business context and why this competency matters.',
      estimatedMinutes: 5,
      activityConfig: {},
    },
    {
      stageKey: 'core-lesson',
      sortOrder: 1,
      title: 'Core Learning Material',
      stageType: 'content',
      isRequired: true,
      contentBody: 'Add structured concepts, frameworks, and practical examples here.',
      estimatedMinutes: 15,
      activityConfig: {},
    },
    {
      stageKey: 'optional-feedback',
      sortOrder: 2,
      title: 'End-of-Module Feedback (Optional)',
      stageType: 'feedback',
      isRequired: false,
      contentBody: 'Share optional feedback to help improve this module.',
      estimatedMinutes: 2,
      activityConfig: {},
    },
  ];
}

function emptyDraft(defaultCategoryId: number | null): AdminModuleUpsertInput {
  return {
    code: '',
    title: '',
    summary: '',
    categoryId: defaultCategoryId,
    learningTier: 'light',
    competencyLevel: 'L1',
    navigationMode: 'sequential',
    worksheetRequirement: 'none',
    feedbackIsMandatory: false,
    worksheetPrompt: '',
    learningObjectives: [''],
    topics: [],
    requiresMandatoryEvaluation: false,
    evaluationPassingScore: 70,
    estimatedMinutes: 30,
    imageUrl: '',
    stages: defaultNewStages(),
  };
}

function statusBadgeVariant(status: ModuleStatus): 'lime' | 'blue' | 'neutral' {
  if (status === 'published') return 'lime';
  if (status === 'draft') return 'blue';
  return 'neutral';
}

export function ModuleManagementView() {
  const { notify } = useToast();
  const [modules, setModules] = useState<AdminModuleRow[]>([]);
  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [topicSuggestions, setTopicSuggestions] = useState<AdminAuthoringTopicSuggestion[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingModuleId, setEditingModuleId] = useState<number | 'new' | null>(null);
  const [editingStatus, setEditingStatus] = useState<ModuleStatus>('draft');
  const [form, setForm] = useState<AdminModuleUpsertInput>(() => emptyDraft(null));
  const [saving, setSaving] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [modRes, catRes, topicRes] = await Promise.all([
        authFetch('/api/admin/modules'),
        authFetch('/api/learning/categories'),
        isDemo ? null : authFetch('/api/admin/learning/topics'),
      ]);
      const modData = await modRes.json();
      if (!modRes.ok) {
        throw new Error(modData.error || 'Failed to load learning modules.');
      }
      setModules((modData.modules ?? []) as AdminModuleRow[]);
      if (isDemo && !catRes.ok) throw new Error('Could not load categories. Refresh to try again.');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories((catData.categories ?? []) as ModuleCategorySummary[]);
      }
      if (topicRes?.ok) {
        const topicData = await topicRes.json();
        setTopicSuggestions((topicData.suggestions ?? []) as AdminAuthoringTopicSuggestion[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load module management data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const startCreate = () => {
    setEditingModuleId('new');
    setEditingStatus('draft');
    setKeywordInput('');
    const draft = emptyDraft(categories[0]?.id ?? null);
    if (isDemo) draft.stages = [{ ...draft.stages[1], sortOrder: 0, contentBody: '' }];
    setForm(draft);
  };

  const startEdit = async (moduleId: number) => {
    try {
      const res = await authFetch(`/api/admin/modules/${moduleId}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load module detail.');
      }
      const detail = data.module as AdminModuleDetailPayload;
      setEditingModuleId(detail.id);
      setEditingStatus(detail.status);
      setKeywordInput('');
      setForm({
        code: detail.code,
        title: detail.title,
        summary: detail.summary ?? '',
        categoryId: detail.categoryId,
        learningTier: detail.learningTier,
        competencyLevel: detail.competencyLevel,
        navigationMode: detail.navigationMode,
        worksheetRequirement: detail.worksheetRequirement,
        feedbackIsMandatory: detail.feedbackIsMandatory,
        worksheetPrompt: detail.worksheetPrompt ?? '',
        learningObjectives: detail.learningObjectives.length > 0 ? detail.learningObjectives : [''],
        topics: Array.isArray(detail.topics) ? detail.topics : [],
        requiresMandatoryEvaluation: detail.requiresMandatoryEvaluation,
        evaluationPassingScore: detail.evaluationPassingScore,
        estimatedMinutes: detail.estimatedMinutes ?? 30,
        imageUrl: detail.imageUrl ?? '',
        stages: detail.stages.map((s, idx) => ({ ...s, sortOrder: idx })),
      });
    } catch (err) {
      notify({
        title: 'Unable to open module',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  };

  const handleSave = async () => {
    const cleanedObjectives = form.learningObjectives.map((o) => o.trim()).filter(Boolean);
    const cleanedStages = form.stages.map((s, idx) => ({
      ...s,
      sortOrder: idx,
      isRequired:
        s.stageType === 'feedback'
          ? isDemo && s.isRequired
          : s.stageType === 'evaluation'
            ? form.requiresMandatoryEvaluation
            : s.isRequired,
    }));

    const payload: AdminModuleUpsertInput = {
      ...form,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      summary: form.summary?.trim() || null,
      worksheetPrompt: form.worksheetPrompt?.trim() || null,
      imageUrl: form.imageUrl?.trim() || null,
      learningObjectives: cleanedObjectives,
      topics: normalizeTopicKeywords(form.topics ?? []),
      stages: cleanedStages,
    };

    if (!payload.code || !payload.title) {
      notify({
        title: 'Required fields missing',
        description: 'Please provide both a module code and title.',
        tone: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      const isNew = editingModuleId === 'new';
      const res = await authFetch(
        isNew ? '/api/admin/modules' : `/api/admin/modules/${editingModuleId}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save module.');
      }
      notify({
        title: isNew ? 'Module created' : 'Module updated',
        description: isDemo ? 'Sample draft saved. Select Review draft before publishing.' : `"${payload.title}" saved in PostgreSQL.`,
        tone: 'success',
      });
      setEditingModuleId(null);
      await loadData();
    } catch (err) {
      if (isDemo) return err instanceof Error ? err.message : 'Could not save. Try again.';
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Please review your inputs and try again.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (moduleId: number, status: ModuleStatus) => {
    setStatusBusyId(moduleId);
    try {
      const res = await authFetch(`/api/admin/modules/${moduleId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isDemo ? { status, reviewed: true } : { status }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update module status.');
      }
      notify({
        title: 'Status updated',
        description: `Module is now ${status}.`,
        tone: 'success',
      });
      await loadData();
    } catch (err) {
      notify({
        title: 'Status update blocked',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setStatusBusyId(null);
    }
  };

  const addStage = (stageType: StageType) => {
    const idx = form.stages.length;
    let suffix = idx + 1;
    while (form.stages.some(s => s.stageKey === stageType + '-' + suffix)) suffix++;
    const keyBase = stageType + '-' + suffix;
    const defaultTitle: Record<StageType, string> = {
      overview: 'Overview',
      content: 'Learning Content',
      activity: 'Interactive Activity',
      worksheet: 'Module Worksheet',
      evaluation: 'Module Evaluation',
      feedback: isDemo ? 'Module feedback' : 'End-of-Module Feedback (Optional)',
    };
    const nextStage: LearningStageAdmin = {
      stageKey: keyBase,
      sortOrder: idx,
      title: defaultTitle[stageType],
      stageType,
      isRequired:
        stageType === 'feedback'
          ? false
          : stageType === 'evaluation'
            ? form.requiresMandatoryEvaluation
            : stageType !== 'worksheet' || form.worksheetRequirement === 'required',
      contentBody: '',
      estimatedMinutes: stageType === 'feedback' ? 2 : 10,
      activityConfig:
        stageType === 'activity'
          ? { activityType: 'reflection', prompt: 'Describe how you will apply this concept in your role.' }
          : stageType === 'evaluation'
            ? {
                activityType: 'quiz',
                questions: [
                  {
                    id: `q-${Date.now()}`,
                    prompt: isDemo ? '' : 'Enter your evaluation question here.',
                    options: isDemo ? ['', '', ''] : ['Option A', 'Option B', 'Option C'],
                    correctIndex: 0,
                  },
                ],
              }
            : {},
    };
    setForm((prev) => ({ ...prev, stages: [...prev.stages, nextStage] }));
  };

  const updateStage = (idx: number, patch: Partial<LearningStageAdmin>) => {
    setForm((prev) => ({
      ...prev,
      stages: prev.stages.map((s, i) => {
        if (i !== idx) return s;
        const next = { ...s, ...patch };
        if (!isDemo && next.stageType === 'feedback') next.isRequired = false;
        if (next.stageType === 'evaluation') next.isRequired = prev.requiresMandatoryEvaluation;
        return next;
      }),
    }));
  };

  const removeStage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      stages: prev.stages.filter((_, i) => i !== idx).map((s, i) => ({ ...s, sortOrder: i })),
    }));
  };

  const addQuestion = (stageIdx: number) => {
    setForm((prev) => ({
      ...prev,
      stages: prev.stages.map((s, i) => {
        if (i !== stageIdx) return s;
        const existing = s.activityConfig.questions ?? [];
        const newQ: EvaluationQuestionAdmin = {
          id: `q-${Date.now()}-${existing.length + 1}`,
          prompt: '',
          options: isDemo ? ['', '', ''] : ['Option A', 'Option B', 'Option C'],
          correctIndex: 0,
        };
        return {
          ...s,
          activityConfig: { ...s.activityConfig, activityType: 'quiz', questions: [...existing, newQ] },
        };
      }),
    }));
  };

  const updateQuestion = (
    stageIdx: number,
    qIdx: number,
    patch: Partial<EvaluationQuestionAdmin>,
  ) => {
    setForm((prev) => ({
      ...prev,
      stages: prev.stages.map((s, i) => {
        if (i !== stageIdx) return s;
        const questions = (s.activityConfig.questions ?? []).map((q, j) =>
          j === qIdx ? { ...q, ...patch } : q,
        );
        return { ...s, activityConfig: { ...s.activityConfig, questions } };
      }),
    }));
  };

  useEffect(() => {
    if (isDemo) window.scrollTo(0, 0);
  }, [editingModuleId]);

  if (SampleEditor && editingModuleId !== null) {
    return <Suspense fallback={<LoadingState label="Loading editor…" />}>
      <SampleEditor {...{ form, setForm, categories, updateStage, addStage, removeStage, addQuestion, updateQuestion,
        save: handleSave, cancel: () => setEditingModuleId(null), saving }} />
    </Suspense>;
  }

  if (editingModuleId !== null) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
              Module Authoring
            </p>
            <h2 className="font-display text-2xl font-bold text-foreground">
              {editingModuleId === 'new' ? 'Create Learning Module' : 'Edit Learning Module'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusBadgeVariant(editingStatus)} className="capitalize">
              {editingStatus}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setEditingModuleId(null)}>
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </Button>
            <Button variant="default" size="sm" onClick={() => void handleSave()} disabled={saving}>
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Module'}</span>
            </Button>
          </div>
        </div>

        {/* Core Metadata */}
        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-base">Module Details & Governance Rules</CardTitle>
            <CardDescription>
              Base XP is automatically derived from the active 3.3.9 rule for the selected learning
              tier. End-of-module feedback is always optional.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">Module Code *</label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                  placeholder="e.g. SS-COMM-101"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-foreground block">Module Title *</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Effective Workplace Communication"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">Summary</label>
              <textarea
                value={form.summary ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                rows={2}
                placeholder="Brief overview displayed in the Explore Learning catalog..."
                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">Category</label>
                <select
                  value={form.categoryId ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      categoryId: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs text-foreground"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">Competency Level</label>
                <select
                  value={form.competencyLevel}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, competencyLevel: e.target.value as CompetencyLevel }))
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs text-foreground"
                >
                  {(['L1', 'L2', 'L3', 'L4'] as CompetencyLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {COMPETENCY_LEVEL_LABELS[lvl]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">Learning Complexity</label>
                <select
                  value={form.learningTier}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, learningTier: e.target.value as LearningTier }))
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs text-foreground"
                >
                  <option value="light">Light (50 Base XP)</option>
                  <option value="standard">Standard (100 Base XP)</option>
                  <option value="extended">Extended (150 Base XP)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">Navigation Mode</label>
                <select
                  value={form.navigationMode}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, navigationMode: e.target.value as NavigationMode }))
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs text-foreground"
                >
                  {(['sequential', 'guided_flexible', 'hybrid'] as NavigationMode[]).map((mode) => (
                    <option key={mode} value={mode}>
                      {NAVIGATION_MODE_LABELS[mode]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">
                  Worksheet Requirement
                </label>
                <select
                  value={form.worksheetRequirement}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      worksheetRequirement: e.target.value as WorksheetRequirement,
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs text-foreground"
                >
                  {(['none', 'optional', 'required'] as WorksheetRequirement[]).map((req) => (
                    <option key={req} value={req}>
                      {WORKSHEET_REQUIREMENT_LABELS[req]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">
                  Estimated Minutes
                </label>
                <Input
                  type="number"
                  min={1}
                  max={2400}
                  value={form.estimatedMinutes ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      estimatedMinutes: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">
                  Evaluation Passing Score (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={form.evaluationPassingScore}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      evaluationPassingScore: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>

            {form.worksheetRequirement !== 'none' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground block">
                  Worksheet Prompt / Assignment Instructions
                </label>
                <textarea
                  value={form.worksheetPrompt ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, worksheetPrompt: e.target.value }))}
                  rows={2}
                  placeholder="Describe what learners should reflect on or submit in the worksheet..."
                  className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-border bg-background p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="evaluation-requirement-select"
                    className="text-xs font-semibold text-foreground block"
                  >
                    Evaluation Requirement
                  </label>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    {form.requiresMandatoryEvaluation
                      ? 'Required: Employees must pass the evaluation before the module can be marked Completed. Minimum 1 evaluation question is required to publish.'
                      : 'Optional: Employees may skip the evaluation and still complete the module. If attempted, their score is still graded and saved.'}{' '}
                    End-of-Module Feedback remains separate and always optional.
                  </p>
                </div>
                <select
                  id="evaluation-requirement-select"
                  value={form.requiresMandatoryEvaluation ? 'required' : 'optional'}
                  onChange={(e) => {
                    const isRequired = e.target.value === 'required';
                    setForm((p) => ({
                      ...p,
                      requiresMandatoryEvaluation: isRequired,
                      stages: p.stages.map((s) =>
                        s.stageType === 'evaluation' ? { ...s, isRequired } : s,
                      ),
                    }));
                  }}
                  className="h-9 sm:w-44 shrink-0 rounded-lg border border-input bg-card px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="optional">Optional</option>
                  <option value="required">Required</option>
                </select>
              </div>
            </div>

            {/* Keywords / Topics (powers dynamic Employee Learning Interests when published) */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label htmlFor="module-keywords-input" className="text-xs font-semibold text-foreground">
                    Keywords / Topics
                  </label>
                  <p className="text-[11px] text-muted-foreground">
                    Select suggested keywords or add custom ones. Once published, these topics appear
                    in Employee Learning Interests and power Home &amp; AI recommendations.
                  </p>
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {(form.topics ?? []).length}/20
                </span>
              </div>

              {(form.topics ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(form.topics ?? []).map((topic) => (
                    <span
                      key={topic.toLowerCase()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-blue bg-brand-blue-soft px-2.5 py-1 text-xs font-medium text-brand-blue-ink"
                    >
                      <span>{topic}</span>
                      <button
                        type="button"
                        aria-label={`Remove keyword ${topic}`}
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            topics: (p.topics ?? []).filter(
                              (t) => t.toLowerCase() !== topic.toLowerCase(),
                            ),
                          }))
                        }
                        className="hover:text-destructive cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Input
                  id="module-keywords-input"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const clean = keywordInput.trim();
                      if (!clean) return;
                      setForm((p) => ({
                        ...p,
                        topics: normalizeTopicKeywords([...(p.topics ?? []), clean]),
                      }));
                      setKeywordInput('');
                    }
                  }}
                  placeholder="Type a custom keyword and press Enter..."
                  maxLength={80}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const clean = keywordInput.trim();
                    if (!clean) return;
                    setForm((p) => ({
                      ...p,
                      topics: normalizeTopicKeywords([...(p.topics ?? []), clean]),
                    }));
                    setKeywordInput('');
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </div>

              {(() => {
                const selectedCat = categories.find((c) => c.id === form.categoryId);
                const selectedKeys = new Set((form.topics ?? []).map((t) => t.toLowerCase()));
                const matchingSuggestions = topicSuggestions.filter(
                  (s) =>
                    !selectedKeys.has(s.topic) &&
                    (!selectedCat ||
                      !s.categorySlug ||
                      s.categorySlug === selectedCat.slug ||
                      s.categoryId === selectedCat.id),
                );
                if (matchingSuggestions.length === 0) return null;
                return (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Suggested keywords{selectedCat ? ` for ${selectedCat.name}` : ''}:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {matchingSuggestions.map((s) => (
                        <button
                          key={s.topic}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              topics: normalizeTopicKeywords([...(p.topics ?? []), s.label]),
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-brand-blue hover:bg-brand-blue-soft/60 hover:text-brand-blue-ink transition-colors cursor-pointer"
                        >
                          <Plus className="h-2.5 w-2.5" />
                          <span>{s.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Learning Objectives */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">Learning Objectives</label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setForm((p) => ({ ...p, learningObjectives: [...p.learningObjectives, ''] }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Objective</span>
                </Button>
              </div>
              {form.learningObjectives.map((obj, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={obj}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        learningObjectives: p.learningObjectives.map((o, i) =>
                          i === idx ? e.target.value : o,
                        ),
                      }))
                    }
                    placeholder={`Learning objective #${idx + 1}`}
                  />
                  {form.learningObjectives.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Remove objective"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          learningObjectives: p.learningObjectives.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stages Editor */}
        <Card>
          <CardHeader className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Learning Stages ({form.stages.length})</CardTitle>
              <CardDescription>
                Order stages cleanly. Feedback stages are strictly optional and cannot be set as
                required.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['content', 'activity', 'worksheet', 'evaluation', 'feedback'] as StageType[]).map(
                (t) => (
                  <Button key={t} variant="outline" size="sm" onClick={() => addStage(t)}>
                    <Plus className="h-3 w-3" />
                    <span className="capitalize">{t}</span>
                  </Button>
                ),
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {form.stages.map((stage, idx) => (
              <div
                key={`${stage.stageKey}-${idx}`}
                className="rounded-xl border border-border bg-background p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="blue" className="capitalize">
                      {idx + 1}. {stage.stageType}
                    </Badge>
                    {stage.stageType === 'feedback' && <Badge variant="cream">Always Optional</Badge>}
                    {stage.stageType === 'evaluation' && (
                      <Badge variant={form.requiresMandatoryEvaluation ? 'orange' : 'neutral'}>
                        {form.requiresMandatoryEvaluation ? 'Required' : 'Optional'}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeStage(idx)}
                    aria-label="Remove stage"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    value={stage.stageKey}
                    onChange={(e) => updateStage(idx, { stageKey: e.target.value })}
                    placeholder="stage-key"
                  />
                  <Input
                    value={stage.title}
                    onChange={(e) => updateStage(idx, { title: e.target.value })}
                    placeholder="Stage title"
                    className="sm:col-span-2"
                  />
                </div>

                <textarea
                  value={stage.contentBody}
                  onChange={(e) => updateStage(idx, { contentBody: e.target.value })}
                  rows={3}
                  placeholder="Content body or instructions for this stage..."
                  className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground"
                />

                {stage.stageType === 'activity' && (
                  <div className="space-y-2 rounded-lg border border-[#bfdbfe] bg-brand-blue-soft/40 p-3">
                    <label className="text-xs font-semibold text-brand-blue-ink block">
                      Activity Prompt
                    </label>
                    <Input
                      value={stage.activityConfig.prompt ?? ''}
                      onChange={(e) =>
                        updateStage(idx, {
                          activityConfig: {
                            ...stage.activityConfig,
                            activityType: stage.activityConfig.activityType ?? 'reflection',
                            prompt: e.target.value,
                          },
                        })
                      }
                      placeholder="Prompt for reflection or scenario response..."
                    />
                  </div>
                )}

                {stage.stageType === 'evaluation' && (
                  <div className="space-y-3 rounded-lg border border-[#E3E8F1] bg-background/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-accent">
                        Evaluation Questions (Graded Server-Side)
                      </span>
                      <Button variant="outline" size="sm" onClick={() => addQuestion(idx)}>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Question</span>
                      </Button>
                    </div>
                    {(stage.activityConfig.questions ?? []).map((q, qIdx) => (
                      <div key={q.id} className="rounded-lg border border-border bg-card p-3 space-y-2">
                        <Input
                          value={q.prompt}
                          onChange={(e) => updateQuestion(idx, qIdx, { prompt: e.target.value })}
                          placeholder={`Question #${qIdx + 1}`}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${idx}-${qIdx}`}
                                checked={q.correctIndex === optIdx}
                                onChange={() => updateQuestion(idx, qIdx, { correctIndex: optIdx })}
                                title="Mark as correct answer"
                                className="accent-accent"
                              />
                              <Input
                                value={opt}
                                onChange={(e) =>
                                  updateQuestion(idx, qIdx, {
                                    options: q.options.map((existingOpt, k) =>
                                      k === optIdx ? e.target.value : existingOpt,
                                    ),
                                  })
                                }
                                placeholder={`Option ${optIdx + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
            {isDemo ? 'Learning Academy · Sample data' : 'Learning Academy & Admin'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Module Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isDemo ? 'Publish a sample here without changing the employee catalog. Reloading clears changes.'
              : 'Create and publish modules to the Employee Explore Learning catalog.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Button variant="default" size="sm" onClick={startCreate} disabled={loading || !!error}>
            <Plus className="h-4 w-4" />
            <span>Create Module</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {loading ? (
        <Card>
          <LoadingState label="Loading modules…" rows={4} />
        </Card>
      ) : error ? null : modules.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="No learning modules created yet"
          description={isDemo ? 'Create a sample module to try the editor.' : 'Create your first Soft Skills or Supporting Technical Skills module, add learning stages, and publish it for employees.'}
          action={
            <Button variant="default" size="sm" onClick={startCreate} disabled={loading || !!error}>
              <Plus className="h-4 w-4" />
              <span>Create First Module</span>
            </Button>
          }
        />
      ) : isDemo ? (
        <div className="space-y-3">
          {modules.map(mod => <Card key={mod.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0 space-y-2 [overflow-wrap:anywhere]">
              <Badge variant={statusBadgeVariant(mod.status)}>{mod.status === 'published' ? 'Published' : 'Draft'}</Badge>
              <h3 className="font-display text-lg font-bold text-primary">{mod.title}</h3>
              <p className="text-sm text-muted-foreground">{mod.code} · {mod.categoryName} · {mod.stageCount} stages</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void startEdit(mod.id)}>Edit</Button>
              {mod.status === 'draft' && ReviewDraft && <Suspense fallback={<p role="status">Loading review…</p>}>
                <ReviewDraft form={mod as AdminModuleRow & AdminModuleUpsertInput} busy={statusBusyId !== null}
                  publish={() => handleStatusChange(mod.id, 'published')} />
              </Suspense>}
            </div>
          </Card>)}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground">
                  <th className="py-3 px-5 font-semibold">Module</th>
                  <th className="py-3 px-4 font-semibold">Category & Level</th>
                  <th className="py-3 px-4 font-semibold">Tier / Mode</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Learners</th>
                  <th className="py-3 px-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {modules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-muted/25">
                    <td className="py-4 px-5">
                      <p className="font-semibold text-foreground">{mod.title}</p>
                      <p className="text-xs font-mono text-muted-foreground">
                        {mod.code} · {mod.stageCount} stages
                      </p>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-medium text-foreground">
                        {mod.categoryName ?? 'Uncategorized'}
                      </p>
                      <p className="text-muted-foreground">{mod.competencyLevel}</p>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-medium text-foreground">
                        {LEARNING_TIER_LABELS[mod.learningTier]}
                      </p>
                      <p className="text-muted-foreground">
                        {NAVIGATION_MODE_LABELS[mod.navigationMode]} · Eval:{' '}
                        {mod.requiresMandatoryEvaluation ? 'Required' : 'Optional'}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={statusBadgeVariant(mod.status)} className="capitalize">
                        {mod.status === 'published' && <CheckCircle2 className="h-3 w-3" />}
                        {mod.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs tabular-nums">
                      {mod.enrollmentCount} enrolled / {mod.completionCount} done
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void startEdit(mod.id)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Button>
                        {mod.status !== 'published' ? (
                          <Button
                            variant="default"
                            size="sm"
                            disabled={statusBusyId === mod.id}
                            onClick={() => void handleStatusChange(mod.id, 'published')}
                          >
                            <Globe className="h-3.5 w-3.5" />
                            <span>Publish</span>
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={statusBusyId === mod.id}
                            onClick={() => void handleStatusChange(mod.id, 'archived')}
                          >
                            <Archive className="h-3.5 w-3.5" />
                            <span>Archive</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
