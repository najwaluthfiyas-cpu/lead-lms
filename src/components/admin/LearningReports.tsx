import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { ReportRoute } from '../../lib/demoAdmin';
import type { Filters, LearningReport, ReportRow } from '../../shared/reports';
import { authFetch } from '../../lib/firebase';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';
import { ModuleResults } from './Reports';

type Result = LearningReport & { version:string };
const labels = {
  'learning-evaluation':['Learning Evaluation','Passed','Assessed',
    'Learners with a pass / learners assessed. A later attempt never cancels a pass.'],
  'activity-monitoring':['Learning Activity Monitoring','Started','Eligible',
    'Enrolled learners / eligible Sample employees. Started includes completed modules.'],
  'learning-analytics':['Learning Analytics','Completed','Enrolled',
    'Completed enrollments / all enrollments in this group.'],
};
const post = (path:string,body:object,signal:AbortSignal) =>
  authFetch('/api/admin/reports'+path,{ method:'POST', body:JSON.stringify(body), signal });

function Worksheet({ row, filters }: {row:ReportRow; filters:Filters}) {
  const [request,setRequest] = useState(0);
  const [sheet,setSheet] = useState<{response:string; plan:string|null} | null>();
  useEffect(()=>{
    if (!request) return;
    const controller = new AbortController();
    const {signal} = controller;
    post('/worksheet',{userId:row.userId,filters:{...filters,moduleId:row.moduleId}},signal)
      .then(response=>response.ok ? response.json() : Promise.reject())
      .then(data=>{if (!signal.aborted) setSheet(data);})
      .catch(()=>{if (!signal.aborted) setSheet(null);});
    return ()=>controller.abort();
  },[request,row,filters]);
  if (!request) return <Button variant="outline" onClick={()=>setRequest(1)}>Review worksheet</Button>;
  if (sheet===null) return <ErrorState message="Check your worksheet access and try again."
    onRetry={()=>{setSheet(undefined);setRequest(request+1);}} />;
  if (!sheet) return <LoadingState label="Loading worksheet…" />;
  return <div className="whitespace-pre-wrap"><h4 className="font-bold">Submitted worksheet</h4>
    <p>{sheet.response}</p>{sheet.plan && <p>Action plan · {sheet.plan}</p>}</div>;
}

const statuses = {not_started:'Not started',in_progress:'In progress',completed:'Completed'};
function Details({rows,filters}: {rows:ReportRow[];filters:Filters}) {
  const first = rows[0];
  return <Dialog>
    <DialogTrigger asChild><Button variant="outline" aria-label={'Details for '+first.name+' #'+first.userId}>Details</Button></DialogTrigger>
    <DialogContent className="max-h-[88dvh] overflow-y-auto text-sm [overflow-wrap:anywhere] [&>button]:size-11">
      <DialogTitle className="pr-8">{first.name} · #{first.userId}</DialogTitle>
      <DialogDescription>{first.department || 'Department not provided'} · {filters.from || 'All dates'} – {filters.through || 'Today'} WIB</DialogDescription>
      {rows.map(row=><section key={row.moduleId} className="space-y-2 border-t pt-3">
        <h3 className="font-bold text-primary">{row.title} · #{row.moduleId}</h3>
        <p>{statuses[row.status]} · Last stage · {row.stage ?? 'Not recorded'}</p>
        <p>Finished stages · {row.finished.join(', ') || 'None recorded'}</p>
        <p>Base XP {row.base} · Bonus XP {row.bonus} · Total XP {row.total}</p>
        <p>Best score · {row.best===null?'N/A':row.best+'%'}</p>
        <h4 className="font-bold">Attempts ({row.attempts.length})</h4>
        <ol>{row.attempts.map((a,index)=><li key={index}>{a.at} WIB · {a.score}% · {a.passed?'Passed':'Failed'}</li>)}</ol>
        {row.submitted && <Worksheet filters={filters} row={row} />}
      </section>)}
    </DialogContent>
  </Dialog>;
}

