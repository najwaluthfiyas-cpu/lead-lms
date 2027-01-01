import { createHash } from 'node:crypto';
import type { RequestHandler, Response } from 'express';
import { pool } from '../db/index.ts';

// PostgreSQL owns both the clock and the counter. One row per opaque subject,
// reused on expiry. Never trust a forwarding header from an unconfigured proxy.
export async function limited(res: Response, kind: 'login' | 'write', subject: string) {
  const bucket = createHash('sha256').update(kind + ':' + subject).digest('hex');
  const { rows } = await pool.query<{ hits:number; retry:number }>(`
    INSERT INTO request_windows AS w (bucket, expires_at, hits)
      VALUES ($1, statement_timestamp() + interval '60 seconds', 1)
    ON CONFLICT (bucket) DO UPDATE SET
      hits = CASE WHEN w.expires_at <= statement_timestamp() THEN 1 ELSE least(w.hits + 1, 61) END,
      expires_at = CASE WHEN w.expires_at <= statement_timestamp() THEN EXCLUDED.expires_at ELSE w.expires_at END
    RETURNING hits, greatest(1,ceil(extract(epoch FROM expires_at-clock_timestamp())))::int AS retry
  `, [bucket]);
  if (rows[0].hits <= 60) return false;
  res.set('Retry-After', String(rows[0].retry)).status(429).json({ error:'Too many requests. Try again later.' });
  return true;
}

export const loginLimit: RequestHandler = async (req, res, next) => {
  try {
    if (!await limited(res, 'login', req.socket.remoteAddress ?? 'unknown')) next();
  } catch {
    res.status(503).json({ error:'Could not check access. Try again.' });
  }
};
