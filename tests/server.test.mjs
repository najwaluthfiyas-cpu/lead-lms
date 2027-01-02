import { checkSeed, checkCalendarAndLevels } from './gamification.mjs';
import './activity.mjs';
import { checkAccess } from './access.mjs';
import { test, expect, beforeAll, afterAll } from 'bun:test';
import { readFileSync, readdirSync } from 'node:fs';
import { once } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Client } from 'pg';

const { SQL_HOST, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD, SQL_DB_NAME, SQL_PORT } = process.env;
if (SQL_HOST !== '127.0.0.1' || SQL_DB_NAME !== 's20_test' || SQL_PORT !== '5432' ||
    SQL_ADMIN_USER !== 's20_runner' || !SQL_ADMIN_PASSWORD) {
  throw new Error('Use the disposable PostgreSQL service described in docs/UJI-S20.md.');
}

const suffix = randomBytes(6).toString('hex');
const fresh = 's20_fresh_' + suffix;
const oldPush = 's21_old_push_' + suffix;
const oldHistory = 's21_history_' + suffix;
const push21 = 's22_push_' + suffix;
const history21 = 's22_history_' + suffix;
const push22 = 's23_push_' + suffix;
const history22 = 's23_history_' + suffix;
const push23 = 's24_push_' + suffix;
const history23 = 's24_history_' + suffix;
const history24 = 's25_history_' + suffix;
const push24 = 's25_push_' + suffix;
const legacy = 's20_push_' + suffix;

function connect(database) {
  return new Client({ host: SQL_HOST, port: 5432, user: SQL_ADMIN_USER, password: SQL_ADMIN_PASSWORD, database });
}

function run(database, command, shouldFail = false) {
  const args = command === 's20:push' || command === 's21:push' || command === 's22:push' || command === 's23:push' || command === 's24:push'
    ? ['run', 'drizzle-kit', 'push', `--config=tests/${command.slice(0,3)}.config.ts`]
    : ['run', command];
  const result = spawnSync('bun', args, {
    env: { ...process.env, SQL_DB_NAME: database, SQL_USER: SQL_ADMIN_USER, SQL_PASSWORD: SQL_ADMIN_PASSWORD },
    encoding: 'utf8',
    timeout: 30000,
  });
  if (result.status === null || (result.status !== 0) !== shouldFail) {
    throw new Error(command + ' unexpected exit ' + result.status + (command === 'db:migrate' ? result.stderr : ''));
  }
  return result.stdout;
}

async function records(client) {
  const result = {};
  for (const table of ['users', 'user_roles', 'learning_modules', 'module_progress']) {
    result[table] = (await client.query('SELECT to_jsonb(t) AS data FROM ' + table + ' t ORDER BY id')).rows;
  }
  return result;
}

function counts(records) {
  return Object.values(records).map(rows => rows.length);
}

async function history(client) {
  return (await client.query('SELECT * FROM schema_migrations ORDER BY filename')).rows;
}

beforeAll(async () => {
  const setup = connect(SQL_DB_NAME);
  await setup.connect();
  try {
    await setup.query('CREATE DATABASE ' + fresh);
    await setup.query('CREATE DATABASE ' + push24);
    await setup.query('CREATE DATABASE ' + history24);
    await setup.query('CREATE DATABASE ' + push23);
    await setup.query('CREATE DATABASE ' + history23);
    await setup.query('CREATE DATABASE ' + push22);
    await setup.query('CREATE DATABASE ' + history22);
    await setup.query('CREATE DATABASE ' + legacy);
    await setup.query('CREATE DATABASE ' + push21);
    await setup.query('CREATE DATABASE ' + history21);
    await setup.query('CREATE DATABASE ' + oldPush);
    await setup.query('CREATE DATABASE ' + oldHistory);
  } finally {
    await setup.end();
  }
});