function Results({data,refresh}: {data:Result;refresh:()=>void}) {
  const { route,filters,summaries,rows,weekly,version } = data;
  const [,measure,base,note] = labels[route];
  const [state,setState] = useState<'idle'|'busy'|'failed'>('idle');
  const [controller] = useState(()=>new AbortController());
  useEffect(()=>()=>controller.abort(),[controller]);
  async function download() {
    setState('busy');
    try {
      const response = await post('/export',{route,filters,version},controller.signal);
      if (!response.ok) throw Error();
      const file = await response.blob();
      if (controller.signal.aborted) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'sample-'+route+'.csv';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);
      setState('idle');
    } catch { setState('failed'); }
  }
  const groups = new Map<number,ReportRow[]>();
  for (const row of rows) groups.set(row.userId,[...groups.get(row.userId) ?? [],row]);
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-[22px] font-bold text-primary">Module results</h2>
      <Button disabled={state==='busy'} onClick={download}>Download CSV</Button>
    </div>
    {state==='failed' && <ErrorState message="Download unavailable. Refresh the results and check your access."
      onRetry={refresh} retryLabel="Refresh results" />}
    <ModuleResults rows={summaries.map(m=>({...m,module:m.module+' · #'+m.id}))} measure={measure} base={base}
      period={(filters.from || 'All dates')+' – '+(filters.through || 'Today')+' WIB'}
      note={note+' Each person counts once per module. N/A means the denominator is zero.'} />
    {route==='learning-evaluation' && <Card className="space-y-3 p-5">
      <h2 className="text-lg font-bold text-primary">Frequently missed questions</h2>
      <p>Incorrect answers / all attempts at each question, by published revision.</p>
      {summaries.map(m=><div key={m.id}><h3 className="font-semibold">{m.module} · #{m.id}</h3>
        {m.questions.length ? <ol>{m.questions.map(q=><li key={q.revision+':'+q.id}>
          {q.incorrect} / {q.attempts} · v{q.revision} · {q.prompt}</li>)}</ol> : 'No attempts'}</div>)}
    </Card>}
    {route==='learning-analytics' && <Card className="space-y-3 p-5">
      <h2 className="text-lg font-bold text-primary">Weekly active learners</h2>
      <p>Unique people with qualifying learning activity across selected modules. Weeks start Monday in WIB. Unlisted weeks have zero activity.</p>
      {weekly.length ? <ul>{weekly.map(w=><li key={w.monday}>{w.monday} · {w.active}</li>)}</ul> : 'No active learners'}
      <h2 className="text-lg font-bold text-primary">Where learners paused</h2>
      <p>Last recorded stage / all in-progress enrollments for that module. A pause does not confirm withdrawal.</p>
      {summaries.map(m=><div key={m.id}><h3 className="font-semibold">{m.module} · #{m.id}</h3>
        {m.stopped.length ? m.stopped.map(s=><p key={s.stage}>{s.stage} · {s.count} / {m.inProgress}</p>) : 'None in progress'}</div>)}
    </Card>}
    <Card className="divide-y p-4">
      <h2 className="pb-3 text-lg font-bold text-primary">Learner progress</h2>
      {Array.from(groups,([id,group])=><section key={id} className="space-y-2 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{group[0].name} · #{id} · {group[0].department || 'Department not provided'}</h3>
          <Details rows={group} filters={filters} />
        </div>
        {group.map(r=><p key={r.moduleId}>{r.title} · #{r.moduleId} · {statuses[r.status]} · Best {r.best===null?'N/A':r.best+'%'}</p>)}
      </section>)}
    </Card>
  </>;
}

export default function LearningReports({route}:{route:ReportRoute}) {
  const [filters,setFilters] = useState<Filters>({});
  const [data,setData] = useState<Result>();
  const [failed,setFailed] = useState(false);
  const [options,setOptions] = useState<Pick<Result,'modules'|'departments'>>({modules:[],departments:[]});
  const invalid = !!(filters.from && filters.through && filters.from>filters.through);
  function apply(next:Filters) { setFailed(false);setData(undefined);setFilters(next); }
  useEffect(()=>{
    if (invalid) return;
    const controller = new AbortController();
    const {signal} = controller;
    post('',{route,filters},signal).then(response=>response.ok ? response.json() : Promise.reject())
      .then((value:Result)=>{
        if (signal.aborted) return;
        setOptions({modules:value.modules,departments:value.departments});
        setData(value);
      }).catch(()=>{if (!signal.aborted) {setFailed(true);setOptions({modules:[],departments:[]});}});
    return ()=>controller.abort();
  },[route,filters,invalid]);
  const refresh = ()=>apply({...filters});
  return <div className="space-y-5 text-sm [overflow-wrap:anywhere]">
    <h1 className="font-display text-[28px] font-bold text-primary">{labels[route][0]}</h1>
    <p>Sample · Your published modules and active employees. Dates include both days in WIB. Scores, attempts, XP and activity cover the selected dates.
      Status is measured at the end date. Earlier completions without a return visit are excluded. Stage history is unavailable after later changes.</p>
    <Card className="space-y-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 [&_input]:w-full [&_select]:w-full [&_label]:min-w-0 [&_input]:min-w-0 [&_select]:min-w-0 [&_input]:rounded-md [&_select]:rounded-md [&_input]:border [&_select]:border [&_input]:h-11 [&_select]:h-11 [&_input]:px-2 [&_select]:px-2">
        <label>Department<select value={filters.department ?? ''} onChange={e=>apply({...filters,department:e.target.value||undefined})}>
          <option value="">All departments</option>{options.departments.map(d=><option key={d}>{d}</option>)}</select></label>
        <label>Module<select value={filters.moduleId ?? ''} onChange={e=>apply({...filters,moduleId:Number(e.target.value)||undefined})}>
          <option value="">All modules</option>{options.modules.map(m=><option value={m.id} key={m.id}>{m.title} · #{m.id}</option>)}</select></label>
        <label>From (WIB)<input type="date" value={filters.from ?? ''} onChange={e=>apply({...filters,from:e.target.value||undefined})} /></label>
        <label>Through (WIB)<input type="date" value={filters.through ?? ''} onChange={e=>apply({...filters,through:e.target.value||undefined})} /></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={refresh} disabled={invalid}>Refresh</Button>
        <Button variant="ghost" onClick={()=>apply({})}>Reset filters</Button>
      </div>
    </Card>
    {invalid ? <p role="alert">Choose an end date on or after the start date.</p>
      : failed ? <ErrorState message="Could not load results. Check your access or reset the filters." onRetry={refresh} />
      : !data ? <LoadingState label="Loading results…" />
      : data.rows.length ? <Results data={data} refresh={refresh} />
      : <EmptyState icon={BarChart3} title="No results" description="Try a different date or module."
        action={<Button onClick={()=>apply({})}>Show all results</Button>} />}
  </div>;
}
