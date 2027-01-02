import {checkContent} from "./content.mjs";
import { expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { checkOwnership } from './ownership.mjs';

export async function checkPolicy(app, client, database) {
  const routes = [...readFileSync('docs/API-S23.md','utf8')
    .matchAll(/^\| ([A-Z]+) \| `([^`]+)` \| (\w+) \| (\d+) \|$/gm)];
  const actual = app._router.stack.flatMap(({route}) => route
    ? Object.keys(route.methods).map(method => method.toUpperCase() + ' ' + route.path) : []);
  expect(routes.map(([,m,p]) => m+' '+p).sort()).toEqual(actual.sort());
  const { PATH, SQL_HOST, SQL_PORT, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD } = process.env;
  const worker = fork('tests/instance.mjs', [], {
    execPath:'node', execArgv:['--import','tsx'], silent:true, serialization:'json',
    env:{ PATH, SQL_HOST, SQL_PORT, SQL_USER:SQL_ADMIN_USER, SQL_PASSWORD:SQL_ADMIN_PASSWORD, SQL_DB_NAME:database },
  });
  let output = '';
  for (const stream of [worker.stdout,worker.stderr]) stream.on('data', data => { output += data; });
  try {
    const base = 'http://127.0.0.1:' + (await once(worker,'message'))[0];
    const query = async (sql, params) => (await client.query(sql, params)).rows;
    const ids = {};
    for (const role of ['E','A','S','T','B','C','D','V']) {
      const uid = 'sample23'+role;
      const [row] = await query("INSERT INTO users(uid,email,full_name) VALUES($1,$2,$3) RETURNING id",
        [uid,uid+'@example.invalid','Sample '+role]);
      ids[role] = row.id;
      const name = {S:'system_admin', A:'learning_academy', D:'system_admin'}[role] || 'employee';
      await query('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2',[row.id,name]);
    }
    await query("INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code='learning_academy'",[ids.D]);
    await query("INSERT INTO supervisor_members(supervisor_id,member_id) VALUES($1,$2),($3,$2)",[ids.T,ids.B,ids.V]);
    const seen = new Set();
    async function call(role, path, method='GET', body={}, extra={}) {
      const headers = { 'Content-Type':'application/json', 'X-Request-ID':'Sample Private', ...extra };
      if (role) headers.Authorization = 'Bearer sample23'+role;
      const r = await fetch(base+path,{
        method, headers, body:['GET','HEAD'].includes(method) ? undefined :
          typeof body==='string' ? body : JSON.stringify(body),
      });
      const id = r.headers.get('x-request-id');
      expect(id).toMatch(/^[a-f0-9-]{36}$/);
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      expect(r.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
      expect(r.headers.get('access-control-allow-origin')).toBeNull();
      const text = await r.text();
      if (!r.ok) expect(text).not.toMatch(/example\.invalid|sample23|Sample Private|stack|SQL_|Drizzle|\bat .*\.ts:/i);
      return {status:r.status, data:text ? JSON.parse(text) : {}, text};
    }
    // One real loopback client. Advance only its login window between
    // batches on this disposable database. Assert the full charge each time.
    const bucket = createHash('sha256').update('login:127.0.0.1').digest('hex');
    let anonymous = 0;
    const mismatches = [];
    for (const [,method,path,permission,status] of routes) {
      for (const verb of method==='GET' ? ['GET','HEAD'] : [method]) {
        for (const role of ['','E','A','S','T']) {
          if (!role) {
            if (anonymous === 40 || anonymous === 80) {
              // First batch includes 2 free health probes and 5 auth probes × 4 signed-in roles.
              const rows = await query(
                "UPDATE request_windows SET expires_at=now()-interval '1 second' WHERE bucket=$1 RETURNING hits",
                [bucket]);
              expect(rows).toEqual([{hits:anonymous === 40 ? 58 : 40}]);
            }
            anonymous++;
          }
          const target = path.replace(/:\w+/g,'0');
          const response = await call(role,target,verb,{topics:'invalid',availableMinutes:-1});
          const allowed = permission==='Publik' || role && (permission.includes(role) || role==='T' && permission.includes('E'));
          const expected = allowed ? Number(status) : role ? 403 : 401;
          if (response.status !== expected) mismatches.push([verb,path,role,response.status,expected]);
          if (permission==='Awal' && role) expect(response.data.code).toBe('PASSWORD_CHANGE_FAILED');
          if (permission==='Terkunci' && role) expect(response.data.error).toContain('read-only');
          if (path==='/api/admin/overview' && role==='A' && verb==='GET') {
            expect(response.data.summary.registeredUsers).toBeNull();
            expect(response.data.summary.activeRoles).toBeNull();
          }
        }
      }
    }
    console.log('API rows, HTTP probes including HEAD:', routes.length,seen.size);
    expect(anonymous).toBe(128);
    expect(seen.size).toBe(640);
    expect(await query('SELECT hits FROM request_windows WHERE bucket=$1',[bucket])).toEqual([{hits:48}]);
    expect(mismatches).toEqual([]);
    for (const role of ['','E','A','S','T']) {
      for (const [verb,tail] of [['GET',''],['GET','/1'],['POST',''],['PATCH','/1'],['DELETE','/1']]) {
        expect((await call(role,'/api/admin/system-test-records'+tail,verb)).status).toBe(404);
      }
    }
    expect((await call('D','/api/admin/modules')).status).toBe(403);
    expect((await call('A','/api/admin/accounts','OPTIONS')).status).toBe(404);
    expect((await call('S','/api/admin/accounts','GET',{}, {'Sec-Fetch-Site':'cross-site'})).status).toBe(403);
    expect((await call('S','/api/admin/users/%ZZ/roles','PUT')).status).toBe(400);
    expect((await call('E','/api/profile','PATCH','{"Sample Private":')).status).toBe(400);
    expect((await call('E','/api/profile','PATCH',{answer:'a'.repeat(1050000)})).status).toBe(413);
    expect((await call('S','/api/admin/accounts')).text).not.toMatch(/totalXp|completedModules|inProgressModules/);
    expect(await query('SELECT id FROM xp_transactions')).toEqual([]);
    await checkOwnership({call, query, ids});
    // Begin the independent content scenario in a fresh Sample rate window.
    await query("UPDATE request_windows SET expires_at=now()-interval '1 second'");
    await checkContent({call,query,ids});
    expect(await query('SELECT id FROM xp_transactions')).toEqual([]);
    expect((await call('S','/api/admin/audit-logs')).text).not.toMatch(/example.invalid|Sample Private|sample23/);
    expect(JSON.stringify(await query('SELECT * FROM audit_logs'))).not.toMatch(/example.invalid|Sample Private|sample23/);
    expect(output).toContain('requestId');
    expect(output).not.toMatch(/example.invalid|sample23|Bearer|Sample Private/i);
  } finally {
    if (worker.connected) worker.disconnect();
  }
}
