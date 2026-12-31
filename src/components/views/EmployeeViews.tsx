import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Download,
  Eye,
  FileText,
  Flame,
  Library,
  MessageSquare,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  TrendingUp,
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
  type AuthUserProfile,
  type CatalogModuleItem,
  type CompetencyLevel,
  type EmployeeHomeDashboardData,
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
import heroLmsNavy from '@/src/assets/images/hero_lms_navy_1798540183409.jpg';

function tierBadgeVariant(
  tier: 'Light' | 'Standard' | 'Extended' | LearningTier,
): 'lime' | 'blue' | 'orange' {
  const key = tier.toLowerCase();
  if (key === 'light') return 'lime';
  if (key === 'standard') return 'blue';
  return 'orange';
}

function formatTierLabel(tier: LearningTier): string {
  if (tier === 'light') return 'Light';
  if (tier === 'standard') return 'Standard';
  return 'Extended';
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

function getContinueNextStep(mod: {
  completedStagesCount: number;
  requiredStagesCount: number;
  requiresWorksheet: boolean;
  worksheetSubmitted: boolean;
  requiresMandatoryEvaluation: boolean;
  evaluationPassed: boolean;
}): string {
  if (mod.completedStagesCount < mod.requiredStagesCount) {
    const remaining = mod.requiredStagesCount - mod.completedStagesCount;
    return `Next: ${remaining} required ${remaining === 1 ? 'stage' : 'stages'} remaining`;
  }
  if (mod.requiresWorksheet && !mod.worksheetSubmitted) {
    return 'Next: Submit module worksheet';
  }
  if (mod.requiresMandatoryEvaluation && !mod.evaluationPassed) {
    return 'Next: Complete module evaluation';
  }
  return 'Next: Review and finish module';
}

function isPublishedRecently(iso: string | null, days = 14): boolean {
  if (!iso) return false;
  const parsed = new Date(iso).getTime();
  if (Number.isNaN(parsed)) return false;
  const diffDays = (Date.now() - parsed) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

function formatDurationMinutes(minutes: number | null): string | null {
  if (minutes === null || !Number.isFinite(minutes)) return null;
  return `${minutes} min`;
}

function HomeHeroVisual() {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="h-44 lg:h-full w-full bg-gradient-to-br from-[#FFFFFF] via-[#11468F]/10 to-[#041562]/20"
      />
    );
  }
  return (
    <div className="relative h-44 sm:h-52 lg:h-full w-full overflow-hidden bg-[#f4f7fc]">
      <img
        src={heroLmsNavy}
        alt="Abstract layered blue and navy learning pathway graphic"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#FFFFFF] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none lg:hidden absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#FFFFFF] to-transparent"
      />
    </div>
  );
}

