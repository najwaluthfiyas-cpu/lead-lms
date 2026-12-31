import { interests } from './interests';
import { demoLearner, type DemoLearner } from '../lib/demoLearner';
import { COMMUNITY_REPORT_REASONS } from '../shared/types';
import type { AuthUserProfile, CommunityCommentItem, CommunityPostItem, HomeNotificationItem } from '../shared/types';
import { categories } from './catalog';

const since = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString();
const conversations = [
  ['Mika Awan', 'Choosing a chart', 'When would you use bars instead of lines for a four-week summary? I want to show change without hiding a dip.'],
  ['Laras Pagi', 'Summarizing reports', 'I put the decision in the first paragraph. How do you organize supporting figures?'],
  ['Banyu Reka', 'Duplicate rows', 'Two rows can have the same name but different codes. Which columns do you check for duplicates?'],
  ['Sora Senja', 'Closing a meeting', 'We spend two minutes reviewing decisions. How do you make sure every task has an owner?'],
  ['Ranu Bintang', 'Chart labels', 'I put units on the axis. When should each point also show a value?'],
  ['Mika Awan', 'Requesting feedback', 'I get more specific feedback by asking about one part of a draft. What questions help you?'],
  ['Sora Senja', 'Slide contrast', 'Our projected chart is hard to read. How can we distinguish two series without relying on color?'],
  ['Laras Pagi', 'Focus time', 'I moved recurring meetings to the afternoon. When do you schedule focused work?'],
];

export const posts: CommunityPostItem[] = conversations.map(([name, title, body], i) => {
  const category = categories[i % 2];
  const createdAt = since(i * 3 + 1);
  return {
    id: i + 1, postType: 'discussion', title: 'Sample · ' + title, body,
    categoryId: category.id, categoryName: category.name,
    author: { id: conversations.findIndex(row => row[0] === name) + 1, fullName: name + ' (Sample)',
      avatarUrl: null, jobTitle: null, department: null },
    sharedResource: null, sharedModule: null, sharedModuleId: null, sharedResourceId: null,
    likeCount: 0, commentCount: 0, shareCount: 0, likedByMe: false, savedByMe: false,
    relevanceScore: 0, createdAt, updatedAt: createdAt,
  };
});

const messages = [
  ['New module', 'Writing Reports is available. Turn three numbers into an action plan.'],
  ['Continue learning', 'You finished three stages of Reading Charts. Next, put the steps in order.'],
  ['Module complete', 'You completed Time Management and earned 100 XP.'],
  ['New discussion', 'Share how you end a meeting with clear next steps.'],
  ['New guide', 'Learn to create a chart from a table in Knowledge Hub.'],
  ['Communication practice', 'Explore listening techniques in Knowledge Hub.'],
  ['Featured template', 'Use a meeting template to record decisions and deadlines.'],
  ['Featured reading', 'Learn why data quality checks matter before reporting.'],
  ['New FAQ', 'Keep column headers visible as you scroll.'],
  ['Welcome', 'Choose a module in Explore Learning that fits your goals.'],
];
const destinations: HomeNotificationItem['destination'][] = [
  undefined, undefined, undefined, { type: 'post', id: 4 },
  ...[22, 2, 45, 44, 10].map(id => ({ type: 'resource' as const, id })), { type: 'explore' },
];

export const notifications: HomeNotificationItem[] = messages.map(([title, body], i) => ({
  id: i + 1, title: 'Sample · ' + title, body, category: 'learning', deliveryMechanism: 'in_app',
  isRead: i !== 0, relatedModuleId: [2, 1, 3][i] ?? null, destination: destinations[i],
  createdAt: since([0, 1, 4, 24, 36, 48, 72, 192, 240, 336][i]),
}));

const inboxes = new Map<DemoLearner, HomeNotificationItem[]>();

export function learnerNotifications() {
  const existing = inboxes.get(demoLearner);
  if (existing) return existing;
  const inbox = notifications.filter(n => {
    if (n.id === 2) return demoLearner === 'learning';
    if (n.id === 3) return demoLearner !== 'new';
    return true;
  }).map(item => ({ ...item }));
  inboxes.set(demoLearner, inbox);
  return inbox;
}

