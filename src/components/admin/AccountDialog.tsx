import { useState } from 'react';
import { updatePeople } from '../../lib/demoActions';
import type { Account, AccountAction } from '../../lib/registry';
import { ROLE_LABELS, type RoleCode } from '../../shared/types';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

const labels = {
  team: 'Supervisor access', assign: 'Change role', provision: 'Provision account', deactivate: 'Deactivate', reactivate: 'Reactivate',
};

export function AccountDialog({ item, kind, onChange, employees = [] }: {
  item: Account;
  employees?: Account[];
  kind: AccountAction['kind'];
  onChange: (accounts: Account[], message: string) => void;
}) {
  const [open, show] = useState(false);
  const [role, choose] = useState<RoleCode>(item.roles[0] ?? 'employee');
  const [members, setMembers] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const needsRole = kind === 'assign' || kind === 'provision';

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const id = item.id;
      const snapshot = await updatePeople(kind === 'team' ? {kind,id,memberIds:members}
        : needsRole ? { kind, id, role } : { kind, id }, item);
      if (!snapshot.users) throw new Error('Refresh your accounts.');
      const next = snapshot.users.find(user => id ? user.id === id : user.employeeCode === item.employeeCode)!;
      show(false);
      onChange(snapshot.users, kind === 'team' ? `Assigned team members: ${members.length}.` : `${item.employeeCode || item.fullName} · ${ROLE_LABELS[next.roles[0]] || 'No role'} · ${!next.isActive ? 'Inactive' : next.awaitingBinding ? 'First sign-in required' : 'Active'}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the sample account. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={next => {
    if (busy) return;
    if (next) { setMembers(item.memberIds?.filter(id => employees.some(e => e.id === id)) ?? []); choose(item.roles[0] ?? 'employee'); setError(''); }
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
      {kind === 'team' && <fieldset>
        <legend>Assign team members to grant Supervisor access. Clear all to revoke access.</legend>
        {employees.map(e => <label className="flex min-h-11 items-center gap-2" key={e.id}>
          <input type="checkbox" checked={members.includes(e.id)} onChange={event =>
            setMembers(event.target.checked ? [...members,e.id] : members.filter(id => id !== e.id))} />
          {e.fullName} · {e.employeeCode}
        </label>)}
        {!employees.length && <p>No other active employees.</p>}
        <Button variant="outline" onClick={() => setMembers([])}>Clear all</Button>
      </fieldset>}
      {kind === 'provision' && <p>{import.meta.env.MODE === 'demo' ? 'Sample account only. No password will be created or sent.'
        : 'Test provider only. The employee must change their initial password at first sign-in.'}</p>}
      {kind === 'assign' && <p>This replaces the current sample role.</p>}
      {!needsRole && kind !== 'team' && <p>{kind === 'deactivate' ? 'Turn off sample account access?' : 'Restore sample account access?'} Learning history will be preserved.</p>}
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
