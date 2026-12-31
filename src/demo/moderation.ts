import type { AdminCommunityReportItem } from '../shared/types';

const createdAt = new Date().toISOString();
const author = { authorName: 'Sora (Sample)', authorEmail: 'sora@example.invalid',
  status: 'active' as const, moderationReason: null, moderatedAt: null, createdAt };
const reports: AdminCommunityReportItem[] = ['post', 'comment'].map((type, i) => ({
  id: i + 1, targetType: i ? 'comment' : 'post', postId: 101, commentId: i ? 102 : null,
  reason: i ? 'Off-topic reply' : 'Duplicate discussion', details: null, status: 'open',
  createdAt, reviewedAt: null, resolutionNote: null, reviewer: null,
  reporter: { id: 11, fullName: 'Mika (Sample)', email: 'mika@example.invalid' },
  targetPost: type === 'post' ? { id: 101, ...author, postType: 'discussion',
    title: 'Reading weekly trends', body: 'Which chart would you choose for four weeks of data?' } : null,
  targetComment: type === 'comment' ? { id: 102, ...author, postId: 101, body: 'Who has the meeting notes?' } : null,
}));

export function pendingReports() {
  return reports.filter(r => r.status === 'open').length;
}

export function moderationResponse(url: URL, method: string, body: RequestInit['body']) {
  const status = url.searchParams.get('status');
  if (method === 'GET' && url.pathname === '/api/admin/community/reports') {
    return Response.json({ reports: reports.filter(r => status === 'all' || r.status === (status ?? 'open')) });
  }
  const invalid = () => Response.json({ error: 'Check the action and try again.' }, { status: 400 });
  if (method !== 'POST' || typeof body !== 'string') return invalid();
  let input;
  try { input = JSON.parse(body); } catch { return invalid(); }
  const resolve = url.pathname.match(/^\/api\/admin\/community\/reports\/(\d+)\/resolve$/);
  if (resolve && ['action_taken', 'dismissed'].includes(input?.status)) {
    const report = reports.find(r => r.id === Number(resolve[1]));
    if (!report || (report.status !== 'open' && report.status !== input.status)) return invalid();
    if (report.status === 'open') {
      report.status = input.status;
      report.reviewedAt = new Date().toISOString();
      report.reviewer = { id: -1, fullName: 'Nara (Sample)', email: 'contoh@example.invalid' };
      report.resolutionNote = typeof input.resolutionNote === 'string' ? input.resolutionNote : null;
    }
    return Response.json({ report });
  }
  const match = url.pathname.match(/^\/api\/admin\/community\/(posts|comments)\/(\d+)\/moderate$/);
  if (!match || !['active', 'hidden', 'removed'].includes(input?.status)) return invalid();
  const target = reports.map(r => match[1] === 'posts' ? r.targetPost : r.targetComment)
    .find(item => item?.id === Number(match[2]));
  if (!target) return invalid();
  target.status = input.status;
  target.moderationReason = typeof input.reason === 'string' ? input.reason : null;
  target.moderatedAt = new Date().toISOString();
  return Response.json({ [match[1] === 'posts' ? 'post' : 'comment']: target });
}