interface DiscussionState {
  feed: CommunityPostItem[];
  replies: Map<number, CommunityCommentItem[]>;
  receipts: Map<string, { request: string; result: string }>;
}

const discussions = new Map<DemoLearner, DiscussionState>();
let nextPostId = posts.length + 1;
let nextCommentId = 1;
let nextReportId = 1;

function discussionState(): DiscussionState {
  if (!discussions.has(demoLearner)) {
    discussions.set(demoLearner, {
      feed: posts.map(post => ({ ...post })), replies: new Map(), receipts: new Map(),
    });
  }
  return discussions.get(demoLearner)!;
}

function publish(state: DiscussionState, user: AuthUserProfile, postId: number | null | 'report', init: RequestInit) {
  const fail = (error: string, status = 400) => Response.json({ error }, { status });
  const key = new Headers(init.headers).get('Idempotency-Key');
  if (!key || typeof init.body !== 'string') return fail('Incomplete request. Try again.');
  const request = JSON.stringify([postId, init.body]);
  const previous = state.receipts.get(key);
  if (previous && previous.request !== request) return fail('The post changed. Review it and submit again.', 409);
  const respond = (result: string) => new Response(result, {
    status: 201, headers: { 'Content-Type': 'application/json' },
  });
  if (previous) return respond(previous.result);

  let input: Record<string, unknown>;
  try {
    input = JSON.parse(init.body);
  } catch {
    return fail('Check the post and try again.');
  }
  const body = typeof input?.body === 'string' ? input.body.trim() : '';
  const { id, fullName, avatarUrl, department, jobTitle } = user;
  const author = { id, fullName, avatarUrl, department, jobTitle };
  const now = new Date().toISOString();
  const common = { body, author, createdAt: now, updatedAt: now };
  let result: string;
  if (postId === 'report') {
    const { targetType, targetId, reason, details } = input ?? {};
    if ((targetType !== 'post' && targetType !== 'comment') ||
        typeof targetId !== 'number' || !Number.isSafeInteger(targetId) || targetId < 1 ||
        !COMMUNITY_REPORT_REASONS.some(item => item.label === reason) ||
        (details != null && (typeof details !== 'string' || details.trim().length > 1000))) {
      return fail('Check what you reported, the reason and the details.');
    }
    const found = targetType === 'post'
      ? state.feed.some(post => post.id === targetId)
      : [...state.replies.values()].some(items => items.some(reply => reply.id === targetId));
    if (!found) return fail('Post unavailable. Return to the feed.', 404);
    result = JSON.stringify({ report: {
      id: nextReportId++, targetType, targetId, reason, details, createdAt: now, status: 'pending',
    } });
  } else if (postId !== null) {
    const post = state.feed.find(item => item.id === postId);
    if (!post) return fail('Discussion unavailable. Return to the feed.', 404);
    if (!body || body.length > 2000) return fail('Enter a reply of 1–2,000 characters.');
    const comment = { ...common, id: nextCommentId++, postId };
    const replies = state.replies.get(postId) ?? [];
    replies.push(comment);
    state.replies.set(postId, replies);
    post.commentCount = replies.length;
    result = JSON.stringify({ comment });
  } else {
    if (body.length < 3 || body.length > 5000) return fail('Enter a message of 3–5,000 characters.');
    const { postType, categoryId, title } = input;
    if (postType !== 'discussion' && postType !== 'question') {
      return fail('Choose Discussion or Question for the demo.');
    }
    if (title != null && (typeof title !== 'string' || title.trim().length > 180)) {
      return fail('Use up to 180 characters in the title.');
    }
    const category = categories.find(item => item.id === categoryId);
    if (categoryId != null && !category) return fail('Choose an available category.');
    const post: CommunityPostItem = {
      ...common, id: nextPostId++, postType, title: typeof title === 'string' ? title.trim() || null : null,
      categoryId: category?.id ?? null, categoryName: category?.name ?? null,
      sharedResourceId: null, sharedResource: null, sharedModuleId: null, sharedModule: null,
      likeCount: 0, commentCount: 0, shareCount: 0, likedByMe: false, savedByMe: false, relevanceScore: 0,
    };
    state.feed.unshift(post);
    result = JSON.stringify({ post });
  }
  state.receipts.set(key, { request, result });
  return respond(result);
}

