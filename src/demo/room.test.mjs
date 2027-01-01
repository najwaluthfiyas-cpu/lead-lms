// node --import tsx --test src/demo/room.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { demoFetch, learningRecord } from './index.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';

globalThis.window = { location: { origin: 'https://localhost' } };

function request(id, action = '', body) {
  return demoFetch('/api/learning/modules/' + id + (action ? '/' + action : ''),
    action ? { method: 'POST', body: JSON.stringify(body) } : {});
}
const complete = (id, step, choices) =>
  request(id, 'stages/M0' + id + '-' + step + '/complete', { activityResponse: { choices } });
const attempt = (id, answers) => request(id, 'evaluation/attempt', { answers });
const get = async id => (await request(id).json()).detail;
const answers = (topic, values) => Object.fromEntries(values.map((n, i) => [topic + '-' + (i + 1), n]));

test('Guided Flexible accepts a later stage without falsely completing earlier ones', async () => {
  selectDemoLearner('new');
  request(4, 'enroll');
  assert.ok((await get(4)).stages.every(s => !s.isLocked));
  assert.ok(complete(4, 4).ok);
  assert.ok(complete(4, 4).ok);
  const detail = await get(4);
  assert.deepEqual(detail.progress.completedStages, ['M04-4']);
  assert.equal(detail.progress.progressPercent, 25);
  assert.equal(detail.completion.awardedXp, 0);
  assert.equal(complete(4, 5).status, 404);
  assert.equal(request(4, 'stages/M01-1/complete').status, 404);
  assert.equal(attempt(4, {}).status, 404);
});

