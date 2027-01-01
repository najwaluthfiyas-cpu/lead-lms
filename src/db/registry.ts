import type { PoolClient } from 'pg';
import { checkRows, previewCsv, type Registration } from '../lib/registry.ts';
import { audit, PeopleError, writePeople } from './accounts.ts';
import { pool } from './index.ts';

const progress = `
  (SELECT count(*)::int FROM completion_records WHERE user_id=u.id) AS "completedModules",
  (SELECT count(*)::int FROM module_progress WHERE user_id=u.id AND status='in_progress') AS "inProgressModules",
  (SELECT coalesce(sum(xp_delta),0)::int FROM xp_transactions WHERE user_id=u.id) AS "totalXp"`;

export async function registryList() {
  const { rows } = await pool.query(`SELECT e.employee_code AS "employeeCode", e.full_name AS "fullName",
    e.email, e.user_id IS NOT NULL AS linked, ${progress}
    FROM employee_registry e LEFT JOIN users u ON u.id=e.user_id ORDER BY e.employee_code`);
  return { registry:rows };
}

export async function accountList() {
  const { rows } = await pool.query(`SELECT coalesce(u.id,0) AS id,
    coalesce(u.employee_code,e.employee_code,'') AS "employeeCode", coalesce(u.email,e.email) AS email,
    coalesce(u.full_name,e.full_name) AS "fullName", coalesce(u.is_active,false) AS "isActive",
    u.id IS NULL AS unprovisioned, u.uid LIKE 'pending:%' AS "awaitingBinding",
    ARRAY(SELECT r.code FROM roles r JOIN user_roles ur ON r.id=ur.role_id WHERE user_id=u.id ORDER BY r.code) AS roles,
    ARRAY(SELECT member_id FROM supervisor_members WHERE supervisor_id=u.id AND active ORDER BY member_id) AS "memberIds",
    ${progress}
    FROM employee_registry e FULL JOIN users u ON u.id=e.user_id
    WHERE lower(trim(coalesce(u.email,e.email))) LIKE '%@example.invalid' ORDER BY 2,1`);
  return { users:rows };
}

async function existing(client: PoolClient | typeof pool, except?: string) {
  const { rows } = await client.query<Registration>(`SELECT employee_code AS "employeeCode",email FROM employee_registry
      WHERE employee_code IS DISTINCT FROM $1
    UNION ALL SELECT coalesce(trim(employee_code),''),trim(email) FROM users
      WHERE id IS DISTINCT FROM (SELECT user_id FROM employee_registry WHERE employee_code=$1)`, [except]);
  return rows;
}

export function register(actor: number, input: Registration, code?: string) {
  return writePeople(actor, 'learning_academy', async tx => {
    const [row] = checkRows([input], await existing(tx, code));
    if (row.status !== 'Valid') throw new PeopleError(row.status === 'Duplicate' ? 409 : 400, row.message);
    const { employeeCode, fullName, email } = row.record;
    if (code !== undefined) {
      if (code !== employeeCode) throw new PeopleError(400, 'Employee ID cannot change.');
      const { rows } = await tx.query('SELECT user_id,email FROM employee_registry WHERE employee_code=$1', [code]);
      if (!rows.length) throw new PeopleError(404, 'Record not found.');
      if (rows[0].user_id) {
        if (rows[0].email !== email) throw new PeopleError(409, 'A linked sign-in email cannot change.');
        await tx.query('UPDATE users SET full_name=$1,updated_at=now() WHERE id=$2', [fullName,rows[0].user_id]);
      }
      await tx.query('UPDATE employee_registry SET full_name=$2,email=$3 WHERE employee_code=$1', [code,fullName,email]);
    } else {
      await tx.query('INSERT INTO employee_registry(employee_code,full_name,email) VALUES($1,$2,$3)', [employeeCode,fullName,email]);
    }
    await audit(tx,actor,code ? 'registry.updated' : 'registry.created');
    return { saved:1 };
  });
}

export async function preview(csv: string) {
  return previewCsv(csv, await existing(pool));
}

export function importRecords(actor: number, csv: string, selected: number[]) {
  return writePeople(actor, 'learning_academy', async tx => {
    const result = previewCsv(csv, await existing(tx));
    const lines = new Set(selected);
    const rows = result.rows.filter(row => lines.has(row.line));
    if (result.error || !rows.length || rows.length !== selected.length || rows.some(row => row.status !== 'Valid')) {
      throw new PeopleError(400, result.error || 'Selection changed or invalid. Preview rows again. No records added.');
    }
    await tx.query(`INSERT INTO employee_registry(employee_code,full_name,email)
      SELECT * FROM unnest($1::text[],$2::text[],$3::text[])`, [
      rows.map(r => r.record.employeeCode), rows.map(r => r.record.fullName), rows.map(r => r.record.email),
    ]);
    await audit(tx,actor,'registry.imported');
    return { saved:rows.length };
  });
}
