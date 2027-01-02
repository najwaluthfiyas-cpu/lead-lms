import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { catalog } from './catalog.ts';

// PostgreSQL 16 catalog after each file on an empty database. For db:push
// only the full S20–S26 snapshots are recognized. Never accept a partial match.
const expected: Record<string, string> = {
  '0000_baseline.sql': '3e5f2776f3d09e02e5dfe3b0c344ed583e0385b8964084eb2be26661ae84c17b',
  '0001_create_system_test_records.sql': 'c3fd514b71a7e7c8f05fa3fc1bfc98d911960227d07afb949637b76aa1bdf304',
  '0002_core_learning_experience.sql': '0e12166f68efa7511fcdda3707a8e3def7b5a90d9af3be005aeedd2fa7f55b0a',
  '0003_knowledge_hub.sql': 'f755aad066b7d38660f03241ad8b0a0f983666d00323cf1930809fc2d438b3e0',
  '0004_learning_community.sql': '9970c7939499057acb3f75ad5b6edf576779ddf63646bfdb4a61eb10133aa1af',
  '0005_ai_companion_and_interests.sql': '5b453a48ef34e587533ad26c569b5ab191864741382857a2da93dee65f366622',
  '0006_learning_modules_topics.sql': '1a522023b320163164ce479821124de93496767d7008a5b3110f75cc30807df7',
  '0007_learning_constraints.sql': '305ff2ea9252a77298057f909145cf529b1304839a4acf5202e84d02a613ef92',
  '0008_password_access.sql': 'a92b1bba5f7755c4d16da73bdf2dc55747f6ffb530a34116918229ea98be1060',
  '0009_employee_registry.sql': '3079642f096bb435c2d3e150915db9f077cfa9f205a65514f5aedbfec007fd6e',
  '0010_request_windows.sql': 'cd9c8c073a00d03411dc6622894353c3bf43f39753427499a7c6063b1067b648',
  '0011_activity_responses.sql': '29a673eed0917de78c8c2b47f16377f038d6b0f65c51cdae133c4eb4588edb1c',
  '0012_module_edits.sql': '25f6a464ed9329dc407bc5f78e613e5c8c80746a22f9c11d0eac4c59b63a4c81',
  '0013_module_editions.sql': '67ca5ca275d057b8338b9a4dc29480e530be01241b5351139cce01b0a744b0ec',
  '0014_content.sql': '05cf7fa35e177ce0f63a3299805a809fed0b26c0fcd53835c520073c1082e271',
};
const pushVersions = ['0007_learning_constraints.sql', '0008_password_access.sql', '0009_employee_registry.sql',
  '0010_request_windows.sql', '0011_activity_responses.sql', '0012_module_edits.sql', '0013_module_editions.sql', '0014_content.sql'];
class MigrationError extends Error {}
const digest = (text: string) => createHash('sha256').update(text).digest('hex');

async function loadMigrations() {
  const folder = new URL('../../drizzle/', import.meta.url);
  const names = (await readdir(folder)).filter(name => name.endsWith('.sql')).sort();
  if (names.join() !== Object.keys(expected).join()) {
    throw new MigrationError('Check migration files and catalog snapshots.');
  }
  return Promise.all(names.map(async filename => {
    const sql = (await readFile(new URL(filename, folder), 'utf8')).replaceAll('\r\n', '\n');
    return { filename, sql, checksum: digest(sql) };
  }));
}

async function migrate() {
  const files = await loadMigrations();
  const { SQL_HOST, SQL_PORT, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD, SQL_DB_NAME } = process.env;
  if (!SQL_HOST || !SQL_ADMIN_USER || !SQL_ADMIN_PASSWORD || !SQL_DB_NAME) {
    throw new MigrationError('Missing SQL_HOST, SQL_DB_NAME or SQL_ADMIN_* settings.');
  }
  const client = new Client({
    host: SQL_HOST, port: Number(SQL_PORT || 5432), user: SQL_ADMIN_USER,
    password: SQL_ADMIN_PASSWORD, database: SQL_DB_NAME, connectionTimeoutMillis: 15000,
  });
  await client.connect();
  try {
    // Session lock spans individual commits and is released on disconnect.
    await client.query("SELECT pg_advisory_lock(hashtext('lead-lms:schema_migrations'))");
    await client.query('SET search_path = public');
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename text PRIMARY KEY,
        checksum text NOT NULL,
        applied_at timestamptz NOT NULL DEFAULT clock_timestamp()
      )`);
    const { rows } = await client.query<{ filename: string; checksum: string }>(
      'SELECT filename, checksum FROM schema_migrations ORDER BY filename',
    );
    if (rows.some((row, i) => row.filename !== files[i]?.filename || row.checksum !== files[i].checksum)) {
      throw new MigrationError('Migration history or file checksum mismatch.');
    }
    const current = await catalog(client);
    const signature = digest(JSON.stringify(current));
    // A previously recorded S20 catalog must still be S20. Replay the
    // idempotent prefix for untracked pushes, atomically through its snapshot.
    const pushVersion = rows.length === 0 || rows.length < 8 && signature === expected[pushVersions[0]]
      ? pushVersions.find(name => expected[name] === signature) : undefined;
    const valid = rows.length === 0 ? current.tables.length === 0 : signature === expected[rows.at(-1)!.filename];
    if (!pushVersion && !valid) throw new MigrationError('Unexpected database schema. No migration applied.');
    const pending = files.slice(rows.length);
    if (!pending.length) await client.query('COMMIT');
    for (const [index, file] of pending.entries()) {
      if (index > 0 && (!pushVersion || file.filename > pushVersion)) await client.query('BEGIN');
      console.log('Applying', file.filename);
      // A verified S26 push may already contain mandatory feedback. Replaying
      // 0007 would temporarily forbid it. Baseline the exact snapshot only.
      if (!pushVersion || pushVersion < '0012_module_edits.sql' || file.filename > pushVersion) await client.query(file.sql);
      const target = pushVersion && file.filename <= pushVersion ? signature : expected[file.filename];
      if (digest(JSON.stringify(await catalog(client))) !== target) {
        throw new MigrationError('Unexpected schema after ' + file.filename);
      }
      await client.query('INSERT INTO schema_migrations (filename, checksum) VALUES ($1, $2)',
        [file.filename, file.checksum]);
      if (!pushVersion || file.filename >= pushVersion) await client.query('COMMIT');
    }
    console.log('Migrations applied:', pending.length);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

migrate().catch((error: unknown) => {
  // PostgreSQL diagnostics can include connection details or row values.
  const code = error instanceof Error && 'code' in error ? String(error.code) : undefined;
  console.error('Migration failed.', error instanceof MigrationError ? error.message : code ?? 'Check PostgreSQL.');
  process.exitCode = 1;
});
