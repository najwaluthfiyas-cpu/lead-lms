import { catalogResponse, materials } from './catalog';
import type { AuthUserProfile, EmployeeHomeDashboardData } from '../shared/types';

const now = new Date().toISOString();
const user: AuthUserProfile = {
  id: -1, uid: 'demo', fullName: 'Nara Langit (Contoh)', email: 'contoh@example.invalid',
  avatarUrl: null, department: 'Operasional', jobTitle: 'Analis', employeeCode: 'DEMO',
  isActive: true, lastLoginAt: now, createdAt: now, primaryRole: 'employee',
  roles: ['employee', 'system_admin'],
};

const current = {
  moduleId: 1, code: 'M01', title: 'Contoh Membaca Grafik', summary: 'Kenali tren dari data mingguan.',
  categoryName: 'Supporting Technical Skills', learningTier: 'standard', estimatedMinutes: 20, baseXp: 100,
} as const;
const next = {
  ...current, moduleId: 2, code: 'M02', title: 'Contoh Menyusun Laporan',
  summary: 'Ubah hasil analisis menjadi laporan singkat.', categoryName: 'Soft Skills',
};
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
  continueLearning: [{ ...current, progressPercent: 50, completedStagesCount: 2, requiredStagesCount: 4,
    requiresWorksheet: false, worksheetSubmitted: false, requiresMandatoryEvaluation: false,
    evaluationPassed: false, lastAccessedAt: now }],
  recommendedLearning: [{ ...next, reason: 'Lanjutan dari membaca grafik' }],
  recommendedResources: materials.filter(item => item.topics.includes('Grafik')).slice(0, 1).map(item => ({
    resourceId: item.id, title: item.title, description: item.description, categoryName: item.categoryName,
    resourceTypeName: item.resourceTypeName, contentFormat: item.contentFormat,
    topics: item.topics, reason: 'Sesuai modul aktif',
  })),
  hasSavedInterests: true, newLearningContent: [{ ...next, publishedAt: now }],
  notifications: { unreadCount: 1, items: [{ id: 1, title: 'Contoh Modul Baru',
    body: next.title, category: 'learning', deliveryMechanism: 'in_app', isRead: false,
    relatedModuleId: 2, createdAt: now }] },
};

export function demoFetch(input: string, init: RequestInit): Response {
  const url = new URL(input, window.location.origin);
  const method = init.method?.toUpperCase() ?? 'GET';
  if (method === 'GET') {
    if (url.pathname === '/api/auth/me') return Response.json({ user });
    if (url.pathname === '/api/employee/home-dashboard') return Response.json({ dashboard });
  }
  const catalog = catalogResponse(url, method);
  if (catalog) return catalog;
  const error = 'Data contoh untuk bagian ini belum dibuat';
  console.warn(error, method, input);
  return Response.json({ error }, { status: 501 });
}
