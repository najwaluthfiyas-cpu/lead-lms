import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Download,
  Eye,
  FileText,
  Library,
  MessageSquare,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Input } from '@/src/components/ui/input';
import { Progress } from '@/src/components/ui/progress';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  COMPETENCY_LEVEL_LABELS,
  KNOWLEDGE_CONTENT_FORMAT_LABELS,
  LEARNING_TIER_LABELS,
  NAVIGATION_MODE_LABELS,
  type CatalogModuleItem,
  type CompetencyLevel,
  type EmployeeKnowledgePersonalData,
  type EmployeeMyLearningData,
  type EmployeeNotificationsData,
  type LearningTier,
  type ModuleCategorySummary,
  type NavigationMode,
  type NotificationEventSummary,
  type XpRuleSummary,
} from '@/src/shared/types';
import type { AppRoute } from '@/src/components/layout/AppShell';

function tierBadgeVariant(
  tier: 'Light' | 'Standard' | 'Extended' | LearningTier,
): 'lime' | 'blue' | 'orange' {
  const key = tier.toLowerCase();
  if (key === 'light') return 'lime';
  if (key === 'standard') return 'blue';
  return 'orange';
}

function formatShortDate(iso: string | null): string {
  if (!iso) return 'Recently';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function ModuleImage({
  src,
  alt,
  className = 'aspect-[4/3] w-full',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-[#FFF0DC] via-[#dbeafe] to-[#e9f7dd] text-foreground/60`}
      >
        <BookOpen className="h-8 w-8" />
      </div>
    );
  }
  return (
    <img
      src={src}
      width={320} height={180} loading="lazy"
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} h-auto bg-gradient-to-br from-primary to-brand-blue object-cover`}
    />
  );
}

export function MyLearningView({
  onOpenModule,
  onOpenKnowledgeResource,
  onNavigate,
}: {
  onOpenModule: (moduleId: number) => void;
  onOpenKnowledgeResource?: (resourceId: number) => void;
  onNavigate: (route: AppRoute) => void;
}) {
  const [data, setData] = useState<EmployeeMyLearningData | null>(null);
  const [knowledgePersonal, setKnowledgePersonal] = useState<EmployeeKnowledgePersonalData | null>(
    null,
  );
  const [xpRules, setXpRules] = useState<XpRuleSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMyLearning = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const [mlRes, xpRes, khRes] = await Promise.all([
        authFetch(`/api/employee/my-learning${qs}`),
        authFetch('/api/reference/gamification'),
        authFetch('/api/employee/knowledge-personal'),
      ]);
      const mlJson = await mlRes.json();
      if (!mlRes.ok) {
        throw new Error(mlJson.error || 'Failed to load My Learning records.');
      }
      setData(mlJson.myLearning as EmployeeMyLearningData);
      if (xpRes.ok) {
        const xpJson = await xpRes.json();
        if (xpJson?.rules) setXpRules(xpJson.rules as XpRuleSummary[]);
      }
      if (khRes.ok) {
        const khJson = await khRes.json();
        if (khJson?.knowledgePersonal) {
          setKnowledgePersonal(khJson.knowledgePersonal as EmployeeKnowledgePersonalData);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your learning records.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadMyLearning();
  }, [loadMyLearning]);

  const totalCompleted = data?.counts.completed ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Personal Progress
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            My Learning
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live PostgreSQL records of your enrolled modules, worksheet submissions, evaluation
            attempts, and tier distribution.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Contoh' : 'Live PostgreSQL'}</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadMyLearning()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadMyLearning()}>
            Retry
          </Button>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Enrolled Modules</p>
            <BookOpen className="h-4 w-4 text-brand-blue" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
            {data?.counts.totalEnrolled ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {data?.counts.inProgress ?? 0} in progress
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Completed</p>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
            {data?.counts.completed ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Verified in PostgreSQL</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Worksheets Submitted</p>
            <FileText className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
            {data?.counts.worksheetsSubmitted ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Required & optional</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Evaluations Attempted</p>
            <ClipboardList className="h-4 w-4 text-brand-blue-ink" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
            {data?.counts.evaluationsAttempted ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Server-graded</p>
        </Card>
      </div>

      {/* Live Learning Distribution */}
      <Card>
        <CardHeader className="border-b border-border pb-5 bg-background/50 rounded-t-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl text-foreground">Learning Distribution</CardTitle>
              <CardDescription>
                Completed modules balanced across Light, Standard, and Extended learning tiers.
              </CardDescription>
            </div>
            <Badge variant="cream">Live completions</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {totalCompleted > 0 ? (
            <div className="h-5 w-full rounded-lg overflow-hidden flex gap-1 bg-muted p-0.5">
              {(data?.distribution ?? []).map((segment) =>
                segment.sharePercent > 0 ? (
                  <div
                    key={segment.tier}
                    className="h-full first:rounded-l-md last:rounded-r-md transition-all"
                    style={{ width: `${segment.sharePercent}%`, backgroundColor: segment.color }}
                    title={`${segment.label}: ${segment.sharePercent}%`}
                  />
                ) : null,
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-background px-4 py-3 text-xs text-muted-foreground">
              Complete your first module to populate your real Light / Standard / Extended
              distribution bar.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(data?.distribution ?? []).map((item) => (
              <div
                key={item.tier}
                className="rounded-xl border border-border bg-background p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-foreground">{item.label}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground tabular-nums">
                    {item.baseXp} XP
                  </span>
                </div>
                <p className="font-display text-3xl font-bold text-foreground tabular-nums">
                  {item.sharePercent}%
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {item.completedModules} of {totalCompleted} completed modules
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Enrollment, Worksheet & Evaluation Records */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base text-foreground">
                Enrollment, Worksheet & Evaluation Records
              </CardTitle>
              <CardDescription>
                Filter your learning records by completion status and jump directly back into any
                module.
              </CardDescription>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1 self-start">
              {(
                [
                  { id: 'all', label: `All (${data?.counts.totalEnrolled ?? 0})` },
                  { id: 'in_progress', label: `In Progress (${data?.counts.inProgress ?? 0})` },
                  { id: 'completed', label: `Completed (${data?.counts.completed ?? 0})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-card text-brand-blue-ink shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading && !data ? (
            <LoadingState label="Loading your learning records from PostgreSQL..." rows={4} />
          ) : (data?.records ?? []).length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={BookOpen}
                title={
                  statusFilter === 'all'
                    ? 'No enrolled modules yet'
                    : statusFilter === 'in_progress'
                      ? 'No modules currently in progress'
                      : 'No completed modules yet'
                }
                description={
                  statusFilter === 'all'
                    ? 'Open a published module from Explore Learning to start tracking your progress, worksheets, and evaluations.'
                    : 'Try switching the status filter above or continue learning from the catalog.'
                }
                action={
                  statusFilter === 'all' ? (
                    <Button variant="default" size="sm" onClick={() => onNavigate('explore')}>
                      <span>Explore Learning</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={() => setStatusFilter('all')}>
                      Show All Records
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Module</th>
                    <th className="py-3 px-4 font-semibold">Worksheet</th>
                    <th className="py-3 px-4 font-semibold">Evaluation</th>
                    <th className="py-3 px-4 font-semibold text-right">Base XP</th>
                    <th className="py-3 px-4 font-semibold min-w-[140px]">Progress</th>
                    <th className="py-3 px-6 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(data?.records ?? []).map((rec) => (
                    <tr key={rec.moduleId} className="hover:bg-muted/25 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <Badge variant={tierBadgeVariant(rec.learningTier)}>
                            {LEARNING_TIER_LABELS[rec.learningTier]}
                          </Badge>
                          <Badge variant="blue">{rec.competencyLevel}</Badge>
                        </div>
                        <p className="font-semibold text-foreground">{rec.title}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {rec.code} · {rec.categoryName ?? 'General'}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs">
                        {rec.worksheetStatus === 'submitted' ? (
                          <Badge variant="lime">Submitted</Badge>
                        ) : rec.worksheetStatus === 'draft' ? (
                          <Badge variant="cream">Draft saved</Badge>
                        ) : rec.worksheetRequirement === 'required' ? (
                          <Badge variant="orange">Required · Pending</Badge>
                        ) : rec.worksheetRequirement === 'optional' ? (
                          <Badge variant="neutral">Optional</Badge>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs">
                        {rec.evaluationAttemptsCount > 0 ? (
                          <div className="space-y-1">
                            <Badge variant={rec.evaluationPassed ? 'lime' : 'orange'}>
                              {rec.evaluationPassed ? 'Passed' : 'Not passed'} ·{' '}
                              {rec.latestEvaluationScore ?? 0}%
                            </Badge>
                            <p className="text-[11px] text-muted-foreground">
                              {rec.evaluationAttemptsCount}{' '}
                              {rec.evaluationAttemptsCount === 1 ? 'attempt' : 'attempts'}
                            </p>
                          </div>
                        ) : rec.requiresMandatoryEvaluation ? (
                          <Badge variant="orange">Required · Pending</Badge>
                        ) : rec.hasEvaluationStage ? (
                          <Badge variant="neutral">Optional</Badge>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums text-foreground">
                        {rec.status === 'completed' ? rec.awardedXp : `${rec.eligibleBaseXp}*`}
                      </td>
                      <td className="py-4 px-4">
                        {rec.status === 'completed' ? (
                          <Badge variant="lime">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </Badge>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Progress
                              value={rec.progressPercent}
                              tone="blue"
                              size="sm"
                              className="w-20"
                              label={`${rec.title} progress`}
                            />
                            <span className="font-mono text-xs font-semibold text-foreground tabular-nums w-9 text-right">
                              {rec.progressPercent}%
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Button
                          variant={rec.status === 'completed' ? 'outline' : 'default'}
                          size="sm"
                          onClick={() => onOpenModule(rec.moduleId)}
                        >
                          {rec.status === 'completed' ? 'Review' : 'Continue'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Saved Resources & Access History from Knowledge Hub (Draft LMS 3.3.5 & 5.6) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-accent" />
                <CardTitle className="text-base text-foreground">
                  Saved Resources ({knowledgePersonal?.savedResources.length ?? 0})
                </CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('knowledge-hub')}>
                Browse Knowledge Hub
              </Button>
            </div>
            <CardDescription>
              Bookmarked Knowledge Hub references — distinct from Explore Learning modules.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {(knowledgePersonal?.savedResources.length ?? 0) === 0 ? (
              <div className="p-6 text-xs text-muted-foreground">
                You have not bookmarked any Knowledge Hub resources yet. Use Bookmark on any
                resource to keep it here for quick reference.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {(knowledgePersonal?.savedResources ?? []).map((item) => (
                  <div
                    key={item.resourceId}
                    className="px-6 py-3.5 flex items-start justify-between gap-3 hover:bg-muted/25 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-foreground truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.categoryName ?? 'General'} · {item.resourceTypeName} ·{' '}
                        {KNOWLEDGE_CONTENT_FORMAT_LABELS[item.contentFormat]}
                      </p>
                    </div>
                    {onOpenKnowledgeResource && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => onOpenKnowledgeResource(item.resourceId)}
                      >
                        Open
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-blue" />
              <CardTitle className="text-base text-foreground">
                Resource Access History ({knowledgePersonal?.accessHistory.length ?? 0})
              </CardTitle>
            </div>
            <CardDescription>
              Recent Knowledge Hub views, downloads, bookmarks, and shares (does not grant XP).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {(knowledgePersonal?.accessHistory.length ?? 0) === 0 ? (
              <div className="p-6 text-xs text-muted-foreground">
                No Knowledge Hub activity recorded yet. Opening, downloading, bookmarking, or
                sharing a resource will appear here.
              </div>
            ) : (
              <div className="divide-y divide-border max-h-80 overflow-y-auto">
                {(knowledgePersonal?.accessHistory ?? []).map((evt) => {
                  const EvtIcon =
                    evt.eventType === 'download'
                      ? Download
                      : evt.eventType === 'bookmark'
                        ? Bookmark
                        : evt.eventType === 'share'
                          ? Share2
                          : Eye;
                  return (
                    <div
                      key={evt.eventId}
                      className="px-6 py-3 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <EvtIcon className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-blue" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {evt.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground capitalize">
                            {evt.eventType} · {formatShortDate(evt.occurredAt)}
                          </p>
                        </div>
                      </div>
                      {onOpenKnowledgeResource && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={() => onOpenKnowledgeResource(evt.resourceId)}
                        >
                          View
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Live PostgreSQL 3.3.9 Base XP Reference */}
      {xpRules.length > 0 && (
        <Card variant="blue" className="p-5">
          <p className="text-xs font-semibold text-brand-blue-ink">
            Active Reference Rules (PostgreSQL · 3.3.9 Gamification & Learning Progress)
          </p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            {xpRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-baseline justify-between border-b sm:border-b-0 sm:border-r last:border-0 border-[#bfdbfe] pb-2 sm:pb-0 sm:pr-4"
              >
                <span className="text-foreground font-medium capitalize">
                  {rule.learningTier} Learning
                </span>
                <span className="font-mono font-bold text-brand-blue-ink tabular-nums">
                  {rule.xpAmount} Base XP
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] text-muted-foreground">
            * Eligible Base XP is awarded once upon fulfilling all mandatory module requirements.
          </p>
        </Card>
      )}
    </div>
  );
}

export function ExploreLearningView({
  onOpenModule,
  onCreateModule,
}: {
  onOpenModule: (moduleId: number) => void;
  onCreateModule?: () => void;
}) {
  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [modules, setModules] = useState<CatalogModuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | CompetencyLevel>('all');
  const [tierFilter, setTierFilter] = useState<'all' | LearningTier>('all');
  const [navigationFilter, setNavigationFilter] = useState<'all' | NavigationMode>('all');

  const loadCategories = useCallback(async () => {
    try {
      const res = await authFetch('/api/learning/categories');
      if (!res.ok) return;
      const data = await res.json();
      setCategories((data.categories ?? []) as ModuleCategorySummary[]);
    } catch {
      // Categories fallback to static tab options gracefully
    }
  }, []);

  const latestRequest = useRef(0);

  const loadModules = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('search', query.trim());
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (levelFilter !== 'all') params.set('competencyLevel', levelFilter);
      if (tierFilter !== 'all') params.set('learningTier', tierFilter);
      if (navigationFilter !== 'all') params.set('navigationMode', navigationFilter);

      const qs = params.toString();
      const res = await authFetch(`/api/learning/modules${qs ? `?${qs}` : ''}`);
      const data = await res.json();
      if (request !== latestRequest.current) return;
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load published learning modules.');
      }
      setModules((data.modules ?? []) as CatalogModuleItem[]);
    } catch (err) {
      if (request !== latestRequest.current) return;
      setError(err instanceof Error ? err.message : 'Unable to load learning catalog.');
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [categoryFilter, levelFilter, navigationFilter, query, tierFilter]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void loadModules();
    }, 180);
    return () => {
      window.clearTimeout(handle);
      // Ignore in-flight results even during the next 180 ms debounce.
      latestRequest.current++;
    };
  }, [loadModules]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    categoryFilter !== 'all' ||
    levelFilter !== 'all' ||
    tierFilter !== 'all' ||
    navigationFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setLevelFilter('all');
    setTierFilter('all');
    setNavigationFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Learning Catalog
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Explore Learning
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Discover published modules organized by Soft Skills, Supporting Technical Skills,
            competency level (L1–L4), and learning complexity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Contoh' : 'Live PostgreSQL'}</Badge>
          {onCreateModule && (
            <Button variant="default" size="sm" onClick={onCreateModule}>
              <Plus className="h-3.5 w-3.5" />
              <span>Create Module</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadModules()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-1.5 w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-brand-blue text-white'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          All Categories
        </button>
        {(categories.length > 0
          ? categories
          : [
              { id: -1, slug: 'soft-skills', name: 'Soft Skills', description: null, sortOrder: 1 },
              {
                id: -2,
                slug: 'supporting-technical-skills',
                name: 'Supporting Technical Skills',
                description: null,
                sortOrder: 2,
              },
            ]
        ).map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategoryFilter(cat.slug)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              categoryFilter === cat.slug
                ? 'bg-brand-blue text-white'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Multi-Filters */}
      <Card className="p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search module title, code, or summary..."
          className="lg:max-w-sm"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by competency level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'all' | CompetencyLevel)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Levels (L1–L4)</option>
            {(['L1', 'L2', 'L3', 'L4'] as CompetencyLevel[]).map((lvl) => (
              <option key={lvl} value={lvl}>
                {COMPETENCY_LEVEL_LABELS[lvl]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by learning tier"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as 'all' | LearningTier)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Tiers</option>
            {(['light', 'standard', 'extended'] as LearningTier[]).map((tier) => (
              <option key={tier} value={tier}>
                {LEARNING_TIER_LABELS[tier]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by navigation mode"
            value={navigationFilter}
            onChange={(e) => setNavigationFilter(e.target.value as 'all' | NavigationMode)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Navigation Modes</option>
            {(['sequential', 'guided_flexible', 'hybrid'] as NavigationMode[]).map((mode) => (
              <option key={mode} value={mode}>
                {NAVIGATION_MODE_LABELS[mode]}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Reset
            </Button>
          )}
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadModules()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Card>
          <LoadingState label="Loading published learning modules..." rows={4} />
        </Card>
      ) : modules.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={
            hasActiveFilters
              ? 'No published modules match your filters'
              : 'No published modules yet'
          }
          description={
            hasActiveFilters
              ? 'Try clearing your search or selecting different category, competency level, or tier filters.'
              : 'Learning Academy has not published any modules to the catalog yet. Once a module is published, it will appear here immediately.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            ) : onCreateModule ? (
              <Button variant="default" size="sm" onClick={onCreateModule}>
                <Plus className="h-3.5 w-3.5" />
                <span>Create First Module</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => {
            const status = mod.enrollment.status;
            return (
              <Card
                key={mod.id}
                variant="interactive"
                className="overflow-hidden flex flex-col cursor-pointer"
                onClick={() => onOpenModule(mod.id)}
              >
                {mod.imageUrl ? (
                  <ModuleImage src={mod.imageUrl} alt={mod.title} className="aspect-[16/9] w-full" />
                ) : (
                  <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#FFF0DC] via-[#dbeafe] to-[#e9f7dd] flex flex-col items-start justify-end p-5">
                    <Badge variant="neutral" className="bg-white/80">
                      {mod.categoryName ?? 'Learning Module'}
                    </Badge>
                    <span className="mt-2 font-mono text-xs text-foreground/70">{mod.code}</span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={tierBadgeVariant(mod.learningTier)}>
                        {LEARNING_TIER_LABELS[mod.learningTier]}
                      </Badge>
                      <Badge variant="blue">{mod.competencyLevel}</Badge>
                      <span className="text-xs font-mono text-muted-foreground tabular-nums ml-auto">
                        {mod.baseXp} XP
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold text-foreground leading-snug">
                      {mod.title}
                    </h3>

                    <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {mod.summary ||
                        `${mod.categoryName ?? 'General'} · ${NAVIGATION_MODE_LABELS[mod.navigationMode]} learning path`}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                      {mod.estimatedMinutes !== null && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-brand-blue" />
                          {mod.estimatedMinutes} min
                        </span>
                      )}
                      <span>{mod.stageCount} stages</span>
                      <span>{NAVIGATION_MODE_LABELS[mod.navigationMode]}</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border">
                    {status !== 'not_started' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-muted-foreground">
                            {status === 'completed' ? 'Completed' : 'In Progress'}
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {mod.enrollment.progressPercent}%
                          </span>
                        </div>
                        <Progress
                          value={mod.enrollment.progressPercent}
                          tone={status === 'completed' ? 'lime' : 'blue'}
                          size="sm"
                          label={`${mod.title} progress`}
                        />
                      </div>
                    )}

                    <Button
                      variant={status === 'completed' ? 'outline' : 'default'}
                      size="sm"
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenModule(mod.id);
                      }}
                    >
                      <span>
                        {status === 'completed'
                          ? 'Review Module'
                          : status === 'in_progress'
                            ? 'Continue Learning'
                            : 'View Module Details'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function NotificationsView({
  onOpenModule,
}: {
  onOpenModule?: (moduleId: number) => void;
}) {
  const { notify } = useToast();
  const [inbox, setInbox] = useState<EmployeeNotificationsData | null>(null);
  const [events, setEvents] = useState<NotificationEventSummary[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [inboxRes, evtRes] = await Promise.all([
        authFetch('/api/employee/notifications'),
        authFetch('/api/reference/notifications'),
      ]);
      const inboxJson = await inboxRes.json();
      if (!inboxRes.ok) {
        throw new Error(inboxJson.error || 'Failed to load notifications.');
      }
      setInbox(inboxJson.notifications as EmployeeNotificationsData);
      if (evtRes.ok) {
        const evtJson = await evtRes.json();
        if (evtJson?.events) setEvents(evtJson.events as NotificationEventSummary[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (notificationId: number) => {
    try {
      const res = await authFetch(`/api/employee/notifications/${notificationId}/read`, {
        method: 'POST',
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: string } | null;
        notify({
          title: 'Unable to update alert',
          description: json?.error || 'Please try again.',
          tone: 'error',
        });
        return;
      }
      setInbox((prev) => {
        if (!prev) return prev;
        const nextItems = prev.items.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item,
        );
        return {
          ...prev,
          unreadCount: nextItems.filter((i) => !i.isRead).length,
          items: nextItems,
        };
      });
    } catch {
      notify({
        title: 'Unable to update alert',
        description: 'Please try again.',
        tone: 'error',
      });
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await authFetch('/api/employee/notifications/read-all', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to mark notifications as read.');
      }
      setInbox((prev) =>
        prev
          ? {
              ...prev,
              unreadCount: 0,
              items: prev.items.map((item) => ({ ...item, isRead: true })),
            }
          : prev,
      );
      notify({
        title: 'All caught up',
        description: 'All unread notifications have been marked as read.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setMarkingAll(false);
    }
  };

  const mechanismLabel: Record<string, string> = {
    in_app: 'In-App',
    weekly_digest: 'Weekly Digest',
    reinforcement: 'Learning Reinforcement',
    event_email: 'Event-Triggered Email',
  };

  const visibleItems = (inbox?.items ?? []).filter((item) =>
    filter === 'unread' ? !item.isRead : true,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Activity & Alerts
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isDemo ? 'Notifikasi rekaan. Status dibaca kembali seperti semula saat halaman dimuat ulang.'
              : 'Real-time in-app alerts generated automatically when modules are published, completed, or when you reach weekly learning streak milestones.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Contoh' : 'Live PostgreSQL'}</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadNotifications()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadNotifications()}>
            Retry
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-base text-foreground">Your Inbox</CardTitle>
              {(inbox?.unreadCount ?? 0) > 0 && (
                <Badge variant="orange" className="tabular-nums">
                  {inbox!.unreadCount} unread
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
                {(['all', 'unread'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      filter === tab
                        ? 'bg-card text-brand-blue-ink shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab === 'all'
                      ? `All (${inbox?.items.length ?? 0})`
                      : `Unread (${inbox?.unreadCount ?? 0})`}
                  </button>
                ))}
              </div>
              {(inbox?.unreadCount ?? 0) > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={markingAll}
                  onClick={() => void handleMarkAllRead()}
                >
                  {markingAll ? 'Updating...' : 'Mark all as read'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {loading && !inbox ? (
            <LoadingState label={isDemo ? 'Memuat notifikasi contoh…' : 'Loading your notifications from PostgreSQL...'} rows={3} />
          ) : visibleItems.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Bell}
                title={filter === 'unread' ? 'No unread notifications' : 'Your inbox is empty'}
                description={
                  filter === 'unread'
                    ? 'You have read every notification in your inbox.'
                    : 'Notifications will appear automatically when new modules are published, when you complete a module, or when you hit a streak milestone.'
                }
                action={
                  filter === 'unread' ? (
                    <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                      View All Notifications
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            visibleItems.map((item) => (
              <div
                key={item.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                  item.isRead ? 'hover:bg-muted/20' : 'bg-background/30 hover:bg-background/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                      item.isRead ? 'bg-border' : 'bg-primary'
                    }`}
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-brand-blue-ink">
                        {item.category}
                      </span>
                      <Badge variant="neutral">
                        {mechanismLabel[item.deliveryMechanism] ?? item.deliveryMechanism}
                      </Badge>
                      {!item.isRead && <Badge variant="orange">Unread</Badge>}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                    {formatShortDate(item.createdAt)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.relatedModuleId && onOpenModule && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenModule(item.relatedModuleId!)}
                      >
                        Open Module
                      </Button>
                    )}
                    {!item.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleMarkRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {!isDemo && <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base text-foreground">
                Configured Notification Events (PostgreSQL)
              </CardTitle>
              <CardDescription>
                Supports Personalized Learning Digest (weekly), Learning Reinforcement, and
                Event-triggered Email delivery.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading && events.length === 0 ? (
            <LoadingState label="Loading notification schema..." rows={4} />
          ) : events.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">No notification events found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Event Title</th>
                    <th className="py-3 px-6 font-semibold">Delivery Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {events.map((evt) => (
                    <tr key={evt.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-foreground whitespace-nowrap">
                        {evt.category}
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">{evt.title}</td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <Badge variant="blue">
                          {mechanismLabel[evt.deliveryMechanism] ?? evt.deliveryMechanism}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}

export function UpcomingModulePlaceholder({
  route,
}: {
  route: 'knowledge-hub' | 'community' | 'ai-companion';
}) {
  const meta = {
    'knowledge-hub': {
      title: 'Knowledge Hub',
      icon: Library,
      badge: 'Library Workspace',
      summary:
        'Curated reference playbooks, job aids, and searchable organizational learning articles will be connected here in the next phase.',
    },
    community: {
      title: 'Learning Community',
      icon: MessageSquare,
      badge: 'Peer Learning',
      summary:
        'Peer discussions, cohort reflections, and mentor Q&A linked to Community Interaction notifications are reserved for this workspace.',
    },
    'ai-companion': {
      title: 'AI Learning Companion',
      icon: Sparkles,
      badge: 'Guided Reflection',
      summary:
        'Server-side guided learning reflection and study assistance will be added once module content and evaluation flows are enabled.',
    },
  }[route];

  const Icon = meta.icon;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="cream">{meta.badge}</Badge>
          <span className="text-xs text-muted-foreground">Scheduled for next stage</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {meta.title}
        </h2>
      </div>
      <Card>
        <CardContent className="p-8 space-y-4">
          <div className="h-12 w-12 rounded-xl bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-sm text-foreground leading-relaxed">{meta.summary}</p>
          <div className="rounded-xl bg-background border border-[#E3E8F1] px-4 py-3 text-xs text-muted-foreground">
            Navigation routing and RBAC access checks are already active. No mock actions are wired
            to this screen yet.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