test('two isolated databases match db:push, preserve records and seed reproducibly', async () => {
  run(legacy, 'db:push');
  const pushed = connect(legacy);
  const empty = connect(fresh);
  await Promise.all([pushed.connect(), empty.connect()]);
  try {
    await pushed.query(`
      INSERT INTO users(uid,email,full_name) VALUES
        ('sample','sample@example.invalid','Sample Employee'),
        ('sample-admin','admin@example.invalid','Sample Admin');
      INSERT INTO roles(code,name) VALUES ('system_admin','System Admin');
      INSERT INTO user_roles(user_id,role_id) VALUES (2,1);
      INSERT INTO learning_modules(code,title,learning_tier) VALUES ('SAMPLE','Sample Module','light');
      INSERT INTO module_progress(user_id,module_id,status,progress_percent) VALUES (1,1,'in_progress',40);
    `);
    await pushed.query('UPDATE learning_modules SET feedback_is_mandatory=true WHERE id=1');
    const before = await records(pushed);
    expect(counts(before)).toEqual([2, 1, 1, 1]);
    expect((await empty.query("SELECT * FROM pg_tables WHERE schemaname = 'public'")).rows).toHaveLength(0);
    expect(run(fresh, 'db:migrate')).toContain('Migrations applied: 15');
    const blank = await records(empty);
    expect(counts(blank)).toEqual([0, 0, 0, 0]);
    const { catalog } = await import('../src/db/catalog.ts');
    const reference = await catalog(pushed);
    expect(reference.tables).toHaveLength(43);
    await pushed.query('ALTER TABLE users ALTER COLUMN is_active SET DEFAULT false');
    run(legacy, 'db:migrate', true);
    expect((await pushed.query("SELECT to_regclass('public.schema_migrations') AS ledger")).rows[0].ledger).toBeNull();
    expect(await records(pushed)).toEqual(before);
    await pushed.query('ALTER TABLE users ALTER COLUMN is_active SET DEFAULT true');
    for (const [name, client, fixture] of [[fresh, empty, blank], [legacy, pushed, before]]) {
      if (name === legacy) expect(run(name, 'db:migrate')).toContain('Migrations applied: 15');
      expect(await catalog(client)).toEqual(reference);
      const first = await records(client);
      expect(first).toEqual(fixture);
      const applied = await history(client);
      expect(applied.map(row => row.filename)).toEqual(readdirSync('drizzle').filter(f => f.endsWith('.sql')).sort());
      expect(applied).toHaveLength(15);
      expect(run(name, 'db:migrate')).toContain('Migrations applied: 0');
      expect(await history(client)).toEqual(applied);
      expect(await catalog(client)).toEqual(reference);
      const second = await records(client);
      expect(second).toEqual(fixture);
      expect((await client.query("SELECT * FROM pg_tables WHERE schemaname = 'public'")).rows).toHaveLength(44);
      console.log(name === fresh ? 'fresh' : 'push', Object.keys(first),
        name === fresh ? 'empty database' : counts(fixture), '→', counts(first), '→', counts(second));
      for (let attempt = 0; attempt < 2; attempt++) {
        run(name, 'db:seed');
        await checkSeed(client);
        const { rows } = await client.query(`
          SELECT (SELECT count(*)::int FROM roles) AS roles,
            (SELECT count(*)::int FROM notification_events) AS events,
            (SELECT count(*)::int FROM module_categories) AS categories,
            (SELECT count(*)::int FROM knowledge_resource_types) AS types,
            (SELECT array_agg(xp_amount ORDER BY xp_amount) FROM xp_rules) AS xp`);
        expect(rows[0]).toEqual({ roles: 3, events: 9, categories: 2, types: 8, xp: [50, 100, 150] });
        expect(await records(client)).toEqual(fixture);
      }
    }
    console.log('Matching catalog', Object.fromEntries(Object.entries(reference).map(([key, rows]) => [key, rows.length])));
  } finally {
    await Promise.all([pushed.end(), empty.end()]);
  }
}, 90000);

