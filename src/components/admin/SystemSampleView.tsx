import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { ROLE_LABELS } from '../../shared/types';
import type { SystemSample } from '../../lib/demoAdmin';
import type { AdminRoute } from '../layout/AppShell';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { AccountDialog } from './AccountDialog';
import { ProgressDialog } from './EmployeeRegistry';
import { EmptyState } from '../ui/feedback';
import { Input } from '../ui/input';

interface Props extends SystemSample {
  actor?: number;
  route: AdminRoute;
  navigate: (route: AdminRoute) => void;
}

export function SystemSampleView({ users: initial, route, navigate, actor = 14 }: Props) {
  const [users, setUsers] = useState(initial);
  const [notice, announce] = useState('');
  const status = useRef<HTMLParagraphElement>(null);
  function update(next: SystemSample['users'], message: string) {
    setUsers(next);
    announce(message);
    requestAnimationFrame(() => status.current?.focus());
  }
  const [query, search] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const heading = 'font-display text-[22px] font-bold text-primary';
  if (route === 'admin-dashboard') {
    const pending = users.filter(user => !user.roles.length).length;
    const active = users.filter(user => user.isActive).length;
    return <>
      <h2 className={heading}>Today’s priorities</h2>
      <Card className="space-y-3 p-5">
        <h3 className="text-base font-semibold">{pending ? `${pending} awaiting provisioning` : 'Check inactive accounts'}</h3>
        <p>Review the status of sample accounts before granting access.</p>
        <Button onClick={() => navigate('user-management')}>Review user access</Button>
      </Card>
      <h3 className="text-lg font-semibold text-primary">Account summary</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Pending', pending], ['Active', active], ['Inactive', users.length - active - pending]].map(([label, value]) =>
          <Card key={label} className="p-5"><p>{label}</p><p className={heading}>{value}</p></Card>)}
      </div>
    </>;
  }
  if (route === 'system-settings') return <>
    <h2 className={heading}>System status and access</h2>
    <Card className="space-y-3 p-5">
      <h3 className="text-base font-semibold">System status unknown</h3>
      <p>Live monitoring is not configured in this demo. Configuration changes and restore operations are locked.</p>
    </Card>
    <Card className="space-y-4 p-5">
      <h3 className="text-base font-semibold">Sample sign-in policy</h3>
      <p>Email and a unique initial password. A password change is required at first sign-in.</p>
      <p className="text-muted-foreground">This demo uses a role selector. It does not create accounts or passwords.</p>
    </Card>
    <Card className="space-y-4 p-5">
      <h3 className="text-base font-semibold">Roles</h3>
      <ul className="list-disc space-y-2 pl-5">{Object.values(ROLE_LABELS).map(label => <li key={label}>{label}</li>)}</ul>
      <p>Supervisor access is limited to an employee’s assigned team. It does not grant admin access.</p>
    </Card>
  </>;
  const results = users.filter(user => [user.employeeCode, user.email, user.fullName, ...user.roles.map(r => ROLE_LABELS[r])]
    .join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <h2 className={heading}>User accounts</h2>
    <label className="block">Search by name, email, ID, or role
      <Input className="mt-1 h-11" type="search" ref={input} value={query} onChange={e => { search(e.target.value); announce(''); }} />
    </label>
    <p role="status" tabIndex={-1} ref={status} className="scroll-mt-24">{notice} {results.length} of {users.length} accounts</p>
    {results.length ? <Card className="divide-y">
      {results.map(user => <article key={user.id || 'record-' + user.employeeCode} className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-primary">{user.fullName}</h3>
            <Badge variant={user.isActive ? 'lime' : 'neutral'}>{(user.unprovisioned ?? !user.roles.length) ? 'Pending' : !user.isActive ? 'Inactive' : user.awaitingBinding ? 'First sign-in required' : 'Active'}</Badge>
          </div>
          <p className="text-muted-foreground">{user.employeeCode || user.email} · {user.roles.map(r => ROLE_LABELS[r]).join(', ') || 'No account yet'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ProgressDialog item={user} />
          {user.id === actor ? <span className="self-center">Your account</span> : (user.unprovisioned ?? !user.roles.length) ? <AccountDialog item={user} kind="provision" onChange={update} /> : <>
            {user.isActive && <AccountDialog item={user} kind="assign" onChange={update} />}
            {user.isActive && user.roles.join() === 'employee' && <AccountDialog item={user} kind="team"
              employees={users.filter(u => u.id !== user.id && u.isActive && u.roles.join() === 'employee')} onChange={update} />}
            <AccountDialog item={user} kind={user.isActive ? 'deactivate' : 'reactivate'} onChange={update} />
          </>}
        </div>
      </article>)}
    </Card> : <EmptyState icon={Search} title="No matching accounts" description="Try a different name, ID, or role."
      action={<Button onClick={() => { search(''); input.current?.focus(); }}>Clear search</Button>} />}
  </>;
}
