import { expect } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer, request } from 'node:http';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

export async function checkStart(database) {
  const { PATH, SQL_HOST, SQL_PORT, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD } = process.env;
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const PORT = String(probe.address().port);
  await new Promise(resolve => probe.close(resolve));
  const env = {
    PATH, PORT, SQL_HOST, SQL_PORT, SQL_USER: SQL_ADMIN_USER, SQL_PASSWORD: SQL_ADMIN_PASSWORD,
    SQL_DB_NAME: database, FIREBASE_PROJECT_ID: 'sample-s23', FIREBASE_WEB_API_KEY: randomUUID(),
  };
  const args = ['run','start'];
  const marker = randomUUID();
  for (const invalid of [
    { SQL_HOST:'', SQL_PORT:' ', SQL_USER:'', SQL_PASSWORD:'', SQL_DB_NAME:'', FIREBASE_PROJECT_ID:'', FIREBASE_WEB_API_KEY:'' },
    { PORT:'-1', SQL_PORT:'65536', FIREBASE_PROJECT_ID:'bad value' },
    { FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099' },
  ]) {
    const result = spawnSync('bun', args, { env:{ ...env, SQL_USER:marker, ...invalid }, encoding:'utf8', timeout:5000 });
    expect(result.error?.code).toBeUndefined();
    expect(result.signal).toBeNull();
    expect(result.status).toBe(1);
    for (const name of Object.keys(invalid)) expect(result.stderr).toContain(name);
    expect(result.stderr + result.stdout).not.toContain(marker);
    expect(result.stderr + result.stdout).not.toContain(SQL_ADMIN_PASSWORD);
  }
  // Keep all three uninstrumented checks above. Also guard the order of startup.
  const early = spawnSync('bun', args, {
    env:{ ...env, SQL_USER:marker, SQL_PORT:'0', NODE_OPTIONS:'--import=./tests/early-config.mjs' },
    encoding:'utf8', timeout:5000,
  });
  expect([early.status,early.signal,early.error?.code]).toEqual([1,null,undefined]);
  expect(early.stderr).toContain('SQL_PORT');
  for (const value of [marker,SQL_ADMIN_PASSWORD,env.FIREBASE_WEB_API_KEY]) {
    expect(early.stderr + early.stdout).not.toContain(value);
  }
  const child = spawn('bun', args, { env:{ ...env, ENABLE_SYSTEM_TEST_RECORDS:'true' }, stdio:['ignore','pipe','pipe'] });
  const exit = once(child,'exit');
  let log = '';
  for (const stream of [child.stdout,child.stderr]) stream.on('data', data => { log += data; });
  const origin = 'http://127.0.0.1:' + PORT;
  try {
    for (let i=0; i<100 && child.exitCode === null && !log.includes('listening'); i++) await sleep(50);
    expect(log).toContain('production');
    const page = await fetch(origin);
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain('/assets/');
    const scripts = Array.from(html.matchAll(/<script[^>]*src="(\/assets\/[^"]+\.js)"/g), m=>m[1]);
    expect(scripts.length).toBeGreaterThan(0);
    for (const script of scripts) {
      const response = await fetch(origin + script);
      expect(response.status).toBe(200);
      expect(await response.text()).not.toMatch(/sample-session|tests\/local|src\/demo\/|demoFetch/);
    }
    expect(html).not.toContain('/@vite/client');
    expect(html).not.toContain(SQL_ADMIN_PASSWORD);
    const csp = page.headers.get('content-security-policy');
    for (const source of ['https://sample-s23.firebaseapp.com','https://identitytoolkit.googleapis.com',
      'https://securetoken.googleapis.com','https://apis.google.com','https://www.youtube-nocookie.com',
      "media-src 'self'", "object-src 'none'"]) expect(csp).toContain(source);
    expect(csp).not.toContain('unsafe-eval');
    expect(page.headers.get('x-frame-options')).toBe('DENY');
    expect(page.headers.get('x-content-type-options')).toBe('nosniff');
    expect(page.headers.get('cross-origin-opener-policy')).toBe('same-origin-allow-popups');
    expect((await fetch(origin + '/api/health')).status).toBe(200);
    expect(await (await fetch(origin + '/api/auth/methods')).json()).toEqual({ samplePassword:false });
    expect((await fetch(origin + '/api/auth/me')).status).toBe(401);
    for (const path of ['/admin/system-test-records','/system-test-records','/api/admin/system-test-records',
      '/api/admin/system-test-records/1','/@vite/client','/src/main.tsx','/sample-session','/tests/local/client.mjs','/src/demo/index.ts']) {
      expect((await fetch(origin + path)).status).toBe(404);
    }
    // Hold one in-flight body open until the server confirms draining.
    const pending = request(origin + '/api/profile', {method:'PATCH', headers:{
      'Content-Type':'application/json', 'Expect':'100-continue',
    }});
    pending.flushHeaders();
    await once(pending,'continue');
    pending.write('{"sample":"');
    await sleep(50);
    child.kill('SIGTERM');
    for (let i=0; i<60 && !log.includes('draining'); i++) await sleep(50);
    expect(log).toContain('draining');
    const response = once(pending,'response');
    pending.end(marker+'"}');
    const [res] = await response;
    res.resume();
    expect(res.statusCode).toBe(401);
    expect(await exit).toEqual([0,null]);
    expect(log).toContain('closed');
    for (const value of [marker,SQL_ADMIN_PASSWORD,env.FIREBASE_WEB_API_KEY]) expect(log).not.toContain(value);
    await expect(fetch(origin + '/api/health')).rejects.toThrow();
  } finally {
    if (child.exitCode === null && !child.signalCode) child.kill('SIGTERM');
  }
}
