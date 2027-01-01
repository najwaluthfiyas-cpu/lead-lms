import { fork } from 'node:child_process';
import { once } from 'node:events';
import { expect } from 'bun:test';

export async function checkLimits(client, database) {
  const { PATH, SQL_HOST, SQL_PORT, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD } = process.env;
  const workers = [0,1].map(() => fork('tests/instance.mjs', [], {
    execPath:'node', execArgv:['--import','tsx'], silent:true, serialization:'json',
    env:{ PATH, SQL_HOST, SQL_PORT, SQL_USER:SQL_ADMIN_USER, SQL_PASSWORD:SQL_ADMIN_PASSWORD, SQL_DB_NAME:database },
  }));
  let output = '';
  for (const worker of workers) {
    for (const stream of [worker.stdout,worker.stderr]) stream.on('data', data => { output += data; });
  }
  try {
    const origins = await Promise.all(workers.map(async worker =>
      'http://127.0.0.1:' + (await once(worker,'message'))[0]));
    expect(workers[0].pid).not.toBe(workers[1].pid);
    await client.query(`INSERT INTO users(uid,email,full_name) VALUES
      ('sample23a','sample23a@example.invalid','Sample A'), ('sample23b','sample23b@example.invalid','Sample B');
      INSERT INTO user_roles(user_id,role_id) SELECT u.id,r.id FROM users u CROSS JOIN roles r
        WHERE u.uid IN ('sample23a','sample23b') AND r.code='employee'`);
    async function send(i, path, uid) {
      const headers = {'X-Forwarded-For':'192.0.2.'+(i+1), 'X-Request-Id':'Sample Private'};
      if (uid) headers.Authorization = 'Bearer ' + uid;
      const result = await fetch(origins[i%2]+path, {method:path==='/api/profile'?'PATCH':'GET',headers});
      await result.text();
      if (result.status === 429) {
        const retry = Number(result.headers.get('retry-after'));
        expect(retry).toBeGreaterThan(0);
        expect(retry).toBeLessThanOrEqual(60);
      }
      return result.status;
    }
    for (const [path, uid, allowed] of [['/api/profile','sample23a',403],['/api/auth/me',null,401]]) {
      const results = await Promise.all(Array.from({length:62}, (_,i) => send(i,path,uid)));
      expect(results.filter(x => x===allowed)).toHaveLength(60);
      expect(results.filter(x => x===429)).toHaveLength(2);
      expect(await send(0,path,uid)).toBe(429);
      expect(await send(1,path,uid)).toBe(429);
    }
    expect(await send(0,'/api/auth/methods')).toBe(429);
    expect(await send(1,'/api/knowledge/resources/1','sample23a')).toBe(429);
    expect(await send(0,'/api/profile','sample23b')).toBe(403);
    expect(await send(1,'/api/employee/notifications','sample23a')).toBe(200);
    await client.query("UPDATE request_windows SET expires_at=now()-interval '1 second'");
    expect(await send(0,'/api/auth/me')).toBe(401);
    expect(await send(1,'/api/profile','sample23a')).toBe(403);
    expect(output).toContain('requestId');
    expect(output).not.toMatch(/sample23|Bearer|example.invalid|192\.0\.2|Sample Private/);
  } finally {
    for (const worker of workers) if (worker.connected) worker.disconnect();
  }
}
