// Only the local builder aliases the two Firebase client imports here.
// The session proof is HttpOnly. Each loaded tab binds requests to the same login.
export const initializeApp = () => ({});
export const getApps = () => [];
export const getApp = initializeApp;
export class GoogleAuthProvider { setCustomParameters() {} }
export function signInWithPopup() { throw Error('Google is disabled for Sample accounts.'); }

const listeners = new Set();
async function request(method, body) {
  const response = await fetch('/sample-session',{
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), cache:'no-store',
  });
  if (!response.ok) throw Error('Sample sign-in unavailable.');
  const {nonce} = await response.json();
  auth.currentUser = nonce ? {getIdToken:async()=>nonce} : null;
  if (method!=='GET') for (const listener of listeners) listener(auth.currentUser);
}
const auth = {currentUser:null,authStateReady:()=>ready};
const ready = request('GET').catch(()=>{});
export const getAuth = () => auth;
export function onAuthStateChanged(_, listener) {
  listeners.add(listener);
  void ready.then(()=>{ if (listeners.has(listener)) listener(auth.currentUser); });
  return ()=>listeners.delete(listener);
}
export const signInWithEmailAndPassword = (_,email,password) => request('POST',{email,password});
export const signOut = async () => request('DELETE',{nonce:await auth.currentUser?.getIdToken()});
