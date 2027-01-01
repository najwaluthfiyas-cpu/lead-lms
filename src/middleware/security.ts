import { randomUUID } from 'node:crypto';
import type { ErrorRequestHandler, RequestHandler } from 'express';

export function validateProduction() {
  const env = process.env;
  const invalid = ['SQL_HOST','SQL_DB_NAME','SQL_USER','SQL_PASSWORD','SQL_PORT',
    'FIREBASE_PROJECT_ID','FIREBASE_WEB_API_KEY'].filter(name => !env[name]?.trim());
  for (const name of ['SQL_PORT','PORT']) {
    const value = env[name] ?? '3000';
    if (!/^\d{1,5}$/.test(value) || +value < 1 || +value > 65535) invalid.push(name);
  }
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(env.FIREBASE_PROJECT_ID ?? '')) invalid.push('FIREBASE_PROJECT_ID');
  if (!/^[\w-]+$/.test(env.FIREBASE_WEB_API_KEY ?? '')) invalid.push('FIREBASE_WEB_API_KEY');
  // The Admin SDK accepts unsigned emulator tokens when this is set.
  if (env.FIREBASE_AUTH_EMULATOR_HOST) invalid.push('FIREBASE_AUTH_EMULATOR_HOST');
  if (invalid.length) {
    console.error('Check configuration:', [...new Set(invalid)].join(', '));
    throw new Error('Invalid settings');
  }
}

export function securityHeaders(project: string): RequestHandler {
  const policy = [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "form-action 'self'", "script-src 'self' https://apis.google.com https://www.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://lh3.googleusercontent.com https://i.ytimg.com",
    "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com",
    "media-src 'self'",
    'frame-src https://' + project + '.firebaseapp.com https://www.youtube-nocookie.com',
  ].join('; ');
  return (req, res, next) => {
    const requestId = randomUUID();
    res.set({
      'X-Request-ID': requestId,
      'Content-Security-Policy': policy,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cache-Control': 'no-store',
    });
    res.once('finish', () => console.info(JSON.stringify({ requestId, status:res.statusCode })));
    if (/^\/api(?:\/|$)/i.test(req.path) && req.get('Sec-Fetch-Site') === 'cross-site') {
      res.status(403).json({ error:'Access denied.' });
      return;
    }
    next();
  };
}

export const safeError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) return res.destroy();
  const status = [400,403,404,413,415].includes(error?.status) ? error.status : 500;
  res.status(status).json({ error: status === 413 ? 'Request too large.' : 'Could not process request.' });
};