function ModuleCoverBand({
  tier,
  category,
  index,
  isNew = false,
}: {
  tier: LearningTier;
  category: string | null;
  index: number;
  isNew?: boolean;
}) {
  const surfaceClasses =
    index % 3 === 0
      ? 'from-[#041562]/[0.07] via-[#11468F]/[0.05] to-[#FFFFFF]'
      : index % 3 === 1
        ? 'from-[#11468F]/[0.09] via-[#041562]/[0.04] to-[#FFFFFF]'
        : 'from-[#041562]/[0.05] via-[#11468F]/[0.08] to-[#FFFFFF]';

  return (
    <div
      className={`relative h-[76px] w-full overflow-hidden border-b border-[#041562]/[0.07] bg-gradient-to-br ${surfaceClasses} px-4 py-3 flex items-start justify-between`}
    >
      {/* Subtle geometric accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 76"
        className="pointer-events-none absolute right-0 top-0 h-full w-28 opacity-[0.14]"
        fill="none"
      >
        <circle cx="96" cy="20" r="34" stroke="#041562" strokeWidth="1.5" />
        <circle cx="96" cy="20" r="20" stroke="#11468F" strokeWidth="1.5" />
        {index % 2 === 1 && (
          <path d="M40 76 L92 14 L120 46" stroke="#11468F" strokeWidth="1.5" />
        )}
      </svg>

      <div className="relative z-10 flex items-center gap-2 min-w-0">
        <span className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#041562]/10 text-[#11468F] flex items-center justify-center shrink-0">
          {index % 2 === 0 ? (
            <BookOpen className="h-3.5 w-3.5" />
          ) : (
            <Compass className="h-3.5 w-3.5" />
          )}
        </span>
        <span className="text-[11px] font-semibold tracking-tight text-[#041562] truncate">
          {category ?? 'Learning Module'}
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-1.5 shrink-0">
        {isNew && (
          <span className="inline-flex items-center rounded-md border border-[#DA1212]/25 bg-[#DA1212]/[0.07] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#DA1212]">
            New
          </span>
        )}
        <span className="text-[11px] font-medium text-[#11468F]">
          {formatTierLabel(tier)}
        </span>
      </div>
    </div>
  );
}

export function EmployeeHomeView({
  user,
  onNavigate,
  onOpenModule,
  onOpenKnowledgeResource,
}: {
  user: AuthUserProfile;
  onNavigate: (route: AppRoute) => void;
  onOpenModule: (moduleId: number) => void;
  onOpenKnowledgeResource?: (resourceId: number) => void;
}) {
  const [dashboard, setDashboard] = useState<EmployeeHomeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/employee/home-dashboard');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to load your learning dashboard right now.');
      }
      setDashboard(data.dashboard as EmployeeHomeDashboardData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your learning dashboard right now.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, user.id]);

  const firstName = user.fullName.trim().split(/\s+/)[0] || user.fullName;

  if (loading && !dashboard) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#041562]/10 bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_2px_12px_-4px_rgba(4,21,98,0.06)]">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#11468F]">Welcome back</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#041562]">
              Welcome back, {firstName}.
            </h2>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-[#FFFFFF]">
          <LoadingState label="Loading your learning home..." rows={5} />
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#041562]/10 bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_2px_12px_-4px_rgba(4,21,98,0.06)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#041562]">
            Welcome back, {firstName}.
          </h2>
        </div>
        <EmptyState
          icon={AlertCircle}
          title="Unable to load learning dashboard"
          description={error}
          action={
            <Button
              variant="default"
              size="sm"
              className="bg-[#041562] text-[#FFFFFF] hover:bg-[#11468F]"
              onClick={() => void loadDashboard()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          }
        />
      </div>
    );
  }

  const snapshot = dashboard!.snapshot;
  const gamification = dashboard!.gamification;
  const activeWeeks = gamification.streak.recentWeeks.filter((w) => w.active).length;

  const featured = dashboard!.continueLearning[0] ?? null;
  const secondary = dashboard!.continueLearning.slice(1);
  const recommendedItems = dashboard!.recommendedLearning.slice(0, 4);
  const recommendedResources = (dashboard!.recommendedResources ?? []).slice(0, 4);
  const newContentItems = dashboard!.newLearningContent;
  const previewNotifications = dashboard!.notifications.items.slice(0, 5);

  const heroSummaryText = featured
    ? `You have ${snapshot.activeModules} active ${snapshot.activeModules === 1 ? 'module' : 'modules'} in progress. Pick up where you left off and keep building momentum.`
    : 'Continue your learning journey by exploring published modules and curated resources tailored to your role.';

  const levelSpanPercent =
    gamification.level.configured &&
    gamification.level.current &&
    gamification.level.next?.minXp != null &&
    gamification.level.current.minXp != null &&
    gamification.level.next.minXp > gamification.level.current.minXp
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((gamification.totalXp - gamification.level.current.minXp) /
                (gamification.level.next.minXp - gamification.level.current.minXp)) *
                100,
            ),
          ),
        )
      : null;

  return (
    <div className="space-y-8">
      {/* 1. Welcome / Hero Section */}
      <section
        aria-label="Welcome"
        className="overflow-hidden rounded-2xl border border-[#041562]/10 bg-[#FFFFFF] shadow-[0_2px_16px_-6px_rgba(4,21,98,0.08)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-5">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold tracking-wide text-[#11468F]">
                Welcome back
              </p>
              <h2 className="font-display text-2xl sm:text-[32px] font-bold leading-[1.15] tracking-tight text-[#041562] max-w-xl">
                {featured
                  ? `Continue your learning journey, ${firstName}.`
                  : `Good to see you, ${firstName}.`}
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                {heroSummaryText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {featured ? (
                <Button
                  type="button"
                  onClick={() => onOpenModule(featured.moduleId)}
                  className="bg-[#041562] text-[#FFFFFF] hover:bg-[#11468F] shadow-none rounded-lg px-5"
                >
                  <span>Continue Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="bg-[#041562] text-[#FFFFFF] hover:bg-[#11468F] shadow-none rounded-lg px-5"
                >
                  <span>Explore Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigate(featured ? 'explore' : 'my-learning')}
                className="border-[#041562]/15 bg-[#FFFFFF] text-[#041562] hover:bg-[#041562]/[0.04] rounded-lg"
              >
                {featured ? 'Explore Learning' : 'My Learning'}
              </Button>

              <button
                type="button"
                onClick={() => void loadDashboard()}
                disabled={loading}
                aria-label="Refresh dashboard"
                title="Refresh dashboard"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-50 hover:text-[#041562] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HomeHeroVisual />
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#DA1212]/25 bg-[#DA1212]/[0.05] px-4 py-3 text-sm text-[#DA1212] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadDashboard()}
            className="border-[#DA1212]/30 bg-[#FFFFFF] text-[#DA1212] hover:bg-[#DA1212]/[0.06]"
          >
            Retry
          </Button>
        </div>
      )}

      {/* 2. Snapshot Cards */}
      <section aria-label="Learning snapshot">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="rounded-xl border border-slate-200/80 bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_3px_rgba(4,21,98,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">Active Modules</p>
              <span className="h-8 w-8 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                <BookOpen className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#041562] tabular-nums">
              {snapshot.activeModules}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {snapshot.activeModules === 0 ? 'None in progress' : 'Currently in progress'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_3px_rgba(4,21,98,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">Completed</p>
              <span className="h-8 w-8 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#041562] tabular-nums">
              {snapshot.completedTotal}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {snapshot.completedThisQuarter} this quarter
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_3px_rgba(4,21,98,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">Total XP</p>
              <span className="h-8 w-8 rounded-lg bg-[#041562]/[0.06] text-[#041562] flex items-center justify-center shrink-0">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#041562] tabular-nums">
              {gamification.totalXp}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 truncate">
              {gamification.level.configured && gamification.level.current
                ? `Level ${gamification.level.current.levelNumber} · ${gamification.level.current.title}`
                : 'Level coming soon'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_3px_rgba(4,21,98,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">Learning Streak</p>
              <span className="h-8 w-8 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                <Flame className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#041562] tabular-nums">
              {gamification.streak.currentStreakWeeks}{' '}
              <span className="text-base font-semibold text-slate-500">wk</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {activeWeeks} of 8 weeks active
            </p>
          </div>
        </div>
      </section>

      {/* Main 65 / 35 Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT COLUMN (~65%): Continue Learning, Recommended Learning, New Learning Content */}
        <div className="lg:col-span-8 space-y-8 min-w-0">
          {/* 3. Continue Learning */}
          <section className="space-y-3.5" aria-label="Continue learning">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight text-[#041562]">
                  Continue Learning
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick up right where you left off.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('my-learning')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#11468F] hover:text-[#041562] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>My Learning</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {!featured ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#FFFFFF] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#041562]">
                      You have no active learning yet.
                    </p>
                    <p className="text-xs text-slate-500">
                      Start a module to track your progress here.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('explore')}
                  className="border-[#11468F]/25 bg-[#FFFFFF] text-[#11468F] hover:bg-[#11468F]/[0.06] shrink-0"
                >
                  Browse Learning Catalog
                </Button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Featured Active Module */}
                <div className="rounded-2xl border border-[#041562]/12 bg-[#FFFFFF] overflow-hidden shadow-[0_2px_12px_-6px_rgba(4,21,98,0.08)]">
                  <div className="h-1.5 w-full bg-gradient-to-r from-[#041562] via-[#11468F] to-[#11468F]/40" />
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className="font-semibold text-[#11468F]">In Progress</span>
                          <span aria-hidden="true">·</span>
                          <span>{featured.categoryName ?? 'General'}</span>
                          {formatDurationMinutes(featured.estimatedMinutes) && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatDurationMinutes(featured.estimatedMinutes)}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{featured.baseXp} XP</span>
                        </div>
                        <h4 className="font-display text-xl font-bold text-[#041562] leading-snug tracking-tight">
                          {featured.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 max-w-2xl">
                          {featured.summary || getContinueNextStep(featured)}
                        </p>
                      </div>
                      <span className="font-mono text-xl font-bold text-[#041562] tabular-nums shrink-0">
                        {featured.progressPercent}%
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div
                        role="progressbar"
                        aria-valuenow={Math.max(0, Math.min(100, Math.round(featured.progressPercent)))}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${featured.title} progress`}
                        className="h-2 w-full overflow-hidden rounded-full bg-[#041562]/[0.07]"
                      >
                        <div
                          className="h-full rounded-full bg-[#11468F] transition-all duration-300"
                          style={{
                            width: `${Math.max(0, Math.min(100, Math.round(featured.progressPercent)))}%`,
                          }}
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs font-medium text-slate-600 tabular-nums">
                          {getContinueNextStep(featured)} · {featured.completedStagesCount}/
                          {featured.requiredStagesCount} stages
                        </p>
                        <Button
                          type="button"
                          onClick={() => onOpenModule(featured.moduleId)}
                          className="bg-[#041562] text-[#FFFFFF] hover:bg-[#11468F] shadow-none rounded-lg px-5 shrink-0"
                        >
                          <span>Resume Learning</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Active Modules */}
                {secondary.length > 0 && (
                  <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-[#FFFFFF] overflow-hidden">
                    {secondary.map((mod) => (
                      <div
                        key={mod.moduleId}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span>{mod.categoryName ?? 'General'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatTierLabel(mod.learningTier)}</span>
                            {formatDurationMinutes(mod.estimatedMinutes) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatDurationMinutes(mod.estimatedMinutes)}
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="font-display text-sm font-semibold text-[#041562] truncate">
                            {mod.title}
                          </h4>
                          <div className="flex items-center gap-3">
                            <div
                              role="progressbar"
                              aria-valuenow={Math.max(0, Math.min(100, Math.round(mod.progressPercent)))}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${mod.title} progress`}
                              className="h-1.5 flex-1 max-w-xs overflow-hidden rounded-full bg-[#041562]/[0.07]"
                            >
                              <div
                                className="h-full rounded-full bg-[#11468F] transition-all duration-300"
                                style={{
                                  width: `${Math.max(0, Math.min(100, Math.round(mod.progressPercent)))}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs font-mono font-semibold text-[#041562] tabular-nums">
                              {mod.progressPercent}%
                            </span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenModule(mod.moduleId)}
                          className="border-[#11468F]/25 bg-[#FFFFFF] text-[#11468F] hover:bg-[#11468F]/[0.06] shrink-0"
                        >
                          Resume Learning
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 4. Recommended Learning */}
          <section className="space-y-3.5" aria-label="Recommended learning">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight text-[#041562]">
                  Recommended for you
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {dashboard!.hasSavedInterests
                    ? 'Published modules matching your saved interests that you have not started yet.'
                    : 'Published modules you have not started yet.'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="text-xs font-medium text-slate-500 hover:text-[#041562] hover:underline whitespace-nowrap cursor-pointer"
                >
                  {dashboard!.hasSavedInterests ? 'Manage interests' : 'Set interests'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="text-xs font-semibold text-[#11468F] hover:text-[#041562] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Browse catalog
                </button>
              </div>
            </div>

            {recommendedItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#FFFFFF] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                    <Compass className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#041562]">
                      No recommendations yet
                    </p>
                    <p className="text-xs text-slate-500">
                      Suggestions will appear when relevant published modules you have not started are available.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('explore')}
                  className="border-[#11468F]/25 bg-[#FFFFFF] text-[#11468F] hover:bg-[#11468F]/[0.06] shrink-0"
                >
                  Browse Catalog
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendedItems.map((rec, idx) => (
                  <article
                    key={rec.moduleId}
                    className="group rounded-xl border border-slate-200/80 bg-[#FFFFFF] overflow-hidden shadow-[0_1px_4px_rgba(4,21,98,0.03)] hover:border-[#11468F]/35 hover:shadow-[0_8px_24px_-10px_rgba(4,21,98,0.12)] transition-all flex flex-col"
                  >
                    <ModuleCoverBand
                      tier={rec.learningTier}
                      category={rec.categoryName}
                      index={idx}
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <h4 className="font-display text-base font-semibold text-[#041562] leading-snug line-clamp-2 group-hover:text-[#11468F] transition-colors">
                          {rec.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          {formatDurationMinutes(rec.estimatedMinutes) && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3 w-3 text-[#11468F]" />
                              {formatDurationMinutes(rec.estimatedMinutes)}
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{rec.baseXp} XP</span>
                        </div>
                        <p className="text-xs text-[#11468F] font-medium line-clamp-1 pt-0.5">
                          {rec.reason}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenModule(rec.moduleId)}
                        className="w-full justify-between border-slate-200 bg-[#FFFFFF] text-[#041562] hover:border-[#11468F] hover:bg-[#11468F]/[0.05] hover:text-[#11468F]"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {recommendedResources.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#041562]">
                    Recommended Knowledge Hub Resources
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('knowledge-hub')}
                    className="text-xs font-semibold text-[#11468F] hover:text-[#041562] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Open Knowledge Hub
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recommendedResources.map((res) => (
                    <button
                      key={res.resourceId}
                      type="button"
                      onClick={() =>
                        onOpenKnowledgeResource
                          ? onOpenKnowledgeResource(res.resourceId)
                          : onNavigate('knowledge-hub')
                      }
                      className="text-left rounded-xl border border-slate-200/80 bg-[#FFFFFF] p-4 hover:border-[#11468F]/35 hover:shadow-[0_6px_18px_-10px_rgba(4,21,98,0.12)] transition-all flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-[#11468F]">
                            {KNOWLEDGE_CONTENT_FORMAT_LABELS[res.contentFormat]}
                          </span>
                          {res.resourceTypeName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{res.resourceTypeName}</span>
                            </>
                          )}
                        </div>
                        <p className="font-display text-sm font-semibold text-[#041562] leading-snug line-clamp-2">
                          {res.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{res.reason}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 5. New Learning Content */}
          <section className="space-y-3.5" aria-label="New learning content">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight text-[#041562]">
                  New Learning Content
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest published learning content.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="text-xs font-semibold text-[#11468F] hover:text-[#041562] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore all
              </button>
            </div>

            {newContentItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#FFFFFF] px-5 py-4 flex items-center gap-3">
                <span className="h-9 w-9 rounded-lg bg-[#11468F]/[0.07] text-[#11468F] flex items-center justify-center shrink-0">
                  <Library className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#041562]">
                    No newly published modules yet
                  </p>
                  <p className="text-xs text-slate-500">
                    New modules published by Learning Academy will appear here automatically.
                  </p>
                </div>
              </div>
            ) : newContentItems.length === 1 ? (
              (() => {
                const content = newContentItems[0];
                const showNew = isPublishedRecently(content.publishedAt);
                return (
                  <article className="group rounded-2xl border border-slate-200/80 bg-[#FFFFFF] overflow-hidden shadow-[0_1px_4px_rgba(4,21,98,0.04)] hover:border-[#11468F]/35 hover:shadow-[0_10px_28px_-12px_rgba(4,21,98,0.14)] transition-all grid grid-cols-1 md:grid-cols-12 items-stretch">
                    <div className="relative md:col-span-4 min-h-[144px] overflow-hidden bg-gradient-to-br from-[#041562] via-[#0B2C78] to-[#11468F] p-5 flex flex-col justify-between text-[#FFFFFF]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 240 160"
                        className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-48 opacity-20"
                        fill="none"
                      >
                        <circle cx="170" cy="95" r="72" stroke="#FFFFFF" strokeWidth="1.5" />
                        <circle cx="170" cy="95" r="46" stroke="#FFFFFF" strokeWidth="1.5" />
                        <path d="M55 160 L145 45 L220 120" stroke="#FFFFFF" strokeWidth="1.5" />
                      </svg>
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="h-9 w-9 rounded-xl bg-[#FFFFFF]/12 border border-[#FFFFFF]/20 text-[#FFFFFF] flex items-center justify-center shrink-0">
                          <Compass className="h-4 w-4" />
                        </span>
                        {showNew && (
                          <span className="inline-flex items-center rounded-md bg-[#DA1212] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                            New
                          </span>
                        )}
                      </div>
                      <div className="relative z-10 space-y-0.5 pt-6">
                        <p className="text-[11px] font-medium text-[#FFFFFF]/75 truncate">
                          {content.categoryName ?? 'Learning Module'}
                        </p>
                        <p className="font-display text-sm font-semibold text-[#FFFFFF]">
                          {formatTierLabel(content.learningTier)}
                        </p>
                      </div>
                    </div>

                    <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                          <span className="font-semibold text-[#11468F]">Featured Module</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDate(content.publishedAt)}</span>
                          {formatDurationMinutes(content.estimatedMinutes) && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{formatDurationMinutes(content.estimatedMinutes)}</span>
                            </>
                          )}
                          {content.code && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px] text-slate-400">
                                {content.code}
                              </span>
                            </>
                          )}
                        </div>
                        <h4 className="font-display text-lg sm:text-xl font-bold text-[#041562] leading-snug tracking-tight group-hover:text-[#11468F] transition-colors">
                          {content.title}
                        </h4>
                        {content.summary && (
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 max-w-xl">
                            {content.summary}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-slate-100">
                        <span className="text-xs text-slate-500">
                          Ready to explore in your catalog
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => onOpenModule(content.moduleId)}
                          className="bg-[#041562] text-[#FFFFFF] hover:bg-[#11468F] shrink-0"
                        >
                          <span>View Module</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })()
            ) : (
              <div
                className={
                  newContentItems.length === 2
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                    : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
                }
              >
                {newContentItems.map((content, idx) => {
                  const showNew = isPublishedRecently(content.publishedAt);
                  return (
                    <article
                      key={content.moduleId}
                      className="group rounded-xl border border-slate-200/80 bg-[#FFFFFF] overflow-hidden shadow-[0_1px_4px_rgba(4,21,98,0.03)] hover:border-[#11468F]/35 hover:shadow-[0_8px_24px_-10px_rgba(4,21,98,0.12)] transition-all flex flex-col"
                    >
                      <ModuleCoverBand
                        tier={content.learningTier}
                        category={content.categoryName}
                        index={idx + 1}
                        isNew={showNew}
                      />
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                        <div className="space-y-1.5">
                          <h4 className="font-display text-sm font-semibold text-[#041562] leading-snug line-clamp-2 group-hover:text-[#11468F] transition-colors">
                            {content.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 tabular-nums">
                            <span>{formatShortDate(content.publishedAt)}</span>
                            {formatDurationMinutes(content.estimatedMinutes) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{formatDurationMinutes(content.estimatedMinutes)}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenModule(content.moduleId)}
                          className="inline-flex items-center justify-between w-full pt-2.5 border-t border-slate-100 text-xs font-semibold text-[#11468F] hover:text-[#041562] transition-colors cursor-pointer"
                        >
                          <span>View Module</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (~35%): Notification Preview, Weekly Consistency, Milestone */}
        <aside className="lg:col-span-4 space-y-6 min-w-0">
          {/* 6. Notification Preview */}
          <section
            aria-label="Notification preview"
            className="rounded-2xl border border-slate-200/80 bg-[#FFFFFF] shadow-[0_1px_4px_rgba(4,21,98,0.03)] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-display text-sm font-bold text-[#041562]">
                  Notifications
                </h3>
                {snapshot.unreadNotifications > 0 && (
                  <span className="inline-flex items-center justify-center rounded-md bg-[#DA1212]/[0.08] px-1.5 py-0.5 text-[11px] font-semibold text-[#DA1212] tabular-nums">
                    {snapshot.unreadNotifications} new
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-xs font-semibold text-[#11468F] hover:text-[#041562] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View all
              </button>
            </div>

            {previewNotifications.length === 0 ? (
              <div className="px-5 py-6 flex items-center gap-3">
                <span className="h-8 w-8 rounded-lg bg-[#11468F]/[0.06] text-[#11468F] flex items-center justify-center shrink-0">
                  <Bell className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#041562]">No notifications yet</p>
                  <p className="text-[11px] text-slate-500">
                    Updates and reminders will appear here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {previewNotifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate('notifications')}
                    className={`w-full text-left px-5 py-3.5 flex items-start gap-3 transition-colors hover:bg-slate-50/80 cursor-pointer ${
                      !item.isRead ? 'bg-[#11468F]/[0.025]' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                        item.isRead ? 'bg-slate-200' : 'bg-[#DA1212]'
                      }`}
                      aria-label={item.isRead ? 'Read' : 'Unread'}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="font-medium text-[#11468F] truncate">
                          {item.category}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatShortDate(item.createdAt)}
                        </span>
                      </div>
                      <p
                        className={`text-xs leading-snug line-clamp-1 ${
                          item.isRead
                            ? 'font-medium text-slate-700'
                            : 'font-semibold text-[#041562]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{item.body}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 7. Weekly Consistency / Learning Streak */}
          <section
            aria-label="Weekly consistency"
            className="rounded-2xl border border-slate-200/80 bg-[#FFFFFF] p-5 shadow-[0_1px_4px_rgba(4,21,98,0.03)] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#041562]">
                  Weekly Consistency
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Qualifying learning activity per week
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] font-semibold text-[#11468F] tabular-nums">
                  Best: {gamification.streak.longestStreakWeeks} wk
                </p>
                <p className="text-[11px] text-slate-400">8-week view</p>
              </div>
            </div>

            <div className="grid grid-cols-8 gap-1.5 pt-0.5">
              {gamification.streak.recentWeeks.map((week) => (
                <div key={week.isoWeek} className="flex flex-col items-center gap-1.5 min-w-0">
                  <div
                    className={`w-full aspect-square rounded-lg border flex items-center justify-center text-xs font-semibold tabular-nums transition-colors ${
                      week.active
                        ? 'bg-[#11468F] border-[#11468F] text-[#FFFFFF] shadow-[0_2px_6px_-2px_rgba(17,70,143,0.45)]'
                        : 'bg-[#041562]/[0.03] border-slate-200/80 text-slate-500'
                    }`}
                    title={`${week.week}: ${week.activities} qualifying ${week.activities === 1 ? 'activity' : 'activities'}`}
                    aria-label={`${week.week}: ${week.activities} qualifying ${week.activities === 1 ? 'activity' : 'activities'}`}
                  >
                    {week.activities}
                  </div>
                  <span className="text-[11px] font-medium text-slate-600 tabular-nums leading-none">
                    {week.week}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2.5 text-[11px] text-slate-500 border-t border-slate-100">
              <Calendar className="h-3.5 w-3.5 text-[#11468F] shrink-0" />
              <span>
                {activeWeeks === 0
                  ? 'Complete one learning activity this week to start your streak.'
                  : 'Complete at least one activity each week to keep your momentum.'}
              </span>
            </div>
          </section>

          {/* 8. Milestone / Achievement Summary */}
          <section
            aria-label="Milestone summary"
            className="rounded-2xl border border-slate-200/80 bg-[#FFFFFF] p-5 shadow-[0_1px_4px_rgba(4,21,98,0.03)] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#041562]">
                  Milestone Summary
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Your current XP and learning level
                </p>
              </div>
              <span className="h-9 w-9 rounded-lg bg-[#041562]/[0.06] text-[#041562] flex items-center justify-center shrink-0">
                <Award className="h-4 w-4" />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-[#041562]/[0.03] px-3.5 py-3">
                <p className="text-[11px] font-medium text-slate-500">Total XP</p>
                <p className="mt-0.5 font-display text-xl font-bold text-[#041562] tabular-nums">
                  {gamification.totalXp}
                </p>
              </div>
              <div className="rounded-xl bg-[#11468F]/[0.04] px-3.5 py-3">
                <p className="text-[11px] font-medium text-slate-500">Completed Modules</p>
                <p className="mt-0.5 font-display text-xl font-bold text-[#041562] tabular-nums">
                  {snapshot.completedTotal}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#041562]">Level Progression</span>
                {gamification.level.configured && gamification.level.current ? (
                  gamification.level.next?.minXp != null ? (
                    <span className="text-slate-500 tabular-nums">
                      Next: {gamification.level.next.minXp} XP
                    </span>
                  ) : null
                ) : (
                  <span className="text-[11px] font-medium text-[#11468F]">Upcoming</span>
                )}
              </div>

              {gamification.level.configured && gamification.level.current ? (
                <div className="space-y-2">
                  <p className="text-xs text-slate-600">
                    Level {gamification.level.current.levelNumber} ·{' '}
                    {gamification.level.current.title}
                  </p>
                  {levelSpanPercent !== null && (
                    <div
                      role="progressbar"
                      aria-valuenow={levelSpanPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progress to next level"
                      className="h-2 w-full overflow-hidden rounded-full bg-[#041562]/[0.07]"
                    >
                      <div
                        className="h-full rounded-full bg-[#041562] transition-all duration-300"
                        style={{ width: `${levelSpanPercent}%` }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-full bg-[#041562]/[0.06]"
                  >
                    <div className="h-full w-1/4 rounded-full bg-[#11468F]/20" />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Your XP and completed modules are tracked automatically. Level badges and
                    milestones will appear here once available.
                  </p>
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate('my-learning')}
              className="w-full justify-between border-slate-200 bg-[#FFFFFF] text-[#041562] hover:border-[#11468F] hover:bg-[#11468F]/[0.05] hover:text-[#11468F]"
            >
              <span>View My Learning</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </section>
        </aside>
      </div>
    </div>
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

  const loadModules = useCallback(async () => {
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
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load published learning modules.');
      }
      setModules((data.modules ?? []) as CatalogModuleItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load learning catalog.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, levelFilter, navigationFilter, query, tierFilter]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void loadModules();
    }, 180);
    return () => window.clearTimeout(handle);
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
