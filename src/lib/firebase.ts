import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const isDemo = import.meta.env.MODE === 'demo';
export const auth = isDemo ? null : getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig));
export const googleAuthProvider = isDemo ? null : new GoogleAuthProvider();
googleAuthProvider?.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = async () => {
  if (!auth || !googleAuthProvider) throw new Error('Login tidak tersedia di mode contoh');
  return signInWithPopup(auth, googleAuthProvider);
};
export const logOut = async () => {
  if (auth) await signOut(auth);
};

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
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
