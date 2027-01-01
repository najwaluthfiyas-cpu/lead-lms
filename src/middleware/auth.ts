import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { syncAuthenticatedUser } from '../db/repository.ts';
import type { AuthUserProfile, RoleCode } from '../shared/types.ts';

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  currentUser?: AuthUserProfile;
}

export type VerifyToken = (token: string) => Promise<DecodedIdToken>;

export const createRequireAuth = (
  verifyToken: VerifyToken = token => adminAuth.verifyIdToken(token),
) => async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing bearer token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty bearer token.' });
    return;
  }

  let decoded: DecodedIdToken;
  try {
    decoded = await verifyToken(token);
  } catch {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token.' });
    return;
  }

  if (!decoded.email || decoded.email_verified !== true) {
    res.status(403).json({ error: 'Forbidden: Verified email claim is required.' });
    return;
  }

  try {
    const profile = await syncAuthenticatedUser({
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: decoded.email_verified === true,
      displayName: typeof decoded.name === 'string' ? decoded.name : null,
      avatarUrl: typeof decoded.picture === 'string' ? decoded.picture : null,
      ipAddress: req.ip ?? null,
      userAgent: req.get('user-agent') ?? null,
    });

    if (!profile.isActive) {
      res.status(403).json({ error: 'Forbidden: User account is deactivated.' });
      return;
    }

    req.firebaseUser = decoded;
    req.currentUser = profile;
    next();
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCOUNT_CONFLICT') {
      res.status(409).json({
        error: 'Account conflict: This email is already linked to another identity.',
      });
      return;
    }
    console.error('Failed to sync authenticated user in middleware:', error);
    res.status(500).json({ error: 'Authentication service failed to load user profile.' });
  }
};

export const requireRole = (...allowedRoles: RoleCode[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const user = req.currentUser;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Sign-in required.' });
      return;
    }

    const hasAllowedRole = user.roles.some((role) => allowedRoles.includes(role));
    if (!hasAllowedRole) {
      res.status(403).json({
        error: 'Forbidden: You do not have permission to access this resource.',
      });
      return;
    }

    next();
  };
};
