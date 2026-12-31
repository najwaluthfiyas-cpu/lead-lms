import assert from 'node:assert/strict';
import test from 'node:test';
import { demoFetch, learningRecord } from './index.ts';
import { materials } from './catalog.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';
import { AI_COMPANION_MODE_LABELS } from '../shared/types.ts';

globalThis.window = { location: { origin: 'https://localhost' } };

test('four example sets reference catalog items without awarding progress or XP', async () => {
  for (const learner of ['learning', 'new', 'finished']) {
    selectDemoLearner(learner);
    const { snapshot, gamification } = learningRecord().dashboard;
    const examples = await demoFetch('/api/demo/companion', {}).json();
    for (const mode of Object.keys(AI_COMPANION_MODE_LABELS)) {
      assert.ok(examples.filter(item => item.mode === mode).length >= 2);
    }
    for (const item of examples) {
      assert.ok(item.question && item.answer && item.title);
      assert.equal(materials.find(resource => resource.id === item.resourceId)?.title, item.title);
    }
    assert.deepEqual(learningRecord().dashboard.snapshot, snapshot);
    assert.equal(learningRecord().dashboard.gamification.totalXp, gamification.totalXp);
  }
});
