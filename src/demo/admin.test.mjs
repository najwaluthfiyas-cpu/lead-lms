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
    assert.deepEqual((await demoFetch('/api/auth/me', {}).json()).user.roles, [role]);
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
