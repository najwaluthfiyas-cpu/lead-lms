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
