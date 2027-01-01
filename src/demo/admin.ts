import { peopleSnapshot } from './registry';
import { levels } from '../shared/levels';
import { materials, modules } from './catalog';
import { LEARNING_TIER_LABELS } from '../shared/types';
import { authoringResponse } from './authoring';
import { moderationResponse, pendingReports } from './moderation';
import { demoRole, type AcademySample, type Cohort } from '../lib/demoAdmin';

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

function academySample(): Omit<AcademySample, 'registry'> {
  return {
    cohorts, pending: pendingReports(), levels,
    tiers: (['light', 'standard', 'extended'] as const).map(key => ({
      tier: LEARNING_TIER_LABELS[key], xp: modules.find(m => m.learningTier === key)!.baseXp,
    })),
    messages: [
      ['Learning Reminder', 'Continue your unfinished module.'],
      ['To Learn Reminder', 'Review the modules in your saved queue.'],
      ['Weekly Consistency', 'Finish one learning activity this week to keep your streak.'],
      ['Milestone', 'Review your latest learning milestone.'],
      ['Achievement Notification', 'Check your new achievement in My Learning.'],
      ['New Learning Content', 'Explore a new module on report writing.'],
      ['Community Interaction', 'Your discussion has a new reply.'],
      ['Learning Reinforcement', 'Think of one way to apply your last lesson.'],
      ['Reward Notification', 'Review your eligibility for a learning reward.'],
    ],
    resources: materials.map(item => ({
      id: item.id, title: item.title, type: item.resourceTypeName ?? 'Uncategorized', category: item.categoryName ?? '',
    })),
  };
}

export function adminResponse(url: URL, method: string, body: RequestInit['body']) {
  const role = demoRole();
  if (role === 'employee') return Response.json({ error: 'Staff only.' }, { status: 403 });
  if (method === 'GET' && url.pathname === '/api/admin/overview') {
    const sample = role === 'learning_academy' ? { ...academySample(), ...peopleSnapshot() } : peopleSnapshot();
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
