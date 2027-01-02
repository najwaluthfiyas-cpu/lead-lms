import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { reportRows, type Cohort, type ReportRoute } from '../../lib/demoAdmin';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState } from '../ui/feedback';

const metrics = {
  'learning-evaluation': ['How many assessed learners passed?', 'Passed', 'Assessed'],
  'activity-monitoring': ['How many enrolled learners started?', 'Started', 'Enrolled'],
  'learning-analytics': ['How many enrolled learners finished?', 'Finished', 'Enrolled'],
};

export function Reports({ route, cohorts }: { route: ReportRoute; cohorts: Record<string, Cohort[]> }) {
  const periods = Object.keys(cohorts);
  const latest = periods.find(month => cohorts[month].length) ?? periods[0];
  const [period, setPeriod] = useState(latest);
  const [question, measure, base] = metrics[route];
  const rows = reportRows(route, cohorts[period] ?? []);
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-[22px] font-bold text-primary">{question}</h2>
      <label className="flex flex-wrap items-center gap-2">Period
        <select className="h-11 rounded-md border bg-card px-3" value={period}
          onChange={event => setPeriod(event.target.value)}>
          {periods.map(month => <option key={month}>{month}</option>)}
        </select>
      </label>
    </div>
    {rows.length ? <>
      <ModuleResults {...{rows,measure,base,period}}
        note={'Learning Academy sample only. Each learner counts once per module in the selected month.' +
          (route === 'learning-evaluation' ? ' A later attempt does not cancel a pass. N/A means no assessments.' : '')} />
    </> : <EmptyState icon={BarChart3} title="No results" description="Choose another month."
      action={<Button onClick={() => setPeriod(latest)}>Show latest month</Button>} />}
  </>;
}


export function ModuleResults({rows,measure,base,period,note}: {
  rows:ReturnType<typeof reportRows>; measure:string; base:string; period:string; note:string;
}) {
  return <>
      <Card className="space-y-5 p-5" aria-hidden="true">
        <p className="text-muted-foreground">{period} · {measure} / {base.toLowerCase()}</p>
        {rows.map(row => <div key={row.module}>
          <div className="mb-2 flex flex-wrap justify-between gap-1 font-semibold">
            <span>{row.module}</span>
            <span>{row.count} / {row.total} · {row.rate === null ? 'N/A' : row.rate + '%'}</span>
          </div>
          <div className="h-3 rounded-full bg-secondary">
            <div className="h-full rounded-full bg-brand-blue" style={{ width: (row.rate ?? 0) + '%' }} />
          </div>
        </div>)}
      </Card>
      <Card className="p-3 sm:p-5">
        <table className="w-full table-fixed text-right tabular-nums max-sm:text-xs">
          <caption className="pb-3 text-left text-sm font-semibold">Module results · {period}</caption>
          <thead><tr className="text-muted-foreground">
            <th scope="col" className="w-[31%] text-left">Module</th>
            <th scope="col">{measure}</th><th scope="col">{base}</th><th scope="col" className="w-[18%]">Rate</th>
          </tr></thead>
          <tbody>{rows.map(row => <tr className="border-t" key={row.module}>
            <th scope="row" className="py-3 text-left font-medium">{row.module}</th>
            <td>{row.count}</td><td>{row.total}</td><td>{row.rate === null ? 'N/A' : row.rate + '%'}</td>
          </tr>)}</tbody>
        </table>
        <p className="mt-3 text-muted-foreground">{note}</p>
      </Card>
  </>;
}
