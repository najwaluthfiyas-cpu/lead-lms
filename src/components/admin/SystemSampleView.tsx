import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { ROLE_LABELS } from '../../shared/types';
import type { SystemSample } from '../../lib/demoAdmin';
import type { AdminRoute } from '../layout/AppShell';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { EmptyState } from '../ui/feedback';
import { Input } from '../ui/input';

interface Props extends SystemSample {
  route: AdminRoute;
  navigate: (route: AdminRoute) => void;
}

export function SystemSampleView({ users, route, navigate }: Props) {
  const [query, search] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const heading = 'font-display text-[22px] font-bold text-primary';
  if (route === 'admin-dashboard') {
    const active = users.filter(user => user.isActive).length;
    return <>
      <h2 className={heading}>Today’s priorities</h2>
      <Card className="space-y-3 p-5">
        <h3 className="text-base font-semibold">Check inactive accounts</h3>
        <p>Review the status of sample accounts before granting access.</p>
        <Button onClick={() => navigate('user-management')}>Review user access</Button>
      </Card>
      <h3 className="text-lg font-semibold text-primary">Account summary</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Total', users.length], ['Active', active], ['Inactive', users.length - active]].map(([label, value]) =>
          <Card key={label} className="p-5"><p>{label}</p><p className={heading}>{value}</p></Card>)}
      </div>
    </>;
  }
  if (route === 'system-settings') return <>
    <h2 className={heading}>Access settings</h2>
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
  const results = users.filter(user => [user.employeeCode, user.fullName, ...user.roles.map(r => ROLE_LABELS[r])]
    .join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <h2 className={heading}>User accounts</h2>
    <label className="block">Search by name, ID, or role
      <Input className="mt-1 h-11" type="search" ref={input} value={query} onChange={e => search(e.target.value)} />
    </label>
    <p role="status">{results.length} of {users.length} accounts · Read-only</p>
    {results.length ? <Card className="divide-y">
      {results.map(user => <article key={user.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-primary">{user.fullName}</h3>
            <Badge variant={user.isActive ? 'lime' : 'neutral'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
          </div>
          <p className="text-muted-foreground">{user.employeeCode} · {user.roles.map(r => ROLE_LABELS[r]).join(', ')}</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button variant="outline" aria-label={'View progress for ' + user.fullName}>View progress</Button></DialogTrigger>
          <DialogContent className="max-h-[90dvh] overflow-auto [&>button]:size-11">
            <DialogTitle className="pr-10 leading-tight">{user.fullName}</DialogTitle>
            <DialogDescription>Sample learning progress · {user.employeeCode}</DialogDescription>
            <dl className="divide-y">{[['Completed modules', user.completedModules], ['In progress', user.inProgressModules],
              ['Total XP', user.totalXp.toLocaleString('en-US')]].map(([label, value]) =>
              <div className="flex justify-between gap-2 py-3 text-sm" key={label}>
                <dt>{label}</dt><dd className="font-semibold">{value}</dd>
              </div>)}</dl>
          </DialogContent>
        </Dialog>
      </article>)}
    </Card> : <EmptyState icon={Search} title="No matching accounts" description="Try a different name, ID, or role."
      action={<Button onClick={() => { search(''); input.current?.focus(); }}>Clear search</Button>} />}
  </>;
}