export function communityResponse(url: URL, method: string, user: AuthUserProfile, init: RequestInit) {
  const userId = user.id;
  const { pathname, searchParams } = url;
  const employeeOnly = pathname.startsWith('/api/community/') || pathname.startsWith('/api/employee/notifications');
  if (employeeOnly && (!user.isActive || !user.roles.includes('employee'))) {
    return Response.json({ error: 'Access denied. Check your role.' }, { status: 403 });
  }
  const notifications = learnerNotifications();
  const mark = pathname.match(/^\/api\/employee\/notifications\/(?:read-all|(\d+)\/read)$/);
  if (method === 'POST' && mark) {
    const targets = notifications.filter(n => !mark[1] || n.id === Number(mark[1]));
    if (!targets.length) return Response.json({ error: 'Message unavailable. Reload the inbox.' }, { status: 404 });
    targets.forEach(n => { n.isRead = true; });
    return Response.json({ ok: true });
  }
  if (method === 'POST' && pathname === '/api/community/reports') {
    return publish(discussionState(), user, 'report', init);
  }
  const reply = pathname.match(/^\/api\/community\/posts\/(\d+)\/comments$/);
  if (method === 'POST' && (pathname === '/api/community/posts' || reply)) {
    return publish(discussionState(), user, reply ? Number(reply[1]) : null, init);
  }
  const action = pathname.match(/^\/api\/community\/posts\/(\d+)\/(reaction|save)$/);
  if (action) {
    const reaction = action[2] === 'reaction';
    const enable = method === (reaction ? 'PUT' : 'POST');
    if (!enable && method !== 'DELETE') return Response.json({ error: 'Refresh and try again.' }, { status: 405 });
    const post = discussionState().feed.find(item => item.id === Number(action[1]));
    if (!post) return Response.json({ error: 'Discussion unavailable. Return to the feed.' }, { status: 404 });
    if (reaction) {
      post.likeCount += Number(enable) - Number(post.likedByMe);
      post.likedByMe = enable;
      return Response.json({ liked: enable, likeCount: post.likeCount });
    }
    post.savedByMe = enable;
    return Response.json({ saved: enable });
  }
  if (method !== 'GET') return;
  if (pathname === '/api/employee/notifications') {
    return Response.json({ notifications: { userId, items: notifications, dataSource: 'demo',
      unreadCount: notifications.filter(n => !n.isRead).length, fetchedAt: new Date().toISOString() } });
  }
  if (pathname === '/api/reference/notifications') return Response.json({ events: [] });
  if (pathname === '/api/community/posts') {
    const feed = discussionState().feed.filter(p => searchParams.get('saved') !== 'true' || p.savedByMe);
    if (searchParams.get('feed') === 'for_you') {
      const preferred = new Set(interests().map(item => item.categoryId));
      const ranked = feed.map(post => ({
        ...post, relevanceScore: Number(post.categoryId !== null && preferred.has(post.categoryId)),
      }));
      // Stable sort keeps the latest posts first within each group.
      return Response.json({ posts: ranked.sort((a, b) => b.relevanceScore - a.relevanceScore) });
    }
    return Response.json({ posts: feed });
  }
  const detail = pathname.match(/^\/api\/community\/posts\/(\d+)$/);
  if (detail) {
    const { feed, replies } = discussionState();
    const post = feed.find(p => p.id === Number(detail[1]));
    return post ? Response.json({ post: { ...post, comments: replies.get(post.id) ?? [] } })
      : Response.json({ error: 'Discussion unavailable. Return to the feed.' }, { status: 404 });
  }
}
