import { EmployeeRegistry } from './EmployeeRegistry';
import { SystemSampleView } from './SystemSampleView';
import { Reference } from './Reference';
import { useEffect, useState } from 'react';
import { ArrowRight, Inbox } from 'lucide-react';
import type { AdminRoute } from '../layout/AppShell';
import type { AcademySample, Cohort, SystemSample } from '../../lib/demoAdmin';
import type { RoleCode } from '../../shared/types';
import { authFetch } from '../../lib/firebase';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';
import { Reports } from './Reports';

interface Props {
  route: AdminRoute;
  role: RoleCode;
  navigate: (route: AdminRoute) => void;
}

function hasData(sample: AcademySample | SystemSample, role: RoleCode, route: AdminRoute) {
  if (role === 'system_admin') return 'users' in sample && sample.users?.length;
  if (!('cohorts' in sample)) return false;
  if (route === 'employee-registry') return Array.isArray(sample.registry);
  if (route === 'content-management') return sample.resources?.length;
  if (route === 'gamification-config') return sample.levels?.length && sample.tiers?.length;
  if (route === 'notification-management') return sample.messages?.length;
  return Object.values(sample.cohorts ?? {}).some(rows => rows?.length);
}

function Dashboard({ cohorts, pending, navigate }: Pick<AcademySample, 'cohorts' | 'pending'> & Pick<Props, 'navigate'>) {
  const [month, rows] = Object.entries(cohorts).find(([, rows]) => rows.length)!;
  const total = (key: keyof Omit<Cohort, 'module'>) => rows.reduce((sum, row) => sum + row[key], 0);
  const tasks = [
    [pending, 'Open community reports', 'Review reports', 'community-moderation'],
    [total('assessed') - total('passed'), 'Assessments below the passing score', 'Review scores', 'learning-evaluation'],
    [total('enrolled') - total('started'), 'Enrollments with no activity', 'Check activity', 'activity-monitoring'],
  ] as const;
  const priorities = tasks.filter(([count]) => count > 0);
  return <>
    <h2 className="font-display text-[28px] font-bold text-primary">Today’s priorities</h2>
    <Card className="divide-y">
      {!priorities.length && <p className="p-5">All caught up. Review completion rates below.</p>}
      {priorities.map(([count, label, action, target], i) => <div key={target}
        className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <span className="font-display text-[22px] font-bold text-primary">{count}</span>
          <div><h3 className="text-base font-semibold">{label}</h3>
            <p className="text-muted-foreground">{target === 'community-moderation' ? 'Current queue' : month + ' cohort'}</p></div>
        </div>
        <Button variant={i ? 'outline' : 'default'} onClick={() => navigate(target)}>{action}<ArrowRight size={16} /></Button>
      </div>)}
    </Card>
    <h3 className="font-display text-lg font-bold text-primary">Enrollment summary · {month}</h3>
    <div className="grid gap-3 sm:grid-cols-3">
      {(['enrolled', 'started', 'completed'] as const).map(key => <Card className="p-5" key={key}>
        <p className="capitalize text-muted-foreground">{key}</p>
        <p className="font-display text-[28px] font-bold text-primary">{total(key)}</p>
      </Card>)}
    </div>
    <Button variant="outline" onClick={() => navigate('learning-analytics')}>View completion rates<ArrowRight size={16} /></Button>
  </>;
}

export default function SampleAdmin({ route, role, navigate }: Props) {
  const [sample, setSample] = useState<AcademySample | SystemSample | null>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let current = true;
    setFailed(false);
    setSample(undefined);
    async function load() {
      const response = await authFetch('/api/admin/overview');
      if (!response.ok) throw new Error();
      const data = await response.json();
      const value = data.sample;
      if (value && (typeof value !== 'object' || ('users' in value && 'cohorts' in value))) throw new Error();
      if (current) setSample(value ?? null);
    }
    load().catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [attempt]);
  const refresh = () => retry(n => n + 1);
  if (failed) return <ErrorState onRetry={refresh} message="Couldn’t load the sample data." retryLabel="Try again" />;
  if (sample === undefined) return <LoadingState label="Loading sample data…" />;
  if (!sample || !hasData(sample, role, route)) {
    return <EmptyState icon={Inbox} title="No sample data" description="Refresh to check for records."
      action={<Button onClick={refresh}>Refresh</Button>} />;
  }
  return <section lang="en-US" className="space-y-5 text-sm [overflow-wrap:anywhere]">
    <p className="font-semibold text-brand-blue">Sample data · Changes reset on reload</p>
    {'users' in sample ? <SystemSampleView users={sample.users} route={route} navigate={navigate} />
      : route === 'employee-registry' ? <EmployeeRegistry initial={sample.registry} />
      : route === 'learning-evaluation' || route === 'activity-monitoring' || route === 'learning-analytics'
      ? <Reports route={route} cohorts={sample.cohorts} />
      : route === 'admin-dashboard' ? <Dashboard pending={sample.pending} cohorts={sample.cohorts} navigate={navigate} />
      : <Reference sample={sample} route={route} />}
  </section>;
}
