import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import type { AccessCode, SignInMethods } from '../shared/types';

const projectId = document.querySelector<HTMLMetaElement>('meta[name="firebase-project"]')?.content || 'sample-s23';
const firebaseConfig = {
  projectId, authDomain: projectId + '.firebaseapp.com',
  apiKey: document.querySelector<HTMLMetaElement>('meta[name="firebase-web-key"]')?.content || 'sample-only',
};

export const isDemo = import.meta.env.MODE === 'demo';
export const auth = isDemo ? null : getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig));
export const googleAuthProvider = auth?.app ? new GoogleAuthProvider() : null;
googleAuthProvider?.setCustomParameters({ prompt: 'select_account' });

export async function signInWithEmail(email: string, password: string) {
  if (!auth) throw new Error('Sign-in is unavailable.');
  // No login credentials leave this form unless a test app has a password adapter.
  const response = await fetch('/api/auth/methods', { cache: 'no-store' });
  const methods: SignInMethods = await response.json();
  if (!response.ok || methods.samplePassword !== true || !email.trim().toLowerCase().endsWith('@example.invalid')) {
    return false;
  }
  await signInWithEmailAndPassword(auth, email.trim(), password);
  return true;
}

export const signInWithGoogle = async () => {
  if (!auth || !googleAuthProvider) throw new Error('Sign-in is unavailable in the demo.');
  const response = await fetch('/api/auth/methods', { cache: 'no-store' });
  if (!response.ok) throw new Error('Sign-in is unavailable.');
  return signInWithPopup(auth, googleAuthProvider);
};
export const logOut = async () => {
  if (auth) await signOut(auth);
};

const accessEvents = new EventTarget();
export function onAccessDenied(handle: (code: AccessCode) => void) {
  const listener = (event: Event) => handle((event as CustomEvent<AccessCode>).detail);
  accessEvents.addEventListener('denied', listener);
  return () => accessEvents.removeEventListener('denied', listener);
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  if (import.meta.env.MODE === 'demo') {
    const { demoFetch } = await import('../demo');
    return demoFetch(input, init);
  }
  if (!auth) throw new Error('Authentication required');
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentication required. Please sign in.');
  }
  const token = await user.getIdToken().catch((error: unknown) => {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : null;
    if (user === auth?.currentUser && (code === 'auth/user-token-expired' || code === 'auth/invalid-user-token')) {
      accessEvents.dispatchEvent(new CustomEvent('denied', {detail:'INVALID_TOKEN'}));
    }
    throw new Error('Could not verify your session. Check your connection and try again.');
  });
  if (user !== auth.currentUser) throw new Error('Session changed. Sign in again.');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(input, { ...init, headers });
  if (!input.startsWith('/api/auth/') && (response.status === 401 || response.status === 403)) {
    const code = (await response.clone().json().catch(() => null))?.code;
    // Role-specific denials leave the rest of the workspace available.
    if (user === auth.currentUser && ['ACCOUNT_INACTIVE', 'NOT_INVITED', 'INVALID_TOKEN',
      'PASSWORD_CHANGE_REQUIRED', 'SIGN_IN_AGAIN'].includes(code)) {
      accessEvents.dispatchEvent(new CustomEvent('denied', { detail: code }));
    }
  }
  return response;
}
