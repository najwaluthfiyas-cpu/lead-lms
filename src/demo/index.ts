import { communityResponse, notifications } from './community';
import { catalogResponse, categories, materials, modules } from './catalog';
import type { AuthUserProfile, EmployeeHomeDashboardData } from '../shared/types';

const now = new Date().toISOString();
const user: AuthUserProfile = {
  id: -1, uid: 'demo', fullName: 'Nara Langit (Contoh)', email: 'contoh@example.invalid',
  avatarUrl: null, department: 'Operasional', jobTitle: 'Analis', employeeCode: 'DEMO',
  isActive: true, lastLoginAt: now, createdAt: now, primaryRole: 'employee',
  roles: ['employee', 'system_admin'],
};

const [current, next] = modules.map(({ id, code, title, summary, categoryName, learningTier,
  estimatedMinutes, baseXp, stageCount, requiresMandatoryEvaluation, enrollment }) => ({
  moduleId: id, code, title, summary, categoryName, learningTier, estimatedMinutes, baseXp,
  requiredStagesCount: stageCount, requiresMandatoryEvaluation,
  progressPercent: enrollment.progressPercent,
  completedStagesCount: stageCount * enrollment.progressPercent / 100,
}));
const dashboard: Omit<EmployeeHomeDashboardData, 'dataSource'> & { dataSource: 'demo' } = {
  userId: user.id, dataSource: 'demo', fetchedAt: now,
  snapshot: { activeModules: 1, completedThisQuarter: 1, completedTotal: 1,
    averageProgressPercent: 50, unreadNotifications: 1 },
  gamification: {
    totalXp: 100, xpRules: [],
    level: { configured: true, configuredCount: 2, status: 'active',
      current: { levelNumber: 1, title: 'Pemula', minXp: 0, maxXp: 199 },
      next: { levelNumber: 2, title: 'Penjelajah', minXp: 200 } },
    streak: { currentStreakWeeks: 3, longestStreakWeeks: 3, totalActiveWeeks: 3,
      lastActiveIsoWeek: '2026-W53', recentWeeks: [51, 52, 53].map(week => ({
        week: String(week), isoWeek: '2026-W' + week, activities: 2, active: true,
      })) },
  },
  continueLearning: [{ ...current,
    requiresWorksheet: false, worksheetSubmitted: false,
    evaluationPassed: false, lastAccessedAt: now }],
  recommendedLearning: [{ ...next, reason: 'Lanjutan dari membaca grafik' }],
  recommendedResources: materials.filter(item => item.topics.includes('Grafik')).slice(0, 1).map(item => ({
    resourceId: item.id, title: item.title, description: item.description, categoryName: item.categoryName,
    resourceTypeName: item.resourceTypeName, contentFormat: item.contentFormat,
    topics: item.topics, reason: 'Sesuai modul aktif',
  })),
  hasSavedInterests: true, newLearningContent: [{ ...next, publishedAt: now }],
  notifications: { unreadCount: 1, items: notifications.slice(0, 3) },
};

export function demoFetch(input: string, init: RequestInit): Response {
  const url = new URL(input, window.location.origin);
  const method = init.method?.toUpperCase() ?? 'GET';
  if (method === 'GET') {
    if (url.pathname === '/api/auth/me') return Response.json({ user });
    if (url.pathname === '/api/employee/home-dashboard') {
      const count = notifications.filter(n => !n.isRead).length;
      dashboard.notifications.unreadCount = count;
      dashboard.snapshot.unreadNotifications = count;
      return Response.json({ dashboard });
    }
    if (url.pathname === '/api/employee/learning-summary') {
      return Response.json({ summary: { userId: user.id, totalXp: dashboard.gamification.totalXp,
        completedModules: 1, inProgressModules: 1, dataSource: 'demo',
        streak: { ...dashboard.gamification.streak, totalActiveWeeks: 3 },
        recentXpTransactions: [{ id: 1, transactionType: 'module_completion', xpDelta: modules[2].baseXp,
          reason: modules[2].title, awardedAt: modules[2].enrollment.completedAt }] } });
    }
    if (url.pathname === '/api/employee/learning-interests') {
      return Response.json({ options: { categories, topics: [] },
        savedInterests: [{ id: 1, interestType: 'category', categoryId: categories[0].id,
          topic: null, label: categories[0].name, createdAt: now }] });
    }
  }
  const community = communityResponse(url, method, user.id);
  if (community) return community;
  const catalog = catalogResponse(url, method);
  if (catalog) return catalog;
  const error = 'Data contoh untuk bagian ini belum dibuat';
  console.warn(error, method, input);
  return Response.json({ error }, { status: 501 });
}
