import { authoringResponse } from './authoring';
import { moderationResponse, pendingReports } from './moderation';
import { demoRole, type Cohort } from '../lib/demoAdmin';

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

export function adminResponse(url: URL, method: string, body: RequestInit['body']) {
  const role = demoRole();
  if (role === 'employee') return Response.json({ error: 'Staff only.' }, { status: 403 });
  if (method === 'GET' && url.pathname === '/api/admin/overview') {
    const sample = role === 'learning_academy' ? { cohorts, pending: pendingReports() } : {};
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
