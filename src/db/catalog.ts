import type { Client } from 'pg';

// Compare definitions, not physical column order or generated FK/UNIQUE names.
// UNIQUE constraints and standalone unique indexes both appear in pg_index.
export async function catalog(client: Client) {
  const tables = `SELECT oid, relname FROM pg_class
    WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r','p')
      AND relname <> 'schema_migrations'`;
  async function read(query: string) {
    const result = await client.query({ text: `WITH t AS (${tables}) ${query}`, rowMode: 'array' });
    return result.rows.map(row => JSON.stringify(row)).sort();
  }
  return {
    tables: await read('SELECT relname FROM t'),
    columns: await read(`
      SELECT t.relname, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull,
             pg_get_expr(d.adbin, d.adrelid), a.attidentity, a.attgenerated
      FROM t JOIN pg_attribute a ON a.attrelid = t.oid
      LEFT JOIN pg_attrdef d ON d.adrelid = t.oid AND d.adnum = a.attnum
      WHERE a.attnum > 0 AND NOT a.attisdropped`),
    keys: await read(`
      SELECT t.relname, c.contype, pg_get_constraintdef(c.oid), c.convalidated
      FROM t JOIN pg_constraint c ON c.conrelid = t.oid WHERE c.contype IN ('p','f')`),
    checks: await read(`
      SELECT t.relname, c.conname, pg_get_constraintdef(c.oid), c.convalidated
      FROM t JOIN pg_constraint c ON c.conrelid = t.oid WHERE c.contype = 'c'`),
    indexes: await read(`
      SELECT t.relname, i.indisprimary, i.indisunique, i.indisvalid, i.indimmediate,
             CASE WHEN n.relname LIKE 'idx_%' OR n.relname LIKE 'uq_%' THEN n.relname END,
             substring(pg_get_indexdef(i.indexrelid) FROM ' USING .*')
      FROM t JOIN pg_index i ON i.indrelid = t.oid JOIN pg_class n ON n.oid = i.indexrelid`),
  };
}
