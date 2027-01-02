import { useState, type FormEvent } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { authFetch, googleAuthProvider, logOut, signInWithEmail, signInWithGoogle } from '../../lib/firebase';
import type { AccessCode } from '../../shared/types';

type Access = AccessCode | 'UNAVAILABLE';

const messages: Record<Access, [string, string]> = {
  NOT_INVITED: ['Access unavailable', 'Sign out and use your invited account. If you need access, contact your administrator.'],
  ACCOUNT_INACTIVE: ['Account inactive', 'Contact your administrator to restore access. Your learning history is still saved.'],
  PASSWORD_CHANGE_REQUIRED: ['Change your initial password', 'Choose a different password before opening your workspace. Then sign in again.'],
  PASSWORD_CHANGE_FAILED: ['Password unchanged', 'Sign out and try again or contact your administrator.'],
  INVALID_TOKEN: ['Sign in again', 'Your session expired. Sign out and sign in with the same account in this tab to recover unsent learning work.'],
  SIGN_IN_AGAIN: ['Sign in again', 'Sign out and use your new password to continue.'],
  UNAVAILABLE: ['Could not check access', 'Check your connection and try again or contact your administrator.'],
};

export function AccessForm({ access, retry }: { retry: () => void; access: Access | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [changed, setChanged] = useState(false);
  const changing = access === 'PASSWORD_CHANGE_REQUIRED' && !changed;
  const [title, description] = changed
    ? ['Password changed', 'Sign out and sign in again with your new password.']
    : access ? messages[access] ?? messages.UNAVAILABLE
    : ['Sign in to LEAD LMS', googleAuthProvider ? 'Email sign-in is limited to Sample accounts in the test environment. Existing Google users can continue with Google.'
      : 'Sample accounts only. Use a fictional password. Google sign-in is unavailable.'];

  async function attempt(action: () => Promise<unknown>, failure: string) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await action();
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password'));
    if (!access) {
      void attempt(async () => {
        if (!await signInWithEmail(String(fields.get('email')), password)) {
          setError('Use a Sample account in the test environment or contact your administrator.');
        }
      },
        'Could not sign in. Check your email and password or contact your administrator.');
      return;
    }
    if (!changing) return;
    const newPassword = String(fields.get('newPassword'));
    if (password === newPassword) return setError('Choose a password different from your initial password.');
    if (newPassword !== fields.get('confirm')) return setError('The new passwords do not match. Try again.');
    void attempt(async () => {
      const response = await authFetch('/api/auth/initial-password', {
        method: 'POST', body: JSON.stringify({ currentPassword: password, newPassword }),
      });
      if (!response.ok || (await response.json()).changed !== true) {
        setError('Could not confirm the change. Sign out and try again or contact your administrator.');
        return;
      }
      setChanged(true);
    }, 'Could not confirm the change. Check your connection and sign in again.');
  }

  return (
    <div className="space-y-4">
      <h1 className="font-display text-title font-bold tracking-tight text-primary leading-tight">{title}</h1>
      <p className="text-base leading-relaxed text-muted-foreground">{description}</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {(!access || changing) && (
        <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
          {!access && (
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input className="h-11" id="email" name="email" type="email" autoComplete="username" required />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="password">{changing ? 'Initial password' : 'Password'}</Label>
            <Input className="h-11" id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          {changing && (
            <>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input className="h-11" id="newPassword" name="newPassword" type="password" autoComplete="new-password" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm new password</Label>
                <Input className="h-11" id="confirm" name="confirm" type="password" autoComplete="new-password" required />
              </div>
            </>
          )}
          <Button className="w-full" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : changing ? 'Change password' : 'Sign in'}
          </Button>
        </form>
      )}
      {!access && googleAuthProvider && (
        <Button className="w-full" variant="outline" disabled={busy}
          onClick={() => attempt(signInWithGoogle, 'Google sign-in failed. Try again or contact your administrator.')}>
          Continue with Google
        </Button>
      )}
      {access === 'UNAVAILABLE' && <Button className="w-full" onClick={retry}>Try again</Button>}
      {access && (
        <Button className="w-full" variant={changing || access === 'UNAVAILABLE' ? 'outline' : 'default'}
          disabled={busy} onClick={() => attempt(logOut, 'Could not sign out. Please try again.')}>
          Sign out
        </Button>
      )}
    </div>
  );
}