for (const [id, topic, check, scenario, key] of [
  [1, 'grafik', 1, 2, [0, 1, 2, 0, 1]],
  [2, 'laporan', 2, 0, [1, 0, 2, 1, 0]],
]) {
  test(topic + ' · access, feedback, failure, exact threshold and repeated completion', async () => {
    selectDemoLearner('new');
    const prior = learningRecord().summary.totalXp;
    assert.equal(complete(id, 1).status, 403);
    assert.ok(request(id, 'enroll').ok);
    const initial = await get(id);
    assert.doesNotMatch(JSON.stringify(initial), /correctIndex|explanation|expected/);
    assert.equal(initial.stages.filter(s => s.isLocked).length, id === 1 ? 5 : 1);
    assert.ok(initial.stages.every(s => !s.isLocked || s.lockReason));
    assert.equal(attempt(id, answers(topic, key)).status, 403);
    if (id === 1) {
      assert.equal(complete(id, 5, [scenario]).status, 403);
      assert.equal(complete(id, 2, [check]).status, 403);
    } else {
      assert.ok(complete(id, 5, [scenario]).ok);
      assert.deepEqual((await get(id)).progress.completedStages, ['M02-5']);
    }
    assert.ok(complete(id, 1).ok);
    assert.equal(complete(id, 2, ['1']).status, 400);
    assert.ok(complete(id, 2, [0]).ok);
    const wrong = (await get(id)).stages[1];
    assert.equal(wrong.submission.correct, false);
    assert.ok(wrong.submission.explanation);
    assert.deepEqual(wrong.latestResponse.answer, {choices:[0]});
    assert.equal(wrong.latestResponse.scorePercent, 0);
    assert.equal(wrong.latestResponse.attemptNumber, 1);
    const replay = await request(id, 'stages/' + wrong.stageKey + '/complete',
      { activityResponse: { choices: [0] }, attemptNumber: 1 }).json();
    assert.deepEqual(replay.detail.stages[1].latestResponse, wrong.latestResponse);
    const position = demoFetch('/api/learning/modules/' + id + '/position',
      {method:'PUT',body:JSON.stringify({stageKey:initial.stages[0].stageKey})});
    assert.equal(position.status, 200);
    assert.equal((await get(id)).progress.lastStageKey, initial.stages[0].stageKey);
    assert.equal(wrong.isCompleted, false);
    assert.ok(complete(id, 2, [check]).ok);
    assert.equal(complete(id, 3, [0, 0, 1]).status, 400);
    assert.equal(complete(id, 3, [0, 1]).status, 400);
    assert.ok(complete(id, 3, [0, 1, 2]).ok);
    assert.equal((await get(id)).stages[2].isCompleted, false);
    assert.ok(complete(id, 3, [2, 1, 0]).ok);
    assert.equal(attempt(id, answers(topic, key)).status, 403);
    assert.ok(complete(id, 4, [0, 1, 2, 3]).ok);
    assert.equal((await get(id)).stages[3].isCompleted, false);
    assert.ok(complete(id, 4, [1, 3, 0, 2]).ok);
    if (id === 1) assert.ok(complete(id, 5, [scenario]).ok);
    assert.equal(complete(id, 6).status, 403);
    assert.equal(attempt(id, {}).status, 400);
    assert.equal(attempt(id, answers(topic, [1, 2, 3, 0, -1])).status, 400);
    assert.equal((await get(id)).latestEvaluationAttempt, null);
    const miss = key.map((v, i) => i < 2 ? (v + 1) % 3 : v);
    const activityCount = () => learningRecord().summary.streak.recentWeeks.at(-1).activities;
    const before = activityCount();
    const failed = (await attempt(id, answers(topic, miss)).json()).result;
    assert.equal(activityCount(), before);
    assert.equal(failed.attempt.scorePercent, 60);
    assert.equal(failed.attempt.passed, false);
    assert.equal(failed.review.length, 5);
    assert.ok(failed.review.every(r => r.selected && r.expected && r.explanation));
    assert.equal(failed.completion.awardedXp, 0);
    assert.equal(learningRecord().summary.totalXp, prior);
    miss[1] = key[1];
    const receipt = await attempt(id, answers(topic, miss)).json();
    const passed = receipt.result;
    assert.deepEqual(receipt.granted, { baseXp: 100, bonusXp: 0 });
    assert.equal(passed.attempt.scorePercent, 80);
    assert.equal(passed.passingScore, 80);
    assert.equal(passed.attempt.passed, true);
    assert.equal(passed.completion.awardedXp, 100);
    const resend = await request(id, 'evaluation/attempt', {
      answers: answers(topic, miss), attemptNumber: passed.attempt.id,
    }).json();
    assert.deepEqual(resend.result, passed);
    assert.deepEqual(resend.granted, { baseXp: 0, bonusXp: 0 });
    assert.equal(activityCount(), before + 1);
    const repeat = await Promise.all([0, 1].map(() => attempt(id, answers(topic, key)).json()));
    for (const { result } of repeat) {
      assert.equal(result.attempt.scorePercent, 100);
      assert.equal(result.completion.completedAt, passed.completion.completedAt);
    }
    const { dashboard, summary } = learningRecord();
    assert.equal(dashboard.gamification.totalXp, prior + 100);
    assert.equal(summary.totalXp, prior + 100);
    assert.equal(summary.recentXpTransactions.filter(tx => tx.id === id).length, 1);
    const { myLearning } = await demoFetch('/api/employee/my-learning?status=completed', {}).json();
    assert.ok(myLearning.records.every(r => r.status === 'completed'));
    assert.equal(myLearning.records.reduce((sum, r) => sum + r.awardedXp, 0), summary.totalXp);
    const record = myLearning.records.find(r => r.moduleId === id);
    assert.equal(record.latestEvaluationScore, 100);
    assert.equal(record.completedStagesCount, 6);
    const again = await attempt(id, answers(topic, [0, 0, 0, 0, 0])).json();
    assert.equal(again.result.attempt.passed, false);
    assert.equal(again.detail.bestEvaluationScore, 100);
    assert.equal(activityCount(), before + 3);
    const after = await demoFetch("/api/employee/my-learning", {}).json();
    assert.equal(after.myLearning.records.find(r => r.moduleId === id).bestEvaluationScore, 100);
    assert.equal(again.detail.progress.evaluationPassed, true);
    assert.equal(again.detail.completion.completedAt, passed.completion.completedAt);
    assert.equal(learningRecord().summary.totalXp, prior + 100);
    selectDemoLearner('learning');
    assert.equal((await get(id)).progress.progressPercent, id === 1 ? 50 : 0);
    selectDemoLearner('new');
    assert.equal((await get(id)).progress.progressPercent, 100);
  });
}
