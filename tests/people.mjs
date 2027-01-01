import { expect } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { header } from '../src/lib/registry.ts';

export async function checkPeople({ pool, start, session, google, password, adminSession, base }) {
  const rows = async (sql, args) => (await pool.query(sql, args)).rows;
  const registry = '/api/admin/registry';
  const accounts = '/api/admin/accounts';
  const users = '/api/admin/users/';
  const home = '/api/employee/home-dashboard';
  const team = '/api/employee/team';
  const change = '/api/auth/initial-password';
  const samples = new Map();
  const options = {
    initialAdminEmail: 'first22@example.invalid',
    async provisionSample({ email, initialPassword }) {
      if (samples.has(email)) return false;
      samples.set(email, { uid: randomUUID(), secret: initialPassword });
      return true;
    },
    async changeInitialPassword({ uid, email, currentPassword, newPassword }) {
      const person = samples.get(email);
      if (!person || person.uid !== uid || person.secret !== currentPassword) return false;
      person.secret = newPassword;
      return true;
    },
  };
  const app = await start(options);
  const second = await start(options);
  async function call(token, path, body, method = body ? 'POST' : 'GET', origin = app) {
    const response = await fetch(origin + path, {
      method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);
    for (const { secret } of samples.values()) expect(JSON.stringify(data).includes(secret)).toBe(false);
    return { status: response.status, data };
  }
  const admin = adminSession;
  const [boss] = await rows("SELECT id FROM users WHERE is_active AND uid LIKE 'admin-%'");
  async function fixture(uid, role) {
    const [user] = await rows("INSERT INTO users(uid,email,full_name) VALUES ($1,$2,'Sample Staff') RETURNING id",
      [uid, uid + '@example.invalid']);
    await rows('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2', [user.id, role]);
    return { id: user.id, token: session(google(uid)) };
  }
  const { token: academy } = await fixture('academy22', 'learning_academy');
  const worker = await fixture('worker22', 'employee');
  const outsider = await fixture('outside22', 'employee');
  const employee = worker.token;
  const record = { employeeCode: 'EX22', fullName: 'Sample First', email: 'FIRST22@EXAMPLE.INVALID' };
  const provision = { role: 'employee', email: 'first22@example.invalid' };
  const sample = header + '\nEX23,Sample Next,next22@example.invalid';
  for (const token of [employee, admin]) {
    expect((await call(token, registry)).status).toBe(403);
    expect((await call(token, registry, record)).status).toBe(403);
    expect((await call(token, registry + '/EX22', record, 'PATCH')).status).toBe(403);
    for (const path of ['/preview','/import']) expect((await call(token, registry + path, { csv: sample })).status).toBe(403);
  }
  for (const token of [academy, employee]) {
    expect((await call(token, accounts)).status).toBe(403);
    expect((await call(token, accounts + '/EX22/provision', provision)).status).toBe(403);
    for (const path of ['roles', 'status', 'team']) {
      expect((await call(token, users + worker.id + '/' + path, { roles: ['system_admin'] }, 'PUT')).status).toBe(403);
    }
  }
  expect((await call(academy, registry, { ...record, role: 'system_admin' })).status).toBe(400);
  expect((await call(academy, registry, record)).status).toBe(200);
  expect((await call(academy, registry, { ...record, employeeCode:'other', email:provision.email })).status).toBe(409);
  expect((await call(academy, registry, { ...record, employeeCode:'other', email:'OLD@example.invalid' })).status).toBe(409);
  expect((await call(academy, registry + '/EX22', { ...record, fullName:'Sample Updated' }, 'PATCH')).status).toBe(200);
  const list = (await call(academy, registry)).data.registry;
  expect(list[0].fullName).toBe('Sample Updated');
  expect(list[0].email).toBe(provision.email);
  expect('roles' in list[0]).toBe(false);
  expect(await rows('SELECT id FROM users WHERE email=$1', [provision.email])).toHaveLength(0);
  expect((await call(session(password('trial','first22')), home)).status).toBe(403);
  const csv = sample + '\nEX24,"Missing,quote\nex23,Sample Duplicate,other@example.invalid\nEX25,Sample,NEXT22@example.invalid' +
    ['=','+','-','@'].map((p,i) => '\nR' + i + ', " ' + p + 'Sample",row' + i + '@example.invalid').join('');
  const preview = (await call(academy, registry + '/preview', { csv })).data;
  expect(preview.rows.map(r => [r.line, r.status])).toEqual([[2,'Valid'],[3,'Invalid'],[4,'Duplicate'],[5,'Duplicate'],
    [6,'Invalid'],[7,'Invalid'],[8,'Invalid'],[9,'Invalid']]);
  expect(preview.rows.every(r => r.message)).toBe(true);
  for (const selected of [[2,3],[2,4],[2,6],[2,2],[2,99],[]]) {
    expect((await call(academy, registry + '/import', {csv, selected})).status).toBe(400);
  }
  expect((await call(academy, registry)).data.registry).toHaveLength(1);
  const batch = { csv, selected: [2] };
  const imported = await Promise.all([app,second].map(origin => call(academy, registry + '/import', batch, 'POST', origin)));
  expect(imported.map(r => r.status).sort()).toEqual([200,400]);
  expect((await call(academy, registry + '/import', batch)).status).toBe(400);
  expect((await call(academy, registry)).data.registry).toHaveLength(2);
  const validCsv = header + Array.from({ length:500 }, (_,i) => '\nB' + i + ',Sample Bulk,b' + i + '@example.invalid').join('');
  const all = Array.from({ length:500 }, (_,i) => i+2);
  for (const bad of [header + ',role\nB0,Sample,b0@example.invalid,system_admin',
    validCsv + '\nB500,Sample,b500@example.invalid', validCsv + ' '.repeat(1000001)]) {
    expect((await call(academy, registry + '/import', { csv:bad, selected:[2] })).status).toBe(400);
  }
  expect((await call(academy, registry + '/import', { csv:validCsv.padEnd(1000000), selected:all })).data.saved).toBe(500);
  expect((await call(academy, registry)).data.registry).toHaveLength(502);
  const path = accounts + '/EX22/provision';
  const failed = await start({ ...options, provisionSample: async () => false });
  expect((await call(admin, path, provision, 'POST', failed)).status).toBe(503);
  expect(await rows('SELECT id FROM users WHERE email=$1',[provision.email])).toHaveLength(0);
  expect((await call(admin, path, provision, 'POST', base)).status).toBe(503);
  expect((await call(admin, path, {...provision, role: 'supervisor'})).status).toBe(400);
  expect((await call(admin, path, provision)).status).toBe(200);
  expect((await call(admin, path, provision)).status).toBe(409);
  expect((await call(admin, accounts + '/EX23/provision',{...provision,email:'next22@example.invalid'})).status).toBe(200);
  expect(new Set([...samples.values()].map(p => p.secret)).size).toBe(2);
  expect((await call(academy, registry + '/EX22', {...record,email:'changed@example.invalid'}, 'PATCH')).status).toBe(409);
  const person = samples.get(provision.email);
  const initial = person.secret;
  const login = secret => secret === person.secret && session(password(person.uid,'first22',Math.floor(Date.now()/1000)));
  const first = login(initial);
  expect((await call(first, home)).data.code).toBe('PASSWORD_CHANGE_REQUIRED');
  const newPassword = randomUUID();
  expect((await call(first, change,{currentPassword: initial, newPassword})).status).toBe(200);
  expect(login(initial)).toBe(false);
  expect((await call(first,home)).data.code).toBe('SIGN_IN_AGAIN');
  await new Promise(resolve => setTimeout(resolve,1100));
  const active = login(newPassword);
  expect((await call(active,home)).status).toBe(200);
  const id = (await call(active,'/api/auth/me')).data.user.id;
  const action = (actor, id, kind, payload, origin) => call(actor, users + id + '/' + kind,payload,'PUT',origin);
  const setTeam = ids => action(admin,id,'team',{memberIds:ids});
  expect((await call(active,team)).status).toBe(403);
  expect((await setTeam([boss.id])).status).toBe(400);
  expect((await setTeam([worker.id])).status).toBe(200);
  expect((await call(active,'/api/auth/me')).data.user.hasAssignedTeam).toBe(true);
  expect((await call(active,team + '?memberId=' + outsider.id)).data.members.map(m=>m.id)).toEqual([worker.id]);
  expect((await call(active,accounts)).status).toBe(403);
  expect((await call(active,users + outsider.id + '/learning-summary')).status).toBe(403);
  expect((await call(active,'/api/auth/me')).data.user.roles).toEqual(['employee']);
  expect((await setTeam([])).status).toBe(200);
  expect((await call(active,'/api/auth/me')).data.user.hasAssignedTeam).toBe(false);
  expect((await call(active,team)).status).toBe(403);
  await rows("INSERT INTO module_progress(user_id,module_id,status,progress_percent) VALUES ($1,1,'in_progress',40)",[id]);
  const progress = () => rows('SELECT * FROM module_progress ORDER BY id');
  const before = await progress();
  expect((await action(admin,id,'status',{isActive:false})).status).toBe(200);
  expect((await call(active,home)).data.code).toBe('ACCOUNT_INACTIVE');
  expect(await progress()).toEqual(before);
  expect((await action(admin,id,'status',{isActive:true})).status).toBe(200);
  expect((await call(active,home)).status).toBe(200);
  expect((await action(admin,boss.id,'status',{isActive:false})).status).toBe(403);
  expect((await action(admin,boss.id,'roles',{roles:['employee']})).status).toBe(403);
  const other = await fixture('second22','system_admin');
  const count = async () => (await rows("SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE is_active AND r.code='system_admin'")).length;
  for (const kind of ['roles','status']) {
    const value = kind === 'roles' ? {roles:['employee']} : {isActive:false};
    const race = await Promise.all([action(admin,other.id,kind,value),action(other.token,boss.id,kind,value,second)]);
    expect(race.map(r=>r.status).sort()).toEqual([200,403]);
    expect(await count()).toBe(1);
    if (kind === 'roles') {
      const winner = race[0].status === 200;
      expect((await action(winner ? admin : other.token,winner ? other.id : boss.id,kind,{roles:['system_admin']})).status).toBe(200);
    }
  }
  const { grantOrRevokeRoleViaCli } = await import('../src/db/accounts.ts');
  const [last] = await rows("SELECT email FROM users JOIN user_roles ON users.id=user_id JOIN roles ON roles.id=role_id WHERE is_active AND code='system_admin'");
  await grantOrRevokeRoleViaCli({ email:last.email, mode:'grant', roleCode:'employee' });
  await expect(grantOrRevokeRoleViaCli({ email:last.email, mode:'revoke', roleCode:'system_admin' }))
    .rejects.toThrow('Keep at least one active System Admin.');
  expect(await count()).toBe(1);
  const audit = JSON.stringify(await rows('SELECT * FROM audit_logs'));
  for (const value of [initial,newPassword,...[...samples.values()].map(p=>p.secret)]) expect(audit.includes(value)).toBe(false);
}
