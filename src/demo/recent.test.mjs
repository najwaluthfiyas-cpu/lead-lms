import assert from 'node:assert/strict';
import test from 'node:test';
import { achievements, demoFetch, learningRecord } from './index.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';

globalThis.window = { location: { origin: 'https://localhost' } };

test('recent resources track successful opens per learner, independent of Saved and XP', async () => {
  const access = async () => (await demoFetch('/api/employee/knowledge-personal', {}).json()).knowledgePersonal;
  const open = id => demoFetch('/api/knowledge/resources/' + id, {});
  selectDemoLearner('finished');
  const before = learningRecord().summary;
  assert.ok(demoFetch('/api/knowledge/resources/2/bookmark', { method: 'POST' }).ok);
  assert.equal(open(999).status, 404);
  assert.deepEqual((await access()).accessHistory, []);
  for (const id of [8, 9, 8]) assert.ok(open(id).ok);
  const { savedResources, accessHistory } = await access();
  assert.deepEqual(savedResources.map(r => r.resourceId), [2]);
  assert.deepEqual(accessHistory.map(r => r.resourceId), [8, 9]);
  assert.ok(accessHistory.every(r => r.eventType === 'access'));
  assert.equal(learningRecord().summary.totalXp, before.totalXp);
  assert.deepEqual(learningRecord().summary.streak, before.streak);
  selectDemoLearner('learning');
  assert.ok((await access()).accessHistory.every(r => ![8, 9].includes(r.resourceId)));
});
