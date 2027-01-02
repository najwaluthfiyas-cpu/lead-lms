import assert from 'node:assert/strict';
import test from 'node:test';
import { RoomDraft } from './roomDraft.ts';

test('learning edits survive only the same enrolled account and module in this tab', () => {
  const draft = new RoomDraft();
  const pending = {uid:'sample1', moduleId:1, stage:'activity', drafts:new Map([['activity',{response:'Sample'}]])};
  const enrolled = {module:{id:1},progress:{enrolled:true}};
  for (const [uid,detail] of [['sample2',enrolled],['sample1',{...enrolled,module:{id:2}}],
    ['sample1',{...enrolled,progress:{enrolled:false}}]]) {
    draft.remember(pending);
    assert.equal(draft.read('sample1',enrolled),pending);
    assert.equal(new RoomDraft().read('sample1',enrolled),undefined);
    assert.equal(draft.read(uid,detail),undefined);
    assert.equal(draft.read('sample1',enrolled),undefined);
  }
  draft.remember(pending);
  draft.clear();
  assert.equal(draft.read('sample1',enrolled),undefined);
});
