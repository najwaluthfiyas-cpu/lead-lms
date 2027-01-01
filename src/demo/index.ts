import { levels } from './levels';
import { adminResponse } from './admin';
import { demoRole } from '../lib/demoAdmin';
import { companionExamples } from './companion';
import { interests, interestResponse } from './interests';
import { submit } from './submit';
import { historyFor, learnerStreak } from './progress';
import { communityResponse, learnerNotifications } from './community';
import { catalogResponse, materials, modules, recentResources } from './catalog';
import { LEARNING_TIER_LABELS, type AuthUserProfile, type EmployeeHomeDashboardData, type MyLearningRecordItem } from '../shared/types';

const now = new Date().toISOString();
const user: AuthUserProfile = {
  id: -1, uid: 'demo', fullName: 'Nara Langit (Sample)', email: 'contoh@example.invalid',
  avatarUrl: null, department: 'Operations', jobTitle: 'Analyst', employeeCode: 'DEMO',
  isActive: true, lastLoginAt: now, createdAt: now, primaryRole: 'employee',
  roles: ['employee'],
};

export function achievements(completed: { baseXp: number }[]) {
  const totalXp = completed.reduce((sum, m) => sum + m.baseXp, 0);
  const current = levels.filter(level => level.minXp <= totalXp).at(-1)!;
  const next = levels[current.levelNumber] ?? null;
  return { totalXp, level: { configured: true, configuredCount: levels.length, status: 'active' as const,
    current: { ...current, maxXp: next ? next.minXp - 1 : null }, next } };
}

export function learningRecord() {
  const completed = modules.filter(m => m.enrollment.status === 'completed');
  const active = modules.filter(m => m.enrollment.status === 'in_progress');
  const { totalXp, level } = achievements(completed);
  const streak = learnerStreak();
  const notifications = learnerNotifications();
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const [first, second] = modules;
  const dashboard: Omit<EmployeeHomeDashboardData, 'dataSource'> & { dataSource: 'demo' } = {
    userId: user.id, dataSource: 'demo', fetchedAt: now,
    snapshot: {
      activeModules: active.length, completedThisQuarter: completed.length,
      completedTotal: completed.length, unreadNotifications: unreadCount,
      averageProgressPercent: active.length
        ? active.reduce((sum, m) => sum + m.enrollment.progressPercent, 0) / active.length : null,
    },
    gamification: {
      totalXp, xpRules: [], streak,
      level,
    },
    continueLearning: active.map(m => ({
      ...m, moduleId: m.id, requiredStagesCount: m.stageCount,
      completedStagesCount: historyFor(m.id, m.stageCount).done.size,
      progressPercent: m.enrollment.progressPercent, lastAccessedAt: m.enrollment.lastAccessedAt,
      worksheetSubmitted: false, evaluationPassed: false,
    })),
    recommendedLearning: first.enrollment.status === 'not_started'
      ? [{ ...first, moduleId: first.id, reason: 'Start by identifying trends in weekly data.' }] : [],
    recommendedResources: materials.filter(item => item.topics.includes('Grafik')).slice(0, 2).map(item => ({
      resourceId: item.id, title: item.title, description: item.description, categoryName: item.categoryName,
      resourceTypeName: item.resourceTypeName, contentFormat: item.contentFormat, topics: item.topics,
      reason: item.id === 22 ? 'Practice charting weekly data.'
        : 'Learn when to use a chart instead of a table.',
    })),
    hasSavedInterests: interests().length > 0, newLearningContent: [{ ...second, moduleId: second.id }],
    notifications: { unreadCount, items: notifications.slice(0, 3) },
  };
  const summary = {
    userId: user.id, totalXp, completedModules: completed.length, inProgressModules: active.length,
    dataSource: 'demo', streak,
    recentXpTransactions: completed.map(m => ({
      id: m.id, transactionType: 'module_completion', xpDelta: m.baseXp,
      reason: m.title, awardedAt: m.enrollment.completedAt,
    })),
  };
  return { dashboard, summary };
}

