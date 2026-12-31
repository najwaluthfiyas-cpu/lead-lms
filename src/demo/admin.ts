import { levels } from './levels';
import { materials, modules } from './catalog';
import { LEARNING_TIER_LABELS } from '../shared/types';
import { authoringResponse } from './authoring';
import { moderationResponse, pendingReports } from './moderation';
import { demoRole, type AcademySample, type Cohort, type SystemSample } from '../lib/demoAdmin';

const cohorts: Record<string, Cohort[]> = {
  'November 2026': [
    { module: 'Chart reading', enrolled: 24, started: 21, assessed: 18, passed: 15, completed: 14 },
    { module: 'Report writing', enrolled: 20, started: 16, assessed: 12, passed: 9, completed: 9 },
    { module: 'Time management', enrolled: 18, started: 8, assessed: 0, passed: 0, completed: 6 },
  ],
  'October 2026': [
    { module: 'Chart reading', enrolled: 20, started: 16, assessed: 14, passed: 8, completed: 7 },
    { module: 'Report writing', enrolled: 16, started: 12, assessed: 9, passed: 7, completed: 5 },
    { module: 'Time management', enrolled: 25, started: 23, assessed: 0, passed: 0, completed: 18 },
  ],
};

function academySample(): AcademySample {
  return {
    cohorts, pending: pendingReports(), levels,
    tiers: (['light', 'standard', 'extended'] as const).map(key => ({
      tier: LEARNING_TIER_LABELS[key], xp: modules.find(m => m.learningTier === key)!.baseXp,
    })),
    messages: [
      ['New module', 'Explore the new report writing module.'],
      ['Resume learning', 'Continue where you left off in chart reading.'],
      ['Module completed', 'Check your updated progress in My Learning.'],
      ['Community update', 'Your discussion has a new reply.'],
    ],
    resources: materials.map(item => ({
      id: item.id, title: item.title, type: item.resourceTypeName ?? 'Uncategorized', category: item.categoryName ?? '',
    })),
  };
}

function systemSample(): SystemSample {
  return { users: [
    { id: 11, employeeCode: 'EX-11', fullName: 'Mika Awan (Contoh)', roles: ['employee'], isActive: true,
      completedModules: 2, inProgressModules: 1, totalXp: 150 },
    { id: 12, employeeCode: 'EX-12', fullName: 'Laras Pagi (Contoh)', roles: ['employee'], isActive: false,
      completedModules: 0, inProgressModules: 1, totalXp: 0 },
    { id: 13, employeeCode: 'EX-13', fullName: 'Sora Senja (Contoh)', roles: ['learning_academy'], isActive: true,
      completedModules: 0, inProgressModules: 0, totalXp: 0 },
    { id: 14, employeeCode: 'EX-14', fullName: 'Banyu Reka (Contoh)', roles: ['system_admin'], isActive: true,
      completedModules: 0, inProgressModules: 0, totalXp: 0 },
  ] };
}

export function adminResponse(url: URL, method: string, body: RequestInit['body']) {
  const role = demoRole();
  if (role === 'employee') return Response.json({ error: 'Staff only.' }, { status: 403 });
  if (method === 'GET' && url.pathname === '/api/admin/overview') {
    const sample = role === 'learning_academy' ? academySample() : systemSample();
    return Response.json({ sample });
  }
  if (role === 'learning_academy' && url.pathname.startsWith('/api/admin/modules')) {
    return authoringResponse(url, method, body);
  }
  if (role === 'learning_academy' && url.pathname.startsWith('/api/admin/community/')) {
    return moderationResponse(url, method, body);
  }
  return Response.json({ error: 'Unavailable in this demo.' }, { status: 403 });
}
