import type { PoolClient } from 'pg';
import { createHash } from 'node:crypto';
import { assignedTeam, PeopleError } from './accounts.ts';
import { pool } from './index.ts';
import { reportCsv, summarize, type RecordedAttempt } from './report-metrics.ts';
import type { Filters, ProgressRow, ReportRow } from '../shared/reports.ts';
import type { ReportRoute } from '../lib/demoAdmin.ts';

function denied(): never { throw new PeopleError(403,'Check your report access.'); }

export async function reportAccess<T>(actor:number, team:boolean,
  work:(tx:PoolClient,members:number[])=>Promise<T>) {
  const tx = await pool.connect();
  try {
    await tx.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    // Take the S22 account lock before the first snapshot. Role and team
    // changes use EXCLUSIVE. Concurrent report readers can still proceed.
    await tx.query('LOCK TABLE users, user_roles IN ROW SHARE MODE');
    const actorRow = await tx.query(`SELECT 1 FROM users u WHERE u.id=$1 AND u.is_active
      AND lower(trim(email)) LIKE '%@example.invalid'
      AND ARRAY(SELECT code FROM roles JOIN user_roles ON role_id=roles.id WHERE user_id=u.id)=ARRAY[$2::text]`,
      [actor,team?'employee':'learning_academy']);
    if (!actorRow.rowCount) denied();
    const members = team ? (await assignedTeam(actor,tx)).map(m=>Number(m.id)) : [];
    if (team && !members.length) denied();
    const data = await work(tx,members);
    await tx.query('COMMIT');
    return data;
  } catch(error) {
    await tx.query('ROLLBACK');
    throw error;
  } finally { tx.release(); }
}

const employee = `u.is_active AND lower(trim(u.email)) LIKE '%@example.invalid'
  AND ARRAY(SELECT code FROM roles JOIN user_roles ON role_id=roles.id WHERE user_id=u.id)=ARRAY['employee']`;
const publication = `FROM learning_modules m JOIN LATERAL (
  SELECT published_by FROM module_editions WHERE module_id=m.id ORDER BY revision DESC LIMIT 1
) edition ON true JOIN users author ON author.id=m.created_by JOIN users publisher ON publisher.id=edition.published_by
WHERE m.status='published' AND lower(trim(author.email)) LIKE '%@example.invalid'
  AND lower(trim(publisher.email)) LIKE '%@example.invalid'`;
const owned = publication + ' AND m.created_by=$1 AND edition.published_by=$1';

export async function teamProgress(tx:PoolClient, members:number[], id:number) {
  if (!members.includes(id)) denied();
  const { rows } = await tx.query<Pick<ProgressRow,'moduleId'|'title'|'status'>>(`
    SELECT m.id AS "moduleId",m.title,coalesce(p.status,'not_started') AS status
    FROM (SELECT m.id,m.title ${publication}) m CROSS JOIN users u
    LEFT JOIN module_progress p ON p.module_id=m.id AND p.user_id=u.id
    WHERE u.id=$1 AND ${employee} ORDER BY m.id`,[id]);
  return { modules:rows };
}

const period = `SELECT coalesce($2::date::timestamp AT TIME ZONE 'Asia/Jakarta','-infinity') AS since,
  least(coalesce(($3::date+1)::timestamp AT TIME ZONE 'Asia/Jakarta','infinity'),statement_timestamp()) AS until`;

export async function worksheet(tx:PoolClient, actor:number, filters:Filters, id:number) {
  const { rows } = await tx.query(`WITH dates AS (${period})
    SELECT w.response_text AS response,w.action_plan AS plan
    FROM (SELECT m.id ${owned}) m JOIN worksheet_submissions w ON w.module_id=m.id
    JOIN users u ON u.id=w.user_id CROSS JOIN dates
    WHERE ${employee} AND u.id=$4 AND m.id=$5 AND ($6::text IS NULL OR u.department=$6)
      AND w.status='submitted' AND w.submitted_at>=since AND w.submitted_at<until`,
    [actor,filters.from,filters.through,id,filters.moduleId,filters.department]);
  if (!rows.length) denied();
  return rows[0];
}