test('S20, S21, S22, S23 and S24 db:push and recorded migrations both upgrade without rewriting rows or history', async () => {
  const { catalog } = await import('../src/db/catalog.ts');
  const reference = connect(legacy);
  await reference.connect();
  try {
    run(oldPush, 's20:push');
    run(push21, 's21:push');
    run(push22, 's22:push');
    run(push23, 's23:push');
    run(push24, 's24:push'); // S25 keeps the exact S24 catalog fingerprint below.
    for (const name of [oldPush, oldHistory, push21, history21, push22, history22, push23, history23, push24, history24]) {
      const is24 = name === push24 || name === history24;
      const is23 = name === push23 || name === history23;
      const is22 = name === push22 || name === history22;
      const is21 = name === push21 || name === history21;
      const tracked = name === oldHistory || name === history21 || name === history22 || name === history23 || name === history24;
      const client = connect(name);
      await client.connect();
      try {
        if (tracked) {
          await client.query(`CREATE TABLE schema_migrations (
            filename text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT clock_timestamp())`);
          for (const filename of readdirSync('drizzle').filter(f => /^00[01][0-9]_.*sql$/.test(f)).sort().slice(0, is24 ? 12 : is23 ? 11 : is22 ? 10 : is21 ? 9 : 8)) {
            const sql = readFileSync('drizzle/' + filename, 'utf8').replaceAll('\r\n', '\n');
            await client.query(sql);
            await client.query('INSERT INTO schema_migrations(filename,checksum) VALUES ($1,$2)',
              [filename, createHash('sha256').update(sql).digest('hex')]);
          }
        }
        // Restore both historical CHECKs on pre-P-02 push fixtures.
        if (!tracked) await client.query(`
          -- Strip S28 additions from the empty push fixture before checking historical fingerprints.
          DROP INDEX idx_community_page, idx_knowledge_page, idx_knowledge_title;
          ALTER TABLE knowledge_resources DROP COLUMN revision, DROP COLUMN edition, DROP COLUMN pending_edit;
          ALTER TABLE learning_modules ADD CONSTRAINT chk_feedback_never_mandatory CHECK (feedback_is_mandatory = false);
          ALTER TABLE learning_stages ADD CONSTRAINT chk_learning_stages_feedback_optional
            CHECK (stage_type <> 'feedback' OR is_required = false);`);
        const original = await catalog(client);
        expect(original.tables).toHaveLength(is24 ? 41 : is23 ? 39 : is22 ? 38 : is21 ? 36 : 35);
        expect(createHash('sha256').update(JSON.stringify(original)).digest('hex'))
          .toBe(is24 ? '29a673eed0917de78c8c2b47f16377f038d6b0f65c51cdae133c4eb4588edb1c'
            : is23 ? 'cd9c8c073a00d03411dc6622894353c3bf43f39753427499a7c6063b1067b648'
            : is22 ? '3079642f096bb435c2d3e150915db9f077cfa9f205a65514f5aedbfec007fd6e'
            : is21 ? 'a92b1bba5f7755c4d16da73bdf2dc55747f6ffb530a34116918229ea98be1060'
            : '305ff2ea9252a77298057f909145cf529b1304839a4acf5202e84d02a613ef92');
        const recorded = tracked ? await history(client) : [];
        expect(recorded).toHaveLength(tracked ? (is24 ? 12 : is23 ? 11 : is22 ? 10 : is21 ? 9 : 8) : 0);
        await client.query(`
          INSERT INTO users(uid,email,full_name) VALUES ('sample','sample@example.invalid','Sample Employee');
          INSERT INTO roles(code,name) VALUES ('employee','Employee');
          INSERT INTO user_roles(user_id,role_id) VALUES (1,1);
          INSERT INTO learning_modules(code,title,learning_tier) VALUES ('SAMPLE','Sample Module','light');
          INSERT INTO module_progress(user_id,module_id,status,progress_percent) VALUES (1,1,'in_progress',40);
        `);
        if (is21 || is22 || is23 || is24) await client.query('INSERT INTO user_password_access(user_id) VALUES(1)');
        if (is22 || is23 || is24) await client.query(`INSERT INTO employee_registry(employee_code,full_name,email,user_id)
          VALUES('EX23','Sample Employee','sample@example.invalid',1)`);
        const registry = async () => (await client.query('SELECT * FROM employee_registry')).rows;
        const registered = is22 || is23 || is24 ? await registry() : [];
        if (is24) await client.query(`
          INSERT INTO learning_positions(progress_id,stage_key) VALUES(1,'test');
          INSERT INTO activity_responses(user_id,module_id,stage_key,answer,attempt_number)
            VALUES (1,1,'practice','{"choices":[1]}',1);
          INSERT INTO activity_events(user_id,module_id,event_type,activity_key,is_qualifying_for_streak,metadata)
            VALUES (1,1,'evaluation_attempted','legacy',true,'{"passed":false}');`);
        const previous = async () => {
          const data = [];
          for (const table of ['learning_positions','activity_responses','activity_events']) {
            data.push((await client.query('SELECT * FROM '+table)).rows);
          }
          return data;
        };
        const saved = is24 ? await previous() : [];
        const before = await records(client);
        expect(run(name, 'db:migrate')).toContain('Migrations applied: ' + (15 - recorded.length));
        const applied = await history(client);
        expect(applied).toHaveLength(15);
        expect(applied.slice(0, recorded.length)).toEqual(recorded);
        expect(await records(client)).toEqual(before);
        expect(await catalog(client)).toEqual(await catalog(reference));
        expect(run(name, 'db:migrate')).toContain('Migrations applied: 0');
        expect(await history(client)).toEqual(applied);
        expect(await records(client)).toEqual(before);
        if (is24) {
          run(name, 'db:seed');
          expect(await previous()).toEqual(saved);
          await checkSeed(client);
        }
        expect(await registry()).toEqual(registered);
        expect((await client.query('SELECT * FROM user_password_access')).rows).toEqual(is21 || is22 || is23 || is24 ? [{user_id:1, changed_at:null}] : []);
      } finally {
        await client.end();
      }
    }
  } finally {
    await reference.end();
  }
}, 90000);

