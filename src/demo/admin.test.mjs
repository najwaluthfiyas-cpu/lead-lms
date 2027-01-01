import assert from 'node:assert/strict';
import test from 'node:test';
import { demoFetch } from './index.ts';
import { allowsDemoRoute, reportRows, selectDemoRole } from '../lib/demoAdmin.ts';
import { ADMIN_WORKSPACE_ROUTES } from '../shared/types.ts';

globalThis.window = { location: { origin: 'https://localhost' } };
const overview = () => demoFetch('/api/admin/overview', {});

test('demo roles are exclusive, including direct access', async () => {
  for (const role of ['employee', 'learning_academy', 'system_admin']) {
    selectDemoRole(role);
    assert.deepEqual(await demoFetch('/api/auth/methods', {}).json(), { samplePassword: false });
    assert.equal(demoFetch('/api/auth/initial-password', { method: 'POST' }).status, 403);
    assert.deepEqual((await demoFetch('/api/auth/me', {}).json()).user.roles, [role]);
    assert.equal(allowsDemoRoute(role, 'unknown'), false);
    if (role !== 'employee') {
      assert.equal(demoFetch('/api/employee/home-dashboard', {}).status, 403);
      assert.equal(demoFetch('/api/learning/modules/1/enroll', { method: 'POST' }).status, 403);
      assert.equal(demoFetch('/api/community/posts', {}).status, 403);
    }
    const allowed = ADMIN_WORKSPACE_ROUTES.filter(route => allowsDemoRoute(role, route));
    if (role === 'employee') {
      assert.deepEqual(allowed, []);
      assert.equal(overview().status, 403);
    } else if (role === 'system_admin') {
      assert.deepEqual(allowed, ['admin-dashboard', 'user-management', 'system-settings']);
      assert.equal((await overview().json()).sample.cohorts, undefined);
    } else {
      assert.equal(allowed.length, 9);
      assert.equal(allowed.includes('user-management') || allowed.includes('system-settings'), false);
    }
  }
});

test('last assessment per learner vs enrolled learners, including zero denominator', async () => {
  selectDemoRole('learning_academy');
  const { cohorts } = (await overview().json()).sample;
  for (const period of Object.values(cohorts)) {
    for (const row of period) {
      assert.ok(row.enrolled >= row.started && row.started >= row.completed && row.assessed >= row.passed);
      for (const [route, count, total] of [
        ['learning-evaluation', row.passed, row.assessed],
        ['activity-monitoring', row.started, row.enrolled],
        ['learning-analytics', row.completed, row.enrolled],
      ]) {
        assert.deepEqual(reportRows(route, [row]), [
          { module: row.module, count, total, rate: total === 0 ? null : Math.round(100 * count / total) },
        ]);
      }
    }
  }
});

test('moderation is a separate sample queue with repeatable resolution', async () => {
  const post = (path, status) => demoFetch('/api/admin/community/' + path, {
    method: 'POST', body: JSON.stringify({ status }),
  });
  for (const role of ['employee', 'system_admin']) {
    selectDemoRole(role);
    assert.equal(post('posts/101/moderate', 'hidden').status, 403);
  }
  selectDemoRole('learning_academy');
  assert.equal((await post('posts/101/moderate', 'hidden').json()).post.status, 'hidden');
  assert.equal((await post('comments/102/moderate', 'hidden').json()).comment.status, 'hidden');
  const first = await post('reports/1/resolve', 'action_taken').json();
  assert.deepEqual(await post('reports/1/resolve', 'action_taken').json(), first);
  assert.equal((await overview().json()).sample.pending, 1);
  assert.equal(post('reports/1/resolve', 'dismissed').status, 400);
});