// Aggregate each one-to-many source independently. Joining raw attempts
// to ledger entries would multiply both scores and XP on retries.
const details = `WITH dates AS (${period}), cohort AS (
  SELECT u.id AS uid,u.full_name,u.department,m.id AS mid,m.title,since,until,p.id AS pid,
    CASE WHEN p.completed_at<until THEN 'completed' WHEN p.started_at<until THEN 'in_progress'
      ELSE 'not_started' END AS status,
    CASE WHEN p.last_accessed_at<until THEN p.completed_stages END AS finished
  FROM users u CROSS JOIN (SELECT m.id,m.title,m.published_at ${owned}) m CROSS JOIN dates
  LEFT JOIN module_progress p ON p.user_id=u.id AND p.module_id=m.id
  WHERE ${employee} AND ($4::int IS NULL OR m.id=$4) AND ($5::text IS NULL OR u.department=$5)
    AND since<until AND u.created_at<until AND m.published_at<until
    AND (p.completed_at IS NULL OR p.completed_at>=since OR p.last_accessed_at>=since)
)
SELECT uid AS "userId",full_name AS name,department,mid AS "moduleId",title,status,
  coalesce(x.base,0)::int AS base,coalesce(x.bonus,0)::int AS bonus,coalesce(x.total,0)::int AS total,
  EXISTS(SELECT 1 FROM worksheet_submissions w WHERE w.user_id=uid AND w.module_id=mid
    AND w.status='submitted' AND w.submitted_at>=since AND w.submitted_at<until) AS submitted,
  ARRAY(SELECT DISTINCT to_char(date_trunc('week',e.occurred_at AT TIME ZONE 'Asia/Jakarta'),'YYYY-MM-DD')
    FROM activity_events e WHERE e.user_id=uid AND e.module_id=mid AND e.is_qualifying_for_streak
      AND e.occurred_at>=since AND e.occurred_at<until ORDER BY 1) AS weeks,
  (SELECT s.title FROM learning_positions l JOIN learning_stages s ON s.stage_key=l.stage_key AND s.module_id=mid
    WHERE l.progress_id=pid AND finished IS NOT NULL) AS stage,
  ARRAY(SELECT s.title FROM learning_stages s WHERE s.module_id=mid AND finished ? s.stage_key
    ORDER BY s.sort_order,s.id) AS finished,
  coalesce(a.history,'[]') AS attempts
FROM cohort
LEFT JOIN LATERAL (
  SELECT sum(xp_delta) FILTER(WHERE transaction_type='base') AS base,
    sum(xp_delta) FILTER(WHERE transaction_type='bonus') AS bonus,sum(xp_delta) AS total
  FROM xp_transactions WHERE user_id=uid AND module_id=mid AND awarded_at>=since AND awarded_at<until
) x ON true
LEFT JOIN LATERAL (
  SELECT jsonb_agg(jsonb_build_object('at',to_char(t.attempted_at AT TIME ZONE 'Asia/Jakarta','YYYY-MM-DD HH24:MI:SS'),
    'score',t.score_percent,'passed',t.passed,'answers',t.answers,'revision',v.revision,
    'questions',coalesce((SELECT stage->'activityConfig'->'questions' FROM jsonb_array_elements(v.snapshot->'stages') stage
      WHERE stage->>'stageType'='evaluation' LIMIT 1),'[]')) ORDER BY t.attempted_at,t.id) AS history
  FROM evaluation_attempts t LEFT JOIN LATERAL (
    SELECT revision,snapshot FROM module_editions WHERE module_id=mid AND published_at<=t.attempted_at
    ORDER BY revision DESC LIMIT 1
  ) v ON true
  WHERE t.user_id=uid AND t.module_id=mid AND t.attempted_at>=since AND t.attempted_at<until
) a ON true ORDER BY mid,uid`;

export async function academyReport(tx:PoolClient, actor:number, route:ReportRoute, filters:Filters, version?:string) {
  const { rows:modules } = await tx.query<{id:number;title:string}>(`SELECT m.id,m.title ${owned} ORDER BY m.id`,[actor]);
  if (filters.moduleId && !modules.some(m=>m.id===filters.moduleId)) denied();
  const { rows } = await tx.query<{department:string}>(`SELECT DISTINCT department FROM users u
    WHERE ${employee} AND u.department IS NOT NULL AND EXISTS(SELECT m.id ${owned}) ORDER BY department`,[actor]);
  const result = await tx.query<Omit<ReportRow,'attempts'|'best'> & {attempts:RecordedAttempt[]}>(details,
    [actor,filters.from,filters.through,filters.moduleId,filters.department]);
  const report = summarize({route,filters,modules,departments:rows.map(r=>r.department)},result.rows);
  const current = createHash('sha256').update(JSON.stringify(report)).digest('hex');
  if (!version) return { ...report, version:current };
  if (version!==current) throw new PeopleError(409,'Results changed. Refresh before downloading.');
  const csv = reportCsv(report);
  await tx.query(`INSERT INTO audit_logs(actor_user_id, action, resource_type, resource_id,after_state)
    VALUES($1,'report.exported','learning_reports',$2,$3)`,
    [actor,route,{ moduleId:filters.moduleId, from:filters.from, through:filters.through,
      departmentFiltered:filters.department!==undefined, rows:report.rows.length, version }]);
  return csv;
}
