import assert from 'node:assert/strict';
import test from 'node:test';
import { communityResponse } from './community.ts';
import { demoFetch, learningRecord } from './index.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';

globalThis.window = { location: { origin: 'https://localhost' } };
const path = '/api/community/posts';
const get = suffix => demoFetch(path + suffix, {}).json();
const send = (suffix, key, data) => demoFetch(path + suffix, {
  method: 'POST', headers: { 'Idempotency-Key': key }, body: JSON.stringify(data),
});

test('lost responses, retries and intentional repeats are distinct per learner', async () => {
  selectDemoLearner('learning');
  const draft = { postType: 'discussion', body: ' Contoh pertanyaan ', author: { id: 77 } };
  assert.equal(send('', 'first', draft).status, 201);
  const { post } = await send('', 'first', draft).json();
  assert.equal(post.body, draft.body.trim());
  assert.equal(post.author.id, -1);
  assert.equal(send('', 'first', { ...draft, body: 'Isi berubah' }).status, 409);
  const { posts } = await get('?feed=latest');
  assert.equal(posts.length, 9);
  assert.deepEqual(posts[0], post);
  const comments = '/' + post.id + '/comments';
  const reply = { body: 'Contoh jawaban' };
  assert.equal(send(comments, 'reply', reply).status, 201);
  const { comment } = await send(comments, 'reply', reply).json();
  const detail = (await get('/' + post.id)).post;
  assert.deepEqual(detail.comments, [comment]);
  assert.equal(detail.commentCount, 1);
  assert.equal((await get('')).posts[0].commentCount, 1);
  assert.equal(send('', 'second', draft).status, 201);
  assert.equal((await get('')).posts.length, 10);
  assert.equal(learningRecord().summary.totalXp, 100);
  selectDemoLearner('new');
  assert.equal((await get('')).posts.length, 8);
  assert.equal(send(comments, 'reply', reply).status, 404);
  assert.equal(send('', 'first', { ...draft, postType: 'question' }).status, 201);
  assert.equal(learningRecord().summary.totalXp, 0);
  selectDemoLearner('learning');
  assert.deepEqual((await get('/' + post.id)).post, detail);
});

test('invalid drafts do not create posts or replies', async () => {
  selectDemoLearner('finished');
  const draft = { postType: 'question', body: 'Contoh soal' };
  for (const change of [{ body: ' ab ' }, { title: 'x'.repeat(181) }, { categoryId: 999 }, { body: 42 }]) {
    assert.equal(send('', 'bad', { ...draft, ...change }).status, 400);
  }
  assert.equal(send('/1/comments', 'blank', { body: ' ' }).status, 400);
  assert.equal(send('', '', draft).status, 400);
  assert.equal((await get('')).posts.length, 8);
  assert.deepEqual((await get('/1')).post.comments, []);
});

test('inactive and non-employee demo users cannot read or write discussions', async () => {
  const { user } = await demoFetch('/api/auth/me', {}).json();
  for (const profile of [{ ...user, isActive: false }, { ...user, roles: ['system_admin'] }]) {
    for (const [method, suffix] of [['GET', ''], ['POST', ''], ['POST', '/1/comments'],
      ['PUT', '/1/reaction'], ['POST', '/1/save'], ['DELETE', '/1/reaction'], ['DELETE', '/1/save']]) {
      const url = new URL(path + suffix, window.location.origin);
      assert.equal(communityResponse(url, method, profile, {}).status, 403);
    }
  }
});

test('repeating likes and saves keeps counts, saved list and XP consistent per learner', async () => {
  const update = (action, method) => demoFetch(path + '/1/' + action, { method }).json();
  const check = async (learner, active, xp) => {
    selectDemoLearner(learner);
    const { post } = await get('/1');
    assert.equal(post.likedByMe, active);
    assert.equal(post.likeCount, Number(active));
    assert.equal(post.savedByMe, active);
    assert.deepEqual((await get('?saved=true')).posts.map(item => item.id), active ? [1] : []);
    assert.equal(learningRecord().summary.totalXp, xp);
  };
  await check('finished', false, 1250);
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await update('reaction', 'PUT'), { liked: true, likeCount: 1 });
    assert.deepEqual(await update('save', 'POST'), { saved: true });
  }
  await check('new', false, 0);
  await check('finished', true, 1250);
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await update('reaction', 'DELETE'), { liked: false, likeCount: 0 });
    assert.deepEqual(await update('save', 'DELETE'), { saved: false });
  }
  assert.equal(demoFetch(path + '/999/save', { method: 'POST' }).status, 404);
  assert.equal(demoFetch(path + '/999/reaction', { method: 'PUT' }).status, 404);
  await check('finished', false, 1250);
});

test('reports require a known reason and visible target, retries keep one receipt', async () => {
  selectDemoLearner('learning');
  const { comment } = await send('/2/comments', 'reply-for-report', { body: 'Contoh' }).json();
  const url = '/api/community/reports';
  const report = (data, key = 'case') => demoFetch(url, {
    method: 'POST', headers: { 'Idempotency-Key': key }, body: JSON.stringify(data),
  });
  const input = { targetType: 'post', targetId: 1, reason: 'Spam or self-promotion', details: null };
  for (const change of [{ reason: '' }, { reason: 'invalid' }, { targetType: 'unknown' }, { details: 'x'.repeat(1001) }]) {
    assert.equal(report({ ...input, ...change }).status, 400);
  }
  assert.equal(report({ ...input, targetId: 999 }).status, 404);
  const first = report(input);
  assert.equal(first.status, 201);
  assert.deepEqual(await first.json(), await report(input).json());
  const reply = { ...input, targetType: 'comment', targetId: comment.id };
  assert.equal(report(reply).status, 409);
  assert.equal(report(reply, 'other-case').status, 201);
  assert.equal(learningRecord().summary.totalXp, 100);
  selectDemoLearner('new');
  assert.equal(report(reply, 'other-case').status, 404);
  const { user } = await demoFetch('/api/auth/me', {}).json();
  assert.equal(communityResponse(new URL(url, window.location.origin), 'POST', { ...user, roles: [] }, {}).status, 403);
});

test('For You follows profile interests and keeps Latest order for ties', async () => {
  selectDemoLearner('finished');
  const choose = categoryIds => demoFetch('/api/employee/learning-interests', {
    method: 'PUT', body: JSON.stringify({ categoryIds }),
  });
  const ids = async feed => (await get('?feed=' + feed)).posts.map(post => post.id);
  const latest = [1, 2, 3, 4, 5, 6, 7, 8];
  assert.equal(choose([2]).status, 200);
  assert.deepEqual(await ids('for_you'), [2, 4, 6, 8, 1, 3, 5, 7]);
  assert.deepEqual(await ids('latest'), latest);
  selectDemoLearner('new');
  assert.equal((await get('?feed=for_you')).posts[0].categoryId, 1);
  selectDemoLearner('finished');
  assert.equal(choose([]).status, 200);
  assert.deepEqual(await ids('for_you'), latest);
  assert.equal(learningRecord().summary.totalXp, 1250);
});