test('stage order, validation, duplicate codes and repeat publication never affect XP', async () => {
  const { reorder, moduleIssue } = await import('../lib/sampleModule.ts');
  const { learningRecord } = await import('./index.ts');
  const xp = () => learningRecord().summary.totalXp;
  const start = xp();
  const call = (path, body, method = 'POST') => demoFetch('/api/admin/modules' + path,
    { method, body: JSON.stringify(body) });
  selectDemoRole('learning_academy');
  const draft = (await call('/101', undefined, 'GET').json()).module;
  const stages = reorder(draft.stages, 1, 0);
  assert.equal(stages[0].title, draft.stages[1].title);
  assert.deepEqual(stages.map(s => s.sortOrder), [0, 1]);
  assert.match(moduleIssue({ ...draft, requiresMandatoryEvaluation: true }), /question/);
  const quiz = { ...stages[0], stageType: 'evaluation', stageKey: 'quiz',
    activityConfig: { questions: [{ prompt: 'Who?', options: ['A', ' a '], correctIndex: 0 }] } };
  assert.match(moduleIssue({ ...draft, stages: [...stages, quiz] }), /distinct/);
  const input = { ...draft, code: 'TEST', stages };
  assert.equal(call('', input).status, 201);
  assert.equal(call('', input).status, 400);
  assert.equal(call('/102/status', { status: 'published' }).status, 400);
  const approved = call('/102/status', { status: 'published', reviewed: true });
  assert.equal((await approved.json()).module.status, 'published');
  for (let i = 0; i < 2; i++) {
    assert.equal((await call('/102/status', { status: 'published' }).json()).module.status, 'published');
  }
  assert.equal((await call('', undefined, 'GET').json()).modules.length, 2);
  assert.equal((await call('/102', input, 'PATCH').json()).module.status, 'draft');
  assert.equal(call('/102/status', { status: 'published' }).status, 400);
  for (const role of ['employee', 'system_admin']) {
    selectDemoRole(role);
    assert.equal(call('', input).status, 403);
  }
  assert.equal(xp(), start);
});

test('admin references match employee tiers, levels and inventory', async () => {
  selectDemoRole('learning_academy');
  const { sample } = await overview().json();
  assert.deepEqual(sample.levels.map(l => l.minXp), [0, 100, 500, 1000, 1750, 2500]);
  assert.deepEqual(sample.tiers.map(t => t.xp), [50, 100, 150]);
  assert.equal(sample.resources.length, 80);
  assert.equal(new Set(sample.resources.map(r => r.type)).size, 8);
  assert.ok(sample.messages.length > 0);
  assert.deepEqual(sample.messages.map(([category]) => category), [
    'Learning Reminder', 'To Learn Reminder', 'Weekly Consistency', 'Milestone', 'Achievement Notification',
    'New Learning Content', 'Community Interaction', 'Learning Reinforcement', 'Reward Notification',
  ]);
});

test('system sample is read-only and unavailable to Academy', async () => {
  selectDemoRole('system_admin');
  const { users } = (await overview().json()).sample;
  assert.ok(users.some(u => !u.isActive));
  assert.ok(users.every(u => u.fullName.endsWith(' (Sample)') && !('password' in u)));
  assert.equal(demoFetch('/api/admin/users/11/roles', { method: 'PUT' }).status, 403);
  selectDemoRole('learning_academy');
  assert.equal((await overview().json()).sample.users, undefined);
});

test('Academy shows the active Sample learner’s own XP and all six thresholds', async () => {
  const { selectDemoLearner } = await import('../lib/demoLearner.ts');
  for (const learner of ['new', 'learning', 'finished']) {
    selectDemoLearner(learner);
    selectDemoRole('employee');
    const { dashboard } = await demoFetch('/api/employee/home-dashboard', {}).json();
    selectDemoRole('learning_academy');
    const { sample } = await overview().json();
    assert.equal(sample.registry.find(row => row.employeeCode === 'DEMO')?.totalXp, dashboard.gamification.totalXp);
    assert.deepEqual(sample.levels, dashboard.gamification.level.milestones);
    assert.equal(sample.levels.length, 6);
  }
  selectDemoRole('employee');
  selectDemoLearner('learning');
});
