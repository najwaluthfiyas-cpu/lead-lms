import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export function verifyFirebaseToken(token: string) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId || process.env.FIREBASE_AUTH_EMULATOR_HOST) return Promise.reject(new Error('Unavailable'));
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return getAuth(app).verifyIdToken(token);
}
