import assert from 'node:assert/strict';
import test from 'node:test';
import { achievements, demoFetch, learningRecord } from './index.ts';
import { weeklyStreak } from '../shared/streak.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';

globalThis.window = { location: { origin: 'https://localhost' } };

test('XP thresholds, including the last level', () => {
  for (const [i, threshold] of [0, 100, 500, 1000, 1750, 2500].entries()) {
    const { current, next } = achievements([{ baseXp: threshold }]).level;
    assert.equal(current.levelNumber, i + 1);
    if (i) assert.equal(achievements([{ baseXp: threshold - 1 }]).level.next.minXp, threshold);
    if (i === 5) assert.equal(next, null);
  }
  assert.equal(achievements([{ baseXp: 3000 }]).level.current.title, 'Lifelong Learner');
});

test('Monday WIB, multiple activities, week 53, grace week and gap', () => {
  const dates = ['2027-01-03T23:59+07:00', '2027-01-04', '2027-01-06'].map(day => new Date(day));
  const at = day => weeklyStreak(dates, new Date(day));
  const streak = at('2027-01-06');
  assert.equal(streak.recentWeeks[2].isoWeek, '2026-W53');
  assert.equal(streak.lastActiveIsoWeek, '2027-W01');
  assert.equal(streak.recentWeeks[3].activities, 2);
  assert.equal(streak.currentStreakWeeks, 2);
  assert.equal(at('2027-01-17').currentStreakWeeks, 2);
  assert.equal(at('2027-01-18').currentStreakWeeks, 0);
  assert.equal(at('2027-01-18').longestStreakWeeks, 2);
});

test('profiles agree with dashboard and enrolled records', async () => {
  for (const [learner, xp, count] of [['new', 0, 0], ['learning', 100, 1], ['finished', 1250, 12]]) {
    selectDemoLearner(learner);
    const { dashboard, summary } = learningRecord();
    const { myLearning } = await demoFetch('/api/employee/my-learning?status=all', {}).json();
    assert.equal(myLearning.records.length, count + Number(learner === 'learning'));
    assert.equal(myLearning.records.reduce((sum, r) => sum + r.awardedXp, 0), xp);
    assert.equal(dashboard.gamification.totalXp, xp);
    assert.equal(summary.totalXp, xp);
    assert.equal(summary.streak.currentStreakWeeks, Number(count > 0));
  }
});

test('Saved and interests stay private per demo learner and never award XP', async () => {
  const call = (path, method = 'GET', body) => demoFetch('/api/' + path, { method, body: JSON.stringify(body) });
  const personal = async () => (await call('employee/knowledge-personal').json()).knowledgePersonal.savedResources;
  const interests = 'employee/learning-interests';
  const bookmark = 'knowledge/resources/1/bookmark';
  selectDemoLearner('new');
  await call('auth/me').json();
  await call('knowledge/resources/1').json();
  assert.ok(call(bookmark, 'POST').ok);
  assert.ok(call(bookmark, 'POST').ok);
  const catalog = await call('knowledge/resources?bookmarked=true').json();
  assert.equal(catalog.resources.length, 1);
  assert.equal((await personal())[0].title, catalog.resources[0].title);
  assert.ok(call(interests, 'PUT', { categoryIds: [], topics: [], department: 'Contoh', jobTitle: 'Contoh', totalXp: 100 }).ok);
  assert.equal(call(interests, 'PUT', { categoryIds: [999] }).status, 400);
  assert.equal(learningRecord().dashboard.hasSavedInterests, false);
  const { user } = await call('auth/me').json();
  assert.equal(user.department, 'Operations');
  assert.equal(user.jobTitle, 'Analyst');
  for (const learner of ['learning', 'finished']) {
    selectDemoLearner(learner);
    assert.deepEqual(await personal(), []);
    assert.equal((await call('knowledge/resources/1').json()).resource.isBookmarked, false);
    assert.equal((await call(interests).json()).savedInterests.length, 1);
  }
  selectDemoLearner('new');
  assert.equal((await call(interests).json()).savedInterests.length, 0);
  assert.equal((await personal()).length, 1);
  assert.ok(call(bookmark, 'DELETE').ok);
  assert.deepEqual(await personal(), []);
  assert.equal(learningRecord().summary.totalXp, 0);
});

test('only newly completed stages count as weekly activities', async () => {
  selectDemoLearner('new');
  const post = path => demoFetch('/api/learning/modules/4/' + path, { method: 'POST' });
  assert.ok(post('enroll').ok);
  assert.equal(learningRecord().summary.streak.currentStreakWeeks, 0);
  for (const step of [4, 4, 1]) assert.ok(post('stages/M04-' + step + '/complete').ok);
  const { dashboard } = learningRecord();
  assert.equal(dashboard.gamification.streak.currentStreakWeeks, 1);
  assert.equal(dashboard.gamification.streak.recentWeeks.at(-1).activities, 2);
  assert.equal(dashboard.gamification.totalXp, 0);
  const { myLearning } = await demoFetch('/api/employee/my-learning?status=in_progress', {}).json();
  assert.deepEqual(myLearning.records.map(record => record.moduleId), [4]);
  assert.equal(myLearning.records[0].progressPercent, 50);
});

test('Jakarta Monday starts a new goal across the ISO year', () => {
  const sunday = new Date('2027-01-03T16:59:00Z');
  const monday = new Date('2027-01-03T17:01:00Z');
  const before = weeklyStreak([sunday], monday);
  assert.equal(before.recentWeeks.at(-1).activities, 0);
  assert.equal(before.lastActiveIsoWeek, '2026-W53');
  const after = weeklyStreak([sunday, monday], monday);
  assert.deepEqual(after.recentWeeks.slice(-2).map(w => [w.isoWeek, w.activities]),
    [['2026-W53', 1], ['2027-W01', 1]]);
  assert.equal(after.currentStreakWeeks, 2);
  const gap = weeklyStreak([sunday, monday], new Date('2027-01-17T17:00Z'));
  assert.equal(gap.currentStreakWeeks, 0);
  assert.equal(gap.longestStreakWeeks, 2);
});
