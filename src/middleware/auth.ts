import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { verifyFirebaseToken } from '../lib/firebase-admin.ts';
import { syncAuthenticatedUser, type AccessOptions } from '../db/access.ts';
import { limited } from './limits.ts';
import { db } from '../db/index.ts';
import { auditLogs } from '../db/schema.ts';
import type { AccessCode, AuthUserProfile, RoleCode } from '../shared/types.ts';

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  currentUser?: AuthUserProfile;
}

export type VerifyToken = (token: string) => Promise<DecodedIdToken>;

export const createRequireAuth = (
  verifyToken: VerifyToken = verifyFirebaseToken,
  options: AccessOptions = {},
  changePassword = false,
) => async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  res.set('Cache-Control', 'no-store');
  async function deny(code: AccessCode) {
    // /api/auth was charged before parsing. Bound every other failed
    // authentication by the same socket IP budget before writing audit rows.
    if (!req.route.path.startsWith('/api/auth/') &&
        await limited(res, 'login', req.socket.remoteAddress ?? 'unknown')) return;
    await db.insert(auditLogs).values({
      action: 'auth.denied', resourceType: 'authentication', afterState: { code, email: '***@***' },
    });
    res.status(code === 'INVALID_TOKEN' ? 401 : 403).json({ code, error: 'Access denied.' });
  }

  try {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    const identity = token ? await verifyToken(token).catch(() => null) : null;
    if (!identity) return await deny('INVALID_TOKEN');
    // A tracked Knowledge Hub read also records usage. Count it even for implicit HEAD.
    const recordsUsage = req.route.path === '/api/knowledge/resources/:resourceId' && req.query.track !== 'false';
    const writes = !['GET','HEAD'].includes(req.method) || recordsUsage;
    if (writes && identity.uid && await limited(res, 'write', identity.uid)) return;

    const result = await syncAuthenticatedUser(identity, options, changePassword ? { body: req.body } : undefined);
    if ('code' in result) return await deny(result.code);
    if ('changed' in result) {
      res.json({ changed: true });
      return;
    }
    req.firebaseUser = identity;
    req.currentUser = result.profile;
    next();
  } catch {
    // Neither provider errors nor PostgreSQL diagnostics are safe to log.
    res.status(503).json({ error: 'Could not verify access. Please try again.' });
  }
};

export const requireRole = (...allowedRoles: RoleCode[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const user = req.currentUser;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Sign-in required.' });
      return;
    }

    // Preserve explicit legacy employee access. Staff tools follow the active
    // primary role, including accounts with an older secondary staff grant.
    const hasAllowedRole = allowedRoles.includes(user.primaryRole) ||
      (allowedRoles.includes('employee') && user.roles.includes('employee'));
    if (!hasAllowedRole) {
      res.status(403).json({
        error: 'Forbidden: You do not have permission to access this resource.',
      });
      return;
    }

    next();
  };
};