// Project the same completed stages onto the existing My Learning table.
function myLearning(status: string | null) {
  const records = modules.filter(m => m.enrollment.status !== 'not_started').map((m): MyLearningRecordItem => {
    const { done, startedAt, quiz } = historyFor(m.id, m.stageCount);
    const completed = m.enrollment.status === 'completed';
    return {
      ...m, ...m.enrollment, moduleId: m.id, startedAt,
      completedStagesCount: done.size, requiredStagesCount: m.stageCount,
      worksheetStatus: 'none', worksheetUpdatedAt: null,
      hasEvaluationStage: m.requiresMandatoryEvaluation, evaluationAttemptsCount: quiz?.attempt.id ?? 0,
      evaluationPassed: completed && m.requiresMandatoryEvaluation,
      latestEvaluationScore: quiz?.attempt.scorePercent ?? null, latestEvaluationAt: quiz?.attempt.attemptedAt ?? null,
      awardedXp: completed ? m.baseXp : 0, eligibleBaseXp: m.baseXp,
    };
  });
  const completed = records.filter(r => r.status === 'completed');
  const distribution = (['light', 'standard', 'extended'] as const).map((tier, i) => {
    const count = completed.filter(r => r.learningTier === tier).length;
    return {
      tier, label: LEARNING_TIER_LABELS[tier], baseXp: modules.find(m => m.learningTier === tier)!.baseXp,
      completedModules: count, sharePercent: completed.length ? Math.round(100 * count / completed.length) : 0,
      color: ['var(--input)', 'var(--accent)', 'var(--primary)'][i],
    };
  });
  return {
    userId: user.id, dataSource: 'demo', fetchedAt: now, distribution,
    counts: { totalEnrolled: records.length, inProgress: records.length - completed.length,
      completed: completed.length, worksheetsSubmitted: 0,
      evaluationsAttempted: records.filter(r => r.evaluationAttemptsCount > 0).length },
    records: records.filter(r => status !== 'completed' && status !== 'in_progress' || r.status === status),
  };
}

export function demoFetch(input: string, init: RequestInit): Response {
  const url = new URL(input, window.location.origin);
  const method = init.method?.toUpperCase() ?? 'GET';
  if (url.pathname === '/api/auth/methods' && method === 'GET') return Response.json({ samplePassword: false });
  if (url.pathname === '/api/auth/initial-password') {
    return Response.json({ error: 'Password changes are unavailable in the demo.', code: 'PASSWORD_CHANGE_FAILED' }, { status: 403 });
  }
  if (url.pathname === '/api/profile' && method === 'PATCH') return Response.json({ error: 'Employee identity is read-only.' }, { status: 403 });
  if (url.pathname.startsWith('/api/admin/')) return adminResponse(url, method, init.body);
  if (demoRole() !== 'employee' && (
    url.pathname.startsWith('/api/employee/') || url.pathname.startsWith('/api/community/') ||
    url.pathname.startsWith('/api/learning/modules/') || url.pathname.endsWith('/bookmark')
  )) return Response.json({ error: 'Employee only.' }, { status: 403 });
  if (method === 'GET') {
    if (url.pathname === '/api/demo/companion') return Response.json(companionExamples());
    if (url.pathname === '/api/auth/me') return Response.json({ user: { ...user, hasAssignedTeam: false, primaryRole: demoRole(), roles: [demoRole()] } });
    if (url.pathname === '/api/employee/home-dashboard') {
      return Response.json({ dashboard: learningRecord().dashboard });
    }
    if (url.pathname === '/api/employee/learning-summary') {
      return Response.json({ summary: learningRecord().summary });
    }
    if (url.pathname === '/api/employee/my-learning') {
      return Response.json({ myLearning: myLearning(url.searchParams.get('status')) });
    }
    if (url.pathname === '/api/reference/gamification') return Response.json({ rules: [] });
    if (url.pathname === '/api/employee/knowledge-personal') {
      const savedResources = materials.filter(m => m.isBookmarked).map(m => ({ ...m, resourceId: m.id }));
      return Response.json({ knowledgePersonal: { userId: user.id, fetchedAt: now, savedResources, accessHistory: recentResources(), dataSource: 'demo' } });
    }
  }
  if (url.pathname === '/api/employee/learning-interests' && (method === 'GET' || method === 'PUT')) {
    return interestResponse(method, init.body);
  }
  const route = url.pathname.match(/^\/api\/learning\/modules\/(\d+)\/(.+)$/);
  if (route && (route[2] === 'position' ? method === 'PUT' : method === 'POST')) {
    const item = modules.find(m => m.id === Number(route[1]));
    if (!item) return Response.json({ error: 'Module not found. Choose another module.' }, { status: 404 });
    return submit(item, route[2], init.body);
  }
  const community = communityResponse(url, method, user, init);
  if (community) return community;
  const catalog = catalogResponse(url, method);
  if (catalog) return catalog;
  const error = 'No demo data available. Return to Home.';
  console.warn(error, method, input);
  return Response.json({ error }, { status: 501 });
}
