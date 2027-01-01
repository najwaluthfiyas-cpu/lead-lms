import { checkPeople } from './people.mjs';
import { expect } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

export async function checkAccess(createApp, pool) {
  const servers = [];
  const email = name => name + '@example.invalid';
  const google = (uid, name = uid) => ({
    uid, email: email(name), email_verified: true, firebase: { sign_in_provider: 'google.com' },
  });
  const sessions = new Map();
  function session(identity) {
    const token = randomUUID();
    sessions.set(token, identity);
    return token;
  }
  async function verify(token) {
    if (!sessions.has(token)) throw new Error(token === 'expired' ? 'auth/id-token-expired' : 'auth/invalid-id-token');
    return sessions.get(token);
  }
  async function start(options) {
    const server = createApp(verify, options).listen(0, '127.0.0.1');
    servers.push(server);
    await once(server, 'listening');
    return 'http://127.0.0.1:' + server.address().port;
  }
  const base = await start({ initialAdminEmail: '' });
  expect(await (await fetch(base + '/api/auth/methods')).json()).toEqual({ samplePassword: false });
  const me = '/api/auth/me';
  const rows = async sql => (await pool.query(sql)).rows;
  const count = async () => (await rows('SELECT count(*)::int AS n FROM users'))[0].n;
  async function request(token, path = me, body, origin = base) {
    const result = await fetch(origin + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', 'User-Agent': 'Sample Private' },
      body: JSON.stringify(body),
    });
    return { status: result.status, data: await result.json() };
  }
  async function denied(code, ...args) {
    const before = await count();
    const { status, data } = await request(...args);
    const after = await count();
    console.log(code, status, before, '→', after);
    expect(after).toBe(before);
    expect(status).toBe(code === 'INVALID_TOKEN' ? 401 : 403);
    expect(data.code).toBe(code);
    expect(Object.keys(data).sort()).toEqual(['code', 'error']);
    expect(data.error).not.toContain('@');
    const [audit] = await rows('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 1');
    expect(audit.action).toBe('auth.denied');
    expect(audit.after_state).toEqual({ code, email: '***@***' });
    expect([audit.ip_address, audit.user_agent, audit.actor_user_id, audit.resource_id, audit.before_state])
      .toEqual([null, null, null, null, null]);
  }
  try {
    await denied('NOT_INVITED', session(google('outside')));
    await denied('INVALID_TOKEN', 'invalid');
    await denied('INVALID_TOKEN', 'expired');
    await pool.query(`
      INSERT INTO users(uid,email,full_name,is_active) VALUES
        ('old','old@example.invalid','Sample Existing',true),
        ('disabled','disabled@example.invalid','Sample Inactive',false),
        ('pending:invite@example.invalid','invite@example.invalid','Sample Invite',true),
        ('pending:off@example.invalid','off@example.invalid','Sample Off',false),
        ('enabled','enabled@example.invalid','Sample Enabled',true),
        ('empty','empty@example.invalid','Sample Empty',true);
      INSERT INTO user_roles(user_id,role_id)
        SELECT u.id,r.id FROM users u JOIN roles r ON r.code='employee' WHERE u.uid <> 'empty';
      INSERT INTO user_password_access(user_id) SELECT id FROM users WHERE uid='enabled';
      INSERT INTO learning_modules(code,title,learning_tier) VALUES ('SAMPLE','Sample Module','light');
      INSERT INTO module_progress(user_id,module_id,status,progress_percent)
        SELECT id,1,'in_progress',40 FROM users WHERE uid IN ('old','disabled');
    `);
    const snapshot = async () => Promise.all(['users','user_roles','module_progress'].map(t =>
      rows('SELECT * FROM ' + t + ' ORDER BY id')));
    const original = await snapshot();
    await denied('NOT_INVITED', session({ ...google('old'), email: undefined }));
    await denied('NOT_INVITED', session({ ...google('old'), uid: '' }));
    const inactive = session(google('disabled'));
    await denied('ACCOUNT_INACTIVE', inactive);
    await denied('NOT_INVITED', session(google('other', 'disabled')));
    await denied('NOT_INVITED', session(google('other', 'old')));
    await denied('NOT_INVITED', session(google('old', 'invite')));
    await denied('NOT_INVITED', session(google('pending:invite@example.invalid', 'invite')));
    await denied('NOT_INVITED', session(google('empty')));
    await denied('NOT_INVITED', session({ ...google('old'), email_verified: false }));
    await denied('NOT_INVITED', session({ ...google('old'), firebase: { sign_in_provider: 'anonymous' } }));
    const old = session({ ...google('old', 'OLD'), name: 'Sample Replacement' });
    expect((await request(old)).data.user.roles).toEqual(['employee']);
    expect((await request(old, '/api/employee/home-dashboard')).status).toBe(200);
    expect((await request(old, '/api/admin/overview')).status).toBe(403);
    const edit = await fetch(base + '/api/profile', {
      method: 'PATCH', headers: { Authorization: 'Bearer ' + old, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Sample Override', employeeCode: 'EX-22', department: 'Sample',
        jobTitle: 'Sample', roles: ['system_admin'], userId: 2, email: email('other') }),
    });
    expect(edit.status).toBe(403);
    expect(await snapshot()).toEqual(original);

    const change = '/api/auth/initial-password';
    const password = (uid, name = uid, auth_time = 1) => ({
      ...google(uid, name), auth_time, firebase: { sign_in_provider: 'password' },
    });
    const initial = new Map();
    const current = new Map();
    function provision(uid, name = uid) {
      const secret = randomUUID();
      initial.set(uid, secret);
      current.set(uid, secret);
      return { token: session(password(uid, name)), body: { currentPassword: secret, newPassword: randomUUID() } };
    }
    let changes = 0;
    async function changeInitialPassword({ uid, currentPassword, newPassword }) {
      if (current.get(uid) !== currentPassword) return false;
      current.set(uid, newPassword);
      changes++;
      return true;
    }
    const options = { changeInitialPassword, initialAdminEmail: '' };
    const local = await start(options);
    expect(await (await fetch(local + '/api/auth/methods')).json()).toEqual({ samplePassword: true });
    const a = provision('first', 'invite');
    const b = provision('second', 'invite');
    const enabled = provision('enabled');
    expect(new Set(initial.values()).size).toBe(3);
    await denied('NOT_INVITED', session({ ...password('first','invite'), email_verified: false }));
    await denied('NOT_INVITED', session(google('first','invite')));
    await denied('ACCOUNT_INACTIVE', session(password('off')), change, a.body, local);
    await denied('NOT_INVITED', session(password('old')), change, a.body, local);
    await denied('NOT_INVITED', session(password('outside')), change, a.body, local);
    await denied('NOT_INVITED', session(google('enabled')));
    await denied('PASSWORD_CHANGE_REQUIRED', a.token, me, undefined, local);
    await denied('PASSWORD_CHANGE_REQUIRED', enabled.token, '/api/employee/home-dashboard', undefined, local);
    await denied('PASSWORD_CHANGE_REQUIRED', session({ ...password('enabled'), passwordChanged: true }),
      '/api/admin/overview?passwordChanged=true', undefined, local);
    await denied('PASSWORD_CHANGE_REQUIRED', enabled.token, '/api/employee/notifications/read-all',
      { passwordChanged: true }, local);
    await denied('PASSWORD_CHANGE_FAILED', a.token, change, a.body, base);
    await denied('PASSWORD_CHANGE_FAILED', a.token, change, { ...a.body, currentPassword: b.body.currentPassword }, local);
    await denied('PASSWORD_CHANGE_FAILED', a.token, change, { ...a.body, newPassword: a.body.currentPassword }, local);
    expect(changes).toBe(0);
    expect(await snapshot()).toEqual(original);
    const beforeBinding = await count();
    const bindings = await Promise.all([a,b].map(x => request(x.token, change, x.body, local)));
    expect(bindings.map(v => v.status).sort()).toEqual([200,403]);
    expect(bindings.find(v => v.status === 403).data.code).toBe('NOT_INVITED');
    expect(await count()).toBe(beforeBinding);
    expect(changes).toBe(1);
    const uid = bindings[0].status === 200 ? 'first' : 'second';
    const [bound] = await rows("SELECT * FROM users WHERE email='invite@example.invalid'");
    expect(bound.uid).toBe(uid);
    expect(bound.id).toBe(original[0][2].id);
    await denied('SIGN_IN_AGAIN', uid === 'first' ? a.token : b.token);
    await denied('NOT_INVITED', session(google(uid,'invite')));
    function signIn(uid, name, secret) {
      if (current.get(uid) !== secret) throw new Error('Invalid credential');
      return session(password(uid, name, Math.floor(Date.now() / 1000)));
    }
    expect(() => signIn(uid, 'invite', initial.get(uid))).toThrow('Invalid credential');
    expect((await request(enabled.token, change, enabled.body, local)).status).toBe(200);
    await denied('SIGN_IN_AGAIN', enabled.token, me, undefined, local);
    await denied('SIGN_IN_AGAIN', enabled.token, change, enabled.body, local);
    await pool.query("INSERT INTO user_roles(user_id,role_id) SELECT u.id,r.id FROM users u JOIN roles r ON r.code='system_admin' WHERE u.uid='disabled'");
    const admin1 = provision('admin-one');
    const admin2 = provision('admin-two');
    const app1 = await start({ ...options, initialAdminEmail: email('admin-one') });
    const app2 = await start({ ...options, initialAdminEmail: email('admin-two') });
    await denied('NOT_INVITED', session({ ...password('admin-one'), email_verified: false }), change, admin1.body, app1);
    await denied('PASSWORD_CHANGE_REQUIRED', admin1.token, me, undefined, app1);
    const beforeRace = await count();
    const race = await Promise.all([request(admin1.token, change, admin1.body, app1),
      request(admin2.token, change, admin2.body, app2)]);
    expect(race.map(r => r.status).sort()).toEqual([200,403]);
    expect(race.find(r => r.status === 403).data.code).toBe('NOT_INVITED');
    expect(await count()).toBe(beforeRace + 1);
    const won = race[0].status === 200;
    const admin = won ? 'admin-one' : 'admin-two';
    const other = won ? admin2 : admin1;
    const replay = won ? admin1 : admin2;
    await denied('SIGN_IN_AGAIN', replay.token, change, replay.body, won ? app1 : app2);
    await denied('NOT_INVITED', other.token, change, other.body, won ? app2 : app1);
    expect(changes).toBe(3);
    expect(await rows("SELECT uid FROM users JOIN user_roles ON users.id=user_id JOIN roles ON roles.id=role_id WHERE code='system_admin' AND is_active"))
      .toEqual([{ uid: admin }]);
    // Firebase auth_time is second precision. Do not reuse the change second.
    await new Promise(resolve => setTimeout(resolve, 1100));
    const signedIn = signIn(uid, 'invite', current.get(uid));
    expect((await request(signedIn)).data.user.id).toBe(bound.id);
    expect((await request(signIn('enabled', 'enabled', current.get('enabled')))).status).toBe(200);
    const adminSession = signIn(admin, admin, current.get(admin));
    expect((await request(adminSession)).data.user.roles).toEqual(['system_admin']);
    expect((await request(adminSession, '/api/admin/overview')).status).toBe(200);
    await pool.query("UPDATE users SET is_active=false WHERE uid='old'");
    await denied('ACCOUNT_INACTIVE', old, '/api/employee/home-dashboard');
    expect((await snapshot())[2]).toEqual(original[2]);
    await checkPeople({ pool, start, session, google, password, adminSession, base });
    const audits = JSON.stringify(await rows('SELECT * FROM audit_logs'));
    for (const value of ['example.invalid','Sample Private', ...sessions.keys(), ...initial.values(), ...current.values()]) {
      expect(audits.includes(value)).toBe(false);
    }
  } finally {
    await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  }
}
