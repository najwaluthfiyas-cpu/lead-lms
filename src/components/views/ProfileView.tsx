import { useState } from 'react';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { canAccessEmployeeWorkspace, ROLE_LABELS, type AuthUserProfile, type TeamMember, type UserLearningSummary, type UserLearningInterestsPayload } from '@/src/shared/types';
import { Achievements } from '../learning/Achievements';
import { dashboardFor, readEmployee, useEmployeeData } from '../learning/data';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ErrorState, LoadingState } from '../ui/feedback';

function validate(data: UserLearningInterestsPayload) {
  if (!Array.isArray(data?.savedInterests) || !Array.isArray(data.options?.categories) ||
      !Array.isArray(data.options.topics)) throw new Error();
  return data;
}

async function loadProfile(userId: number, signal: AbortSignal) {
  const [dashboard, interests] = await Promise.all([
    dashboardFor(userId, signal),
    readEmployee<UserLearningInterestsPayload>('learning-interests', signal),
  ]);
  return { dashboard, interests: validate(interests) };
}

function selection({ savedInterests }: UserLearningInterestsPayload) {
  return new Set(savedInterests.map(item => item.interestType === 'category'
    ? 'category:' + item.categoryId : 'topic:' + item.topic));
}

function Interests({ initial }: { initial: UserLearningInterestsPayload }) {
  const [data, setData] = useState(initial);
  const [selected, setSelected] = useState(() => selection(initial));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const saving = status === 'saving';
  const choices = new Map<string, string>();
  for (const category of data.options.categories) choices.set('category:' + category.id, category.name);
  for (const topic of data.options.topics) choices.set('topic:' + topic.topic, topic.label);
  // Pertahankan minat lama yang tidak lagi terbit hingga peserta melepasnya.
  for (const item of data.savedInterests) {
    const key = item.categoryId != null && item.interestType === 'category'
      ? 'category:' + item.categoryId : 'topic:' + item.topic;
    if (!choices.has(key)) choices.set(key, item.label + ' (unavailable)');
  }

  const categoryIds = [...selected].filter(key => key.startsWith('category:')).map(key => Number(key.slice(9)));
  const topics = [...selected].filter(key => key.startsWith('topic:')).map(key => key.slice(6));
  const overLimit = categoryIds.length > 20 || topics.length > 40;
  async function save() {
    if (saving || overLimit) return;
    setStatus('saving');
    try {
      const response = await authFetch('/api/employee/learning-interests', {
        method: 'PUT', body: JSON.stringify({ categoryIds, topics }),
      });
      if (!response.ok) throw new Error();
      const updated = validate(await response.json());
      setSelected(selection(updated));
      setData(updated);
      setStatus('saved');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <Card className="space-y-3 p-5">
      <h2 className="text-lg font-bold text-primary">Learning interests</h2>
      {choices.size ? (
        <>
          <fieldset disabled={saving}>
            <legend className="text-sm text-muted-foreground">Check or uncheck interests to update your list.</legend>
            <div className="mt-2 grid gap-2 @[38rem]:grid-cols-2">
              {[...choices].map(([key, label]) => (
                <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm has-checked:border-brand-blue has-checked:bg-secondary">
                  <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={selected.has(key)}
                    onChange={() => {
                      const next = new Set(selected);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      setSelected(next);
                      setStatus('idle');
                    }} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {!selected.size && <p className="text-sm">No selection. Saving will clear your interests.</p>}
          {isDemo && <p className="text-sm text-muted-foreground">Reloading resets demo interests.</p>}
          {overLimit && <p role="alert">Choose up to 20 categories and 40 topics.</p>}
          {status === 'failed' && <p role="alert">Could not save interests. Check your connection and try again.</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Button className="h-auto max-w-full whitespace-normal" disabled={saving || overLimit} onClick={save}>
              {saving ? 'Saving…' : status === 'failed' ? 'Try again' : 'Save interests'}
            </Button>
            <span role="status" className="text-sm">{status === 'saved' && 'Interests saved.'}</span>
          </div>
        </>
      ) : <p>No interests available. Check back after content is published.</p>}
    </Card>
  );
}

async function loadTransactions(userId: number, signal: AbortSignal) {
  const { summary } = await readEmployee<{ summary: UserLearningSummary }>('learning-summary', signal);
  if (summary?.userId !== userId || !Array.isArray(summary.recentXpTransactions)) throw new Error();
  return summary.recentXpTransactions;
}

function RecentXp({ userId }: { userId: number }) {
  const { data, failed, retry } = useEmployeeData(userId, loadTransactions);
  if (failed) return <ErrorState onRetry={retry} message="Could not load recent XP transactions." />;
  if (!data) return <LoadingState label="Loading XP transactions…" rows={1} />;
  return (
    <Card className="p-5">
      <h2 className="font-display text-lg font-bold text-primary">Recent XP transactions</h2>
      {data.length ? <ol className="mt-3 divide-y">
        {data.map(entry => (
          <li key={entry.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
            <div className="min-w-0 flex-[1_1_12rem]">
              <p>{entry.reason}</p>
              <time className="text-muted-foreground" dateTime={entry.awardedAt}>
                {new Date(entry.awardedAt).toLocaleDateString('en-US', {timeZone:'Asia/Jakarta',dateStyle:'medium'})}
              </time>
            </div>
            <strong className="text-primary">{entry.xpDelta > 0 && '+'}{entry.xpDelta} XP</strong>
          </li>
        ))}
      </ol> : <p className="mt-2 text-sm">Complete a module to earn your first Base XP.</p>}
    </Card>
  );
}

function LearningProfile({ userId }: { userId: number }) {
  const { data, failed, retry } = useEmployeeData(userId, loadProfile);
  if (failed) return <ErrorState onRetry={retry} />;
  if (!data) return <LoadingState label="Loading interests and achievements…" />;
  return (
    <>
      <Interests initial={data.interests} />
      <Achievements data={data.dashboard} />
      <RecentXp userId={userId} />
    </>
  );
}

function loadTeam(_id: number, signal: AbortSignal) {
  return readEmployee<{ members: TeamMember[] }>('team', signal);
}

function loadProgress(id: number, signal: AbortSignal) {
  return readEmployee<{modules: Pick<import('../../shared/reports').ProgressRow,'moduleId'|'title'|'status'>[]}>(
    'team/' + id + '/report',signal);
}

function TeamProgress({id}: {id:number}) {
  const {data,failed,retry} = useEmployeeData(id,loadProgress);
  if (failed) return <ErrorState message="Check your team access and try again." onRetry={retry} />;
  if (!data) return <LoadingState label="Loading module status…" />;
  return data.modules.length ? <ul>{data.modules.map(m=>
    <li key={m.moduleId}>{m.title} · {m.status.replaceAll('_',' ')}</li>)}</ul> : <p>No published Sample modules.</p>;
}

function AssignedTeam({ userId }: { userId: number }) {
  const [selected,setSelected] = useState<number>();
  const { data, failed, retry } = useEmployeeData(userId, loadTeam);
  if (failed) return <ErrorState message="Could not load your team. Check your access and try again." onRetry={retry} />;
  if (!data) return <LoadingState label="Loading assigned team…" />;
  return <Card className="space-y-3 p-5">
    <h2 className="text-lg font-bold text-primary">Assigned team</h2>
    <ul className="divide-y text-sm">{data.members.map(member =>
      <li className="py-2" key={member.id}>{member.fullName} · {member.employeeCode || 'ID not provided'}
        <Button className="ml-2" variant="outline" aria-expanded={selected===member.id}
          onClick={()=>setSelected(selected===member.id ? undefined : member.id)}>Module status</Button>
        {selected===member.id && <TeamProgress id={member.id} />}
      </li>)}</ul>
  </Card>;
}

export function ProfileView({ user }: { user: AuthUserProfile }) {
  return (
    <div className="@container space-y-6 [overflow-wrap:anywhere]">
      <h1 className="font-display text-[28px] font-bold text-primary">Profile</h1>
      <Card className="space-y-3 p-5">
        <h2 className="text-lg font-bold text-primary">{user.fullName}</h2>
        <dl className="grid gap-3 text-sm @[38rem]:grid-cols-3">
          {[
            ['Employee ID', user.employeeCode], ['Email', user.email],
            ['Department', user.department], ['Job title', user.jobTitle],
            ['Role', user.roles.map(role => ROLE_LABELS[role]).join(', ')],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold">{value || 'Not provided'}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">Your identity and work details are read-only. Contact Learning Academy to request a correction.</p>
      </Card>
      {user.hasAssignedTeam && <AssignedTeam userId={user.id} />}
      {canAccessEmployeeWorkspace(user.roles) && <LearningProfile userId={user.id} />}
    </div>
  );
}