test('HTTP health and auth use the real app, with token injection scoped to one instance', async () => {
  process.env.SQL_DB_NAME = fresh;
  process.env.SQL_USER = SQL_ADMIN_USER;
  process.env.SQL_PASSWORD = SQL_ADMIN_PASSWORD;
  const { createApp } = await import('../server.ts');
  const servers = [];
  async function start(app) {
    const server = app.listen(0, '127.0.0.1');
    servers.push(server);
    await once(server, 'listening');
    return 'http://127.0.0.1:' + server.address().port;
  }
  try {
    const real = await start(createApp());
    const health = await fetch(real + '/api/health');
    expect(health.status).toBe(200);
    expect((await health.json()).database.connected).toBe(true);
    let checked;
    const local = await start(createApp(async token => {
      checked = token;
      return { uid: 'sample', email: 'sample@example.invalid', email_verified: false };
    }));
    const options = { headers: { Authorization: 'Bearer sample' } };
    expect((await fetch(local + '/api/auth/me', options)).status).toBe(403);
    expect(checked).toBe('sample');
    expect((await fetch(real + '/api/auth/me')).status).toBe(401);
    expect((await fetch(real + '/api/auth/me', options)).status).toBe(401);
  } finally {
    await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  }
}, 20000);

test('invitation, password and first admin gates protect direct HTTP requests', async () => {
  process.env.SQL_DB_NAME = fresh;
  process.env.SQL_USER = SQL_ADMIN_USER;
  process.env.SQL_PASSWORD = SQL_ADMIN_PASSWORD;
  const { createApp } = await import('../server.ts');
  const { pool } = await import('../src/db/index.ts');
  await checkAccess(createApp, pool);
}, 30000);

test('production startup, redaction and SIGTERM while busy', async () => {
  const { checkStart } = await import('./start.mjs');
  // Keep the production process independent of earlier invitation attempts.
  await checkStart(history22);
}, 30000);

test("shared limits and learning writes across two Node processes", async () => {
  const { checkLimits } = await import("./limits.mjs");
  const client = connect(legacy);
  await client.connect();
  try { await checkLimits(client, legacy); } finally { await client.end(); }
}, 30000);

test("every route matches its access table and protects other owners", async () => {
  const { checkPolicy } = await import("./policy.mjs");
  const { createApp } = await import("../server.ts");
  run(push22, "db:seed");
  const client = connect(push22);
  await client.connect();
  try { await checkPolicy(createApp(), client, push22); } finally { await client.end(); }
}, 30000);

test('WIB calendar and XP use the same data on all surfaces', async () => {
  const { pool } = await import('../src/db/index.ts');
  await checkCalendarAndLevels(pool);
}, 15000);

afterAll(async () => {
  const { pool } = await import('../src/db/index.ts');
  await pool.end();
});
