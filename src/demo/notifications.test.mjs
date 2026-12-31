import assert from 'node:assert/strict';
import test from 'node:test';
import { selectDemoLearner } from '../lib/demoLearner.ts';
import { demoFetch } from './index.ts';

globalThis.window = { location: { origin: 'https://localhost' } };

const inbox = '/api/employee/notifications';
const mark = path => demoFetch(inbox + path, { method: 'POST' });

async function checkInbox(learner, expected, xp) {
  selectDemoLearner(learner);
  const { notifications } = await demoFetch(inbox, {}).json();
  const { dashboard } = await demoFetch('/api/employee/home-dashboard', {}).json();
  assert.equal(notifications.items.filter(item => !item.isRead).length, expected, learner);
  assert.equal(notifications.unreadCount, expected);
  assert.equal(dashboard.notifications.unreadCount, expected);
  assert.equal(dashboard.snapshot.unreadNotifications, expected);
  assert.deepEqual(dashboard.notifications.items, notifications.items.slice(0, 3));
  assert.equal(dashboard.gamification.totalXp, xp);
}

test('read and read-all are idempotent and private to the active demo learner', async () => {
  await checkInbox('learning', 1, 100);
  for (let i = 0; i < 2; i++) {
    assert.equal(mark('/1/read').status, 200);
    await checkInbox('learning', 0, 100);
  }
  await checkInbox('new', 1, 0);
  assert.equal(mark('/2/read').status, 404);
  assert.equal(mark('/999/read').status, 404);
  await checkInbox('new', 1, 0);
  for (let i = 0; i < 2; i++) {
    assert.equal(mark('/read-all').status, 200);
    await checkInbox('new', 0, 0);
  }
  await checkInbox('finished', 1, 1250);
  await checkInbox('learning', 0, 100);
  await checkInbox('new', 0, 0);
});

test('calendar groups use local midnight and Monday, newest first across years', async () => {
  const { notificationGroups } = await import('../lib/notificationGroups.ts');
  const item = (day, hour = 0) => ({ createdAt: new Date(2026, 11, day, hour).toISOString() });
  const items = [item(27, 23), item(28), item(31), item(32), item(32, 9)];
  assert.deepEqual(notificationGroups(items, new Date(2027, 0, 1, 10)), [
    { label: 'Hari ini', items: [items[4], items[3]] },
    { label: 'Minggu ini', items: [items[2], items[1]] },
    { label: 'Lebih lama', items: [items[0]] },
  ]);
  assert.deepEqual(notificationGroups(items.slice(0, 2), new Date(2026, 11, 28)).map(g => g.label),
    ['Hari ini', 'Lebih lama']);
  assert.deepEqual(notificationGroups([]), []);
});

test('every demo destination exists and matches the intended content', async () => {
  selectDemoLearner('learning');
  const { notifications } = await demoFetch(inbox, {}).json();
  assert.equal(notifications.items.length, 10);
  const titles = ['Writing Reports', 'Reading Charts', 'Time Management', 'Closing a meeting',
    'Membuat grafik dari tabel', 'Menyesuaikan cara mendengar', 'Format notulen rapat',
    'Menilai mutu data laporan', 'judul kolom'];
  for (const item of notifications.items) {
    if (item.id === 10) {
      assert.equal(item.destination.type, 'explore');
      continue;
    }
    const target = item.destination;
    const url = item.relatedModuleId ? '/api/learning/modules/' + item.relatedModuleId
      : target.type === 'post' ? '/api/community/posts/' + target.id : '/api/knowledge/resources/' + target.id;
    const data = await demoFetch(url, {}).json();
    const content = data.detail?.module ?? data.post ?? data.resource;
    assert.ok(content.title.includes(titles[item.id - 1]), item.title);
  }
});

test('inactive and non-employee profiles cannot list or mark notifications', async () => {
  const { communityResponse } = await import('./community.ts');
  const { user } = await demoFetch('/api/auth/me', {}).json();
  for (const profile of [{ ...user, isActive: false }, { ...user, roles: ['system_admin'] }]) {
    for (const path of ['', '/1/read', '/read-all']) {
      const url = new URL(inbox + path, window.location.origin);
      assert.equal(communityResponse(url, path ? 'POST' : 'GET', profile, {}).status, 403);
    }
  }
});
