import { reportRows } from '../lib/demoAdmin.ts';
import type { LearningReport, QuestionCount, ReportRow } from '../shared/reports.ts';

export interface RecordedAttempt {
  at: string;
  score: number;
  passed: boolean;
  answers: Record<string, number>;
  revision: number;
  questions: { id: string; prompt: string; correctIndex: number }[];
}

export function summarize(input: Pick<LearningReport,'filters'|'route'|'modules'|'departments'>,
  records: (Omit<ReportRow,'best'|'attempts'> & { attempts: RecordedAttempt[] })[]): LearningReport {
  const mistakes = new Map<number, Map<string, QuestionCount>>();
  const groups = new Map<number, ReportRow[]>();
  const active = new Map<string, Set<number>>();
  const rows = records.map(record => {
    const { moduleId, attempts } = record;
    const counts = mistakes.get(moduleId) ?? new Map<string, QuestionCount>();
    mistakes.set(moduleId, counts);
    let best: number | null = null;
    for (const attempt of attempts) {
      best = Math.max(best ?? 0, attempt.score);
      for (const q of attempt.questions) {
        const key = attempt.revision + ':' + q.id;
        const count = counts.get(key) ?? { revision:attempt.revision, id:q.id, prompt:q.prompt, incorrect:0, attempts:0 };
        count.attempts++;
        if (attempt.answers[q.id] !== q.correctIndex) count.incorrect++;
        counts.set(key,count);
      }
    }
    for (const monday of record.weeks) {
      const people = active.get(monday) ?? new Set<number>();
      people.add(record.userId);
      active.set(monday,people);
    }
    // Never serialize individual answers or answer keys.
    const row = { ...record, best, attempts:attempts.map(({ at, score, passed }) => ({ at, score, passed })) };
    const group = groups.get(moduleId) ?? [];
    group.push(row);
    groups.set(moduleId,group);
    return row;
  });
  const summaries = Array.from(groups, ([id, group]) => {
    const started = group.filter(r => r.status !== 'not_started');
    const completed = group.filter(r => r.status === 'completed').length;
    const [metric] = reportRows(input.route, [{
      module:group[0].title, enrolled:input.route === 'activity-monitoring' ? group.length : started.length,
      started:started.length, completed, assessed:group.filter(r => r.best !== null).length,
      passed:group.filter(r => r.attempts.some(a => a.passed)).length,
    }]);
    const stages = new Map<string,number>();
    for (const row of started) {
      if (row.status !== 'in_progress') continue;
      const stage = row.stage ?? 'No recorded stage';
      stages.set(stage,(stages.get(stage) ?? 0) + 1);
    }
    const questions = Array.from(mistakes.get(id)!.values())
      .sort((a,b) => b.incorrect - a.incorrect || a.revision - b.revision || a.id.localeCompare(b.id));
    return { id, ...metric, questions, inProgress:started.length-completed,
      stopped:Array.from(stages,([stage,count]) => ({ stage, count })) };
  });
  const weekly = Array.from(active,([monday,people]) => ({ monday, active:people.size }))
    .sort((a,b) => b.monday.localeCompare(a.monday));
  return { ...input, rows, summaries, weekly };
}

type Cell = string | number | null;
function cell(value: Cell) {
  const text = String(value ?? '').replace(/[\r\n\t]/g,' ');
  const protect = typeof value === 'string' && /^[\s\p{Cf}\p{Cc}]*[=+@＝＋－＠-]/u.test(text);
  return '"' + (protect ? "'" : '') + text.replaceAll('"','""') + '"';
}

export function reportCsv({route,filters,rows,summaries,weekly}: LearningReport) {
  const lines: Cell[][] = [];
  const columns = ['Record','Module ID','Module','Employee ID','Employee','Department','Status','Last stage',
    'Finished stages','Best %','Attempts (WIB, score, result)','Base XP','Bonus XP','Total XP','Metric','Count','Denominator','Rate %'];
  const label = { 'learning-evaluation':'Passed / assessed','activity-monitoring':'Started / eligible',
    'learning-analytics':'Completed / enrolled' }[route];
  const metric = (id:number|null,title:string,measure:string,count:number,total:number|null) =>
    lines.push(['Metric',id,title,...Array(11).fill(null),measure,count,total,total ? Math.round(100*count/total) : 'N/A']);
  for (const m of summaries) {
    metric(m.id,m.module,label,m.count,m.total);
    if (route === 'learning-evaluation') for (const q of m.questions) {
      metric(m.id,m.module,'Incorrect v'+q.revision+' '+q.id+' · '+q.prompt,q.incorrect,q.attempts);
    }
    if (route === 'learning-analytics') for (const s of m.stopped) {
      metric(m.id,m.module,'In progress · '+s.stage,s.count,m.inProgress);
    }
  }
  if (route === 'learning-analytics') for (const w of weekly) {
    metric(null,'','Active week of '+w.monday,w.active,null);
  }
  for (const r of rows) lines.push(['Learner',r.moduleId,r.title,r.userId,r.name,r.department,r.status,
    r.stage,r.finished.join(' | '),r.best,r.attempts.map(a => a.at+' '+a.score+'% '+(a.passed?'Pass':'Fail')).join(' | '),
    r.base,r.bonus,r.total,null,null,null,null]);
  return [['Sample report','From WIB','Through WIB','Department filter',...columns],
    ...lines.map(line => [route,filters.from ?? 'All',filters.through ?? 'Today',filters.department ?? 'All',...line])]
    .map(line => line.map(cell).join(',')).join('\r\n') + '\r\n';
}
