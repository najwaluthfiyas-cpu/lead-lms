import type { PoolClient } from 'pg';
import { randomBytes } from 'node:crypto';
import type { RoleCode } from '../shared/types.ts';
import type { AccessOptions } from './access.ts';
import { pool } from './index.ts';
import { peopleLock } from './people-lock.ts';

export class PeopleError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function writePeople<T>(actor: number | null, role: RoleCode, work: (tx: PoolClient) => Promise<T>) {
  return authorizedWrite(actor,role,work,peopleLock);
}

// Allow learners' foreign-key checks to finish while a publication waits
// on their module lock. Role/status writes still require the exclusive lock.
// Serialize edits including reservations for codes in unpublished drafts.
export function writeContent<T>(actor:number, work:(tx:PoolClient)=>Promise<T>) {
  return authorizedWrite(actor,'learning_academy',work,
    'LOCK TABLE users, user_roles IN ROW SHARE MODE; LOCK TABLE module_edits IN SHARE ROW EXCLUSIVE MODE');
}

async function authorizedWrite<T>(actor:number|null, role:RoleCode, work:(tx:PoolClient)=>Promise<T>, lock:string) {
  const tx = await pool.connect();
  try {
    await tx.query('BEGIN');
    await tx.query(lock);
    // The middleware may have run before a competing role/status change.
    if (actor !== null) {
      const current = await account(tx, actor);
      if (!current?.active || !current.roles.includes(role) ||
          (role === 'learning_academy' && current.roles.includes('system_admin'))) {
        throw new PeopleError(403, 'Access changed. Sign in again.');
      }
    }
    const result = await work(tx);
    await tx.query('COMMIT');
    return result;
  } catch (error) {
    await tx.query('ROLLBACK');
    throw error;
  } finally {
    tx.release();
  }
}

async function account(tx: PoolClient, id: number) {
  const { rows } = await tx.query<{ active: boolean; roles: RoleCode[] }>(`
    SELECT is_active AS active, ARRAY(SELECT code FROM roles JOIN user_roles ON role_id=roles.id
      WHERE user_id=u.id ORDER BY code) AS roles
    FROM users u WHERE id=$1 AND lower(trim(email)) LIKE '%@example.invalid'`, [id]);
  return rows[0];
}

export async function audit(tx: PoolClient, actor: number | null, action: string, id?: number) {
  await tx.query('INSERT INTO audit_logs(actor_user_id,action,resource_type,resource_id) VALUES($1,$2,$3,$4)',
    [actor, action, action.startsWith('registry.') ? 'employee_registry' : 'users', id]);
}

async function keepAdmin(tx: PoolClient, id: number) {
  const { rowCount } = await tx.query(`SELECT 1 FROM users u JOIN user_roles ur ON u.id=ur.user_id
    JOIN roles r ON r.id=ur.role_id WHERE u.is_active AND r.code='system_admin' AND u.id<>$1 LIMIT 1`, [id]);
  if (!rowCount) throw new PeopleError(409, 'Keep at least one active System Admin.');
}

async function setRoles(tx: PoolClient, actor: number | null, id: number, before: RoleCode[], next: RoleCode[]) {
  if (!next.length) throw new PeopleError(409, 'CANNOT_REMOVE_LAST_ROLE');
  if (before.includes('system_admin') && !next.includes('system_admin')) await keepAdmin(tx, id);
  if (next.includes('system_admin') && next.includes('learning_academy')) {
    throw new PeopleError(400, 'Keep staff roles separate.');
  }
  const defs = await tx.query('SELECT id FROM roles WHERE code=ANY($1::text[])', [next]);
  if (defs.rowCount !== next.length) throw new PeopleError(400, 'Invalid role selection.');
  // Keep metadata on unchanged assignments. Never delete a user or learning record.
  await tx.query('DELETE FROM user_roles WHERE user_id=$1 AND role_id NOT IN (SELECT id FROM roles WHERE code=ANY($2))', [id,next]);
  await tx.query(`INSERT INTO user_roles(user_id,role_id,assigned_by)
    SELECT $1,id,$2 FROM roles WHERE code=ANY($3) ON CONFLICT DO NOTHING`, [id,actor,next]);
  if (next.length !== 1 || next[0] !== 'employee') {
    await tx.query('UPDATE supervisor_members SET active=false WHERE supervisor_id=$1 OR member_id=$1', [id]);
  }
  await audit(tx, actor, actor ? 'rbac.roles_updated' : 'rbac.cli_updated', id);
}

