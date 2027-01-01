import { useEffect, useState } from 'react';
import { loadPeople, type People } from '../../lib/demoActions';
import type { AdminRoute } from '../layout/AppShell';
import { ErrorState, LoadingState } from '../ui/feedback';
import { Button } from '../ui/button';
import { EmployeeRegistry } from './EmployeeRegistry';
import { SystemSampleView } from './SystemSampleView';

export default function PeopleView({ route, actor, navigate }: {
  route: 'employee-registry' | 'user-management';
  actor: number;
  navigate: (route: AdminRoute) => void;
}) {
  const academy = route === 'employee-registry';
  const [attempt, retry] = useState(0);
  const [data, setData] = useState<People | null>();
  useEffect(() => {
    let current = true;
    setData(undefined);
    loadPeople(academy).then(result => {
      if (current) setData(Array.isArray(academy ? result.registry : result.users) ? result : null);
    }).catch(() => { if (current) setData(null); });
    return () => { current = false; };
  }, [academy, attempt]);
  const refresh = () => retry(n => n + 1);
  if (data === undefined) return <LoadingState label="Loading sample records…" />;
  if (!data) return <ErrorState onRetry={refresh} message="Could not load records. Check your access and try again." />;
  return <section lang="en-US" className="space-y-5 text-sm [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="font-semibold text-brand-blue">Sample data · Test accounts only</p>
      <Button variant="outline" onClick={refresh}>Refresh</Button>
    </div>
    {academy ? <EmployeeRegistry initial={data.registry!} /> :
      <SystemSampleView users={data.users!} actor={actor} route={route} navigate={navigate} />}
  </section>;
}
