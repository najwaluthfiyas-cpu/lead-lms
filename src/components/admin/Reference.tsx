import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { AdminRoute } from '../layout/AppShell';
import type { AcademySample } from '../../lib/demoAdmin';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState } from '../ui/feedback';
import { Input } from '../ui/input';

export function Reference({ route, sample }: { route: AdminRoute; sample: AcademySample }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, search] = useState('');
  const [filter, setFilter] = useState('');
  const heading = 'font-display text-[22px] font-bold text-primary';
  if (route === 'gamification-config') return <>
    <h2 className={heading}>How learners earn XP</h2>
    <div className="grid gap-3 sm:grid-cols-3">
      {sample.tiers.map(({ tier, xp }) => <Card key={tier} className="space-y-2 p-5">
        <p className="font-semibold">{tier}</p><p className={heading}>{xp} Base XP</p>
      </Card>)}
    </div>
    <Card className="space-y-3 p-5">
      <p>Base XP is awarded once per completed module. Bonus XP is off by default. Learning Academy can set a one-time bonus for each optional activity or worksheet. Rewards are inactive.</p>
      <p>Complete at least one learning activity in a calendar week to extend a weekly streak.</p>
    </Card>
    <Card className="p-5">
      <h3 className="mb-3 font-display text-lg font-bold text-primary">Level thresholds</h3>
      <dl className="divide-y">{sample.levels.map(level => <div key={level.title}
        className="flex items-center justify-between gap-3 py-3">
        <dt>{level.title}</dt><dd className="shrink-0 font-semibold tabular-nums">{level.minXp.toLocaleString('en-US')} XP</dd>
      </div>)}</dl>
    </Card>
  </>;
  if (route === 'notification-management') return <>
    <h2 className={heading}>Notification types</h2>
    <p>Preview nine sample messages. No messages will be sent.</p>
    <p className="text-muted-foreground">Email delivery and in-app read status are separate. Neither is tracked in this preview.</p>
    <Card className="divide-y">{sample.messages.map(([title, body]) => <article className="space-y-1 p-5" key={title}>
      <h3 className="font-display text-base font-bold text-primary">{title}</h3>
      <p>{body}</p>
    </article>)}</Card>
  </>;
  const resources = sample.resources.filter(item => (!filter || item.type === filter) &&
    item.title.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <h2 className={heading}>Knowledge Hub inventory</h2>
    <div className="grid gap-3 sm:grid-cols-2">
      <label>Search titles<Input ref={input} className="h-11" type="search" value={query} onChange={e => search(e.target.value)} /></label>
      <label>Resource type<select className="h-11 w-full rounded-md border bg-card px-2"
        value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">All types</option>
        {Array.from(new Set(sample.resources.map(r => r.type))).map(type => <option key={type}>{type}</option>)}
      </select></label>
    </div>
    <p role="status">{resources.length} of {sample.resources.length} published resources</p>
    {resources.length > 0 ? <Card className="divide-y">
      {resources.map(item => <article key={item.id} className="space-y-1 p-4">
        <h3 className="font-semibold">{item.title}</h3>
        <p className="text-muted-foreground">{item.type} · {item.category}</p>
      </article>)}
    </Card> : <EmptyState icon={Search} title="No matching resources" description="Try a different title or resource type."
      action={<Button onClick={() => { search(''); setFilter(''); input.current?.focus(); }}>Clear filters</Button>} />}
  </>;
}
