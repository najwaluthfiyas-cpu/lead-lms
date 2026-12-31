import { useState } from 'react';
import { updatePeople } from '../../lib/demoActions';
import type { Account, AccountAction } from '../../lib/registry';
import { ROLE_LABELS, type RoleCode } from '../../shared/types';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

const labels = {
  assign: 'Change role', provision: 'Provision account', deactivate: 'Deactivate', reactivate: 'Reactivate',
};

export function AccountDialog({ item, kind, onChange }: {
  item: Account;
  kind: AccountAction['kind'];
  onChange: (accounts: Account[], message: string) => void;
}) {
  const [open, show] = useState(false);
  const [role, choose] = useState<RoleCode>(item.roles[0] ?? 'employee');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const needsRole = kind === 'assign' || kind === 'provision';

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const id = item.id;
      const snapshot = await updatePeople(needsRole ? { kind, id, role } : { kind, id });
      if (!snapshot.users) throw new Error('Check your demo role.');
      const next = snapshot.users.find(user => user.id === id)!;
      show(false);
      onChange(snapshot.users, `${item.employeeCode} · ${ROLE_LABELS[next.roles[0]]} · ${next.isActive ? 'Active' : 'Inactive'}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the sample account. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={next => {
    if (busy) return;
    if (next) { choose(item.roles[0] ?? 'employee'); setError(''); }
    show(next);
  }}>
    <DialogTrigger asChild>
      <Button variant={kind === 'provision' ? 'default' : 'outline'}>{labels[kind]}</Button>
    </DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-auto text-sm [overflow-wrap:anywhere] [&>button.absolute]:size-11">
      <DialogTitle className="pr-10 leading-tight">{labels[kind]}</DialogTitle>
      <DialogDescription>{item.fullName} · {item.employeeCode} · {item.email}</DialogDescription>
      {needsRole && <label>Account role
        <select value={role} className="mt-1 h-11 w-full rounded-md border bg-card px-3"
          onChange={event => choose(event.target.value as RoleCode)}>
          {Object.entries(ROLE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>}
      {kind === 'provision' && <p>Sample account only. No password will be created or sent.</p>}
      {kind === 'assign' && <p>This replaces the current sample role. Your demo role stays the same.</p>}
      {!needsRole && <p>{kind === 'deactivate' ? 'Turn off sample account access?' : 'Restore sample account access?'} Learning history will be preserved.</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={busy} onClick={() => show(false)}>Cancel</Button>
        <Button disabled={busy || (kind === 'assign' && role === item.roles[0])} onClick={() => void confirm()}>
          Confirm
        </Button>
      </div>
    </DialogContent>
  </Dialog>;
}