export async function grantOrRevokeRoleViaCli(params: {
  email: string; roleCode: RoleCode; mode: 'grant' | 'revoke'; reason?: string;
}) {
  return writePeople(null, 'system_admin', async tx => {
    const email = params.email.trim().toLowerCase();
    const { rows } = await tx.query('SELECT id FROM users WHERE lower(trim(email))=$1', [email]);
    if (rows.length !== 1) throw new PeopleError(404, 'USER_NOT_FOUND');
    const userId = rows[0].id;
    const user = await account(tx, userId);
    if (!user) throw new PeopleError(403, 'Sample accounts only.');
    const beforeRoles = user.roles;
    const changed = beforeRoles.includes(params.roleCode) !== (params.mode === 'grant');
    const afterRoles = !changed ? beforeRoles : params.mode === 'grant'
      ? [...beforeRoles, params.roleCode] : beforeRoles.filter(role => role !== params.roleCode);
    if (changed) await setRoles(tx, null, userId, beforeRoles, afterRoles);
    return { userId, email, beforeRoles, afterRoles, changed };
  });
}

export async function provision(actor: number, code: string, email: string, role: RoleCode, options: AccessOptions) {
  return writePeople(actor, 'system_admin', async tx => {
    const { rows } = await tx.query(`SELECT full_name FROM employee_registry WHERE employee_code=$1 AND email=$2
      AND user_id IS NULL AND NOT EXISTS (SELECT 1 FROM users WHERE lower(trim(email))=$2 OR upper(trim(employee_code))=$1)`,
      [code, email]);
    if (!rows.length || !email.endsWith('@example.invalid')) throw new PeopleError(409, 'Refresh and check this record.');
    const unavailable = new PeopleError(503, 'Sample provisioning is unavailable. Contact your test administrator.');
    if (!options.provisionSample || !options.changeInitialPassword) throw unavailable;
    const result = await tx.query(`INSERT INTO users(uid,email,employee_code,full_name)
      VALUES($1,$2,$3,$4) RETURNING id`, ['pending:' + email,email,code,rows[0].full_name]);
    const id = result.rows[0].id;
    await tx.query('INSERT INTO user_password_access(user_id) VALUES($1)', [id]);
    await tx.query('UPDATE employee_registry SET user_id=$1 WHERE employee_code=$2', [id,code]);
    await setRoles(tx, actor, id, [], [role]);
    await audit(tx, actor, 'account.provisioned', id);
    const confirmed = await options.provisionSample({ email, initialPassword: randomBytes(32).toString('base64url') });
    if (confirmed !== true) throw unavailable;
    return { userId: id };
  });
}

type Change = { roles: RoleCode[] } | { isActive: boolean } | { memberIds: number[] };
export function changeAccount(actor: number, id: number, change: Change) {
  return writePeople(actor, 'system_admin', async tx => {
    const target = await account(tx, id);
    if (!target) throw new PeopleError(404, 'Sample account not found.');
    if (actor === id) throw new PeopleError(403, 'You cannot change your own access.');
    if ('isActive' in change) {
      if (!change.isActive && target.roles.includes('system_admin')) await keepAdmin(tx, id);
      if (target.active !== change.isActive) {
        await tx.query('UPDATE users SET is_active=$1,updated_at=now() WHERE id=$2', [change.isActive,id]);
        await audit(tx, actor, change.isActive ? 'account.reactivated' : 'account.deactivated', id);
      }
      return change;
    }
    if (!target.active) throw new PeopleError(409, 'Reactivate this account first.');
    if ('roles' in change) {
      await setRoles(tx, actor, id, target.roles, change.roles);
      return { userId:id, roles:change.roles };
    }
    const members = change.memberIds;
    if (target.roles.join() !== 'employee' || members.includes(id) || new Set(members).size !== members.length) {
      throw new PeopleError(400, 'Select other active employees.');
    }
    const valid = await tx.query(`SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id=u.id
      JOIN roles r ON r.id=ur.role_id WHERE u.id=ANY($1) AND is_active AND lower(trim(email)) LIKE '%@example.invalid'
      GROUP BY u.id HAVING count(*)=1 AND min(r.code)='employee'`, [members]);
    if (valid.rowCount !== members.length) throw new PeopleError(400, 'Select active employees only.');
    await tx.query('UPDATE supervisor_members SET active=false WHERE supervisor_id=$1', [id]);
    await tx.query(`INSERT INTO supervisor_members(supervisor_id,member_id) SELECT $1,unnest($2::int[])
      ON CONFLICT(supervisor_id,member_id) DO UPDATE SET active=true`, [id,members]);
    await audit(tx, actor, members.length ? 'team.assigned' : 'team.revoked', id);
    return { userId:id };
  });
}

export async function assignedTeam(id: number, connection: PoolClient | typeof pool = pool) {
  const result = await connection.query(`SELECT u.id,u.employee_code AS "employeeCode",u.full_name AS "fullName"
    FROM supervisor_members s JOIN users u ON u.id=s.member_id JOIN users a ON a.id=s.supervisor_id
    WHERE s.supervisor_id=$1 AND s.active AND u.is_active AND a.is_active
      AND (SELECT array_agg(code) FROM roles JOIN user_roles ON roles.id=role_id WHERE user_id=u.id)=ARRAY['employee']
      AND (SELECT array_agg(code) FROM roles JOIN user_roles ON roles.id=role_id WHERE user_id=a.id)=ARRAY['employee']
    ORDER BY u.id`, [id]);
  return result.rows;
}
