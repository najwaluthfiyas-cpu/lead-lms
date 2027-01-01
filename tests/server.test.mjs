import { test, expect, beforeAll } from 'bun:test';
import { readdirSync } from 'node:fs';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Client } from 'pg';

const { SQL_HOST, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD, SQL_DB_NAME, SQL_PORT } = process.env;
if (SQL_HOST !== '127.0.0.1' || SQL_DB_NAME !== 's20_test' || SQL_PORT !== '5432' ||
    SQL_ADMIN_USER !== 's20_runner' || !SQL_ADMIN_PASSWORD) {
  throw new Error('Use the disposable PostgreSQL service described in docs/UJI-S20.md.');
}

const suffix = randomBytes(6).toString('hex');
const fresh = 's20_fresh_' + suffix;
const legacy = 's20_push_' + suffix;

function connect(database) {
  return new Client({ host: SQL_HOST, port: 5432, user: SQL_ADMIN_USER, password: SQL_ADMIN_PASSWORD, database });
}

function run(database, command, shouldFail = false) {
  const result = spawnSync('bun', ['run', command], {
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
    await setup.query('CREATE DATABASE ' + legacy);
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
    const before = await records(pushed);
    expect(counts(before)).toEqual([2, 1, 1, 1]);
    expect((await empty.query("SELECT * FROM pg_tables WHERE schemaname = 'public'")).rows).toHaveLength(0);
    expect(run(fresh, 'db:migrate')).toContain('Migrations applied: 8');
    const blank = await records(empty);
    expect(counts(blank)).toEqual([0, 0, 0, 0]);
    const { catalog } = await import('../src/db/catalog.ts');
    const reference = await catalog(pushed);
    expect(reference.tables).toHaveLength(35);
    await pushed.query('ALTER TABLE users ALTER COLUMN is_active SET DEFAULT false');
    run(legacy, 'db:migrate', true);
    expect((await pushed.query("SELECT to_regclass('public.schema_migrations') AS ledger")).rows[0].ledger).toBeNull();
    expect(await records(pushed)).toEqual(before);
    await pushed.query('ALTER TABLE users ALTER COLUMN is_active SET DEFAULT true');
    for (const [name, client, fixture] of [[fresh, empty, blank], [legacy, pushed, before]]) {
      if (name === legacy) expect(run(name, 'db:migrate')).toContain('Migrations applied: 8');
      expect(await catalog(client)).toEqual(reference);
      const first = await records(client);
      expect(first).toEqual(fixture);
      const applied = await history(client);
      expect(applied.map(row => row.filename)).toEqual(readdirSync('drizzle').filter(f => f.endsWith('.sql')).sort());
      expect(applied).toHaveLength(8);
      expect(run(name, 'db:migrate')).toContain('Migrations applied: 0');
      expect(await history(client)).toEqual(applied);
      expect(await catalog(client)).toEqual(reference);
      const second = await records(client);
      expect(second).toEqual(fixture);
      expect((await client.query("SELECT * FROM pg_tables WHERE schemaname = 'public'")).rows).toHaveLength(36);
      console.log(name === fresh ? 'fresh' : 'push', Object.keys(first),
        name === fresh ? 'empty database' : counts(fixture), '→', counts(first), '→', counts(second));
      for (let attempt = 0; attempt < 2; attempt++) {
        run(name, 'db:seed');
        const { rows } = await client.query(`
          SELECT (SELECT count(*)::int FROM roles) AS roles,
            (SELECT count(*)::int FROM notification_events) AS events,
            (SELECT count(*)::int FROM module_categories) AS categories,
            (SELECT count(*)::int FROM knowledge_resource_types) AS types,
            (SELECT array_agg(xp_amount ORDER BY xp_amount) FROM xp_rules) AS xp`);
        expect(rows[0]).toEqual({ roles: 3, events: 9, categories: 2, types: 7, xp: [50, 100, 150] });
        expect(await records(client)).toEqual(fixture);
      }
    }
    console.log('Matching catalog', Object.fromEntries(Object.entries(reference).map(([key, rows]) => [key, rows.length])));
  } finally {
    await Promise.all([pushed.end(), empty.end()]);
  }
}, 90000);

test('HTTP health and auth use the real app, with token injection scoped to one instance', async () => {
  process.env.SQL_DB_NAME = fresh;
  process.env.SQL_USER = SQL_ADMIN_USER;
  process.env.SQL_PASSWORD = SQL_ADMIN_PASSWORD;
  const { createApp } = await import('../server.ts');
  const { pool } = await import('../src/db/index.ts');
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
    await pool.end();
  }
}, 20000);
