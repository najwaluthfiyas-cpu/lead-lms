import { test, expect, beforeAll } from 'bun:test';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { Client } from 'pg';

const { SQL_HOST, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD, SQL_DB_NAME, SQL_PORT } = process.env;
if (SQL_HOST !== '127.0.0.1' || SQL_DB_NAME !== 's20_test' || SQL_PORT !== '5432' ||
    SQL_ADMIN_USER !== 's20_runner' || !SQL_ADMIN_PASSWORD) {
  throw new Error('Use the disposable PostgreSQL service described in docs/UJI-S20.md.');
}

const suffix = randomBytes(6).toString('hex');
const fresh = 's20_fresh_' + suffix;

function connect(database) {
  return new Client({ host: SQL_HOST, port: 5432, user: SQL_ADMIN_USER, password: SQL_ADMIN_PASSWORD, database });
}

beforeAll(async () => {
  const setup = connect(SQL_DB_NAME);
  await setup.connect();
  try {
    await setup.query('CREATE DATABASE ' + fresh);
  } finally {
    await setup.end();
  }
});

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
