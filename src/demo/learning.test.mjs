import assert from 'node:assert/strict';
import test from 'node:test';
import { achievements, demoFetch, learningRecord } from './index.ts';
import { weeklyStreak } from './streak.ts';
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

test('Monday UTC, multiple activities, week 53, grace week and gap', () => {
  const dates = ['2027-01-03T23:59Z', '2027-01-04', '2027-01-06'].map(day => new Date(day));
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
