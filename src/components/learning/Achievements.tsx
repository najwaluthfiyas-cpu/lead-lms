import { Award, Check, Lock, Target } from 'lucide-react';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/progress';
import { cn } from '@/src/lib/utils';
import type { EmployeeHomeDashboardData } from '@/src/shared/types';

const heading = 'font-display text-lg font-bold text-primary';

export function WeeklyTarget({ streak }: { streak: EmployeeHomeDashboardData['gamification']['streak'] }) {
  // Urutan dari minggu paling lama ke minggu ini.
  const weeks = streak.recentWeeks.slice(-4);
  const currentWeek = weeks.at(-1);
  const met = currentWeek?.active;
  return (
    <Card className="flex flex-col gap-3 p-3 @[16rem]:p-5 @[36rem]:p-6">
      <h3 className={cn(heading, 'flex items-center gap-2')}>
        <Target aria-hidden className="size-5 shrink-0 text-brand-blue" /> Weekly goal · {met ? 1 : 0}/1
      </h3>
      <div>
        <p className="font-semibold">{met ? 'Goal reached' : 'Complete one activity'}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {met ? `${currentWeek.activities} ${currentWeek.activities === 1 ? 'activity' : 'activities'} completed this week.` : 'Start with one stage in a module.'}
        </p>
      </div>
      <div className="mt-auto border-t pt-4">
        <p className="text-sm font-semibold text-primary">
          {streak.currentStreakWeeks ? `Weekly streak · ${streak.currentStreakWeeks} week${streak.currentStreakWeeks === 1 ? '' : 's'}` : 'No current streak'}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Longest streak · {streak.longestStreakWeeks} {streak.longestStreakWeeks === 1 ? 'week' : 'weeks'}</p>
        {weeks.length > 0 && (
          <ol className="mt-3 grid grid-cols-2 gap-1 @[16rem]:grid-cols-4 text-xs text-muted-foreground" aria-label="Weekly history">
            {weeks.map((week, i) => (
              <li key={week.isoWeek} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center [overflow-wrap:anywhere]">
                <span className={cn('grid size-6 place-items-center rounded-full',
                  week.active ? 'bg-brand-blue text-primary-foreground' : 'border border-muted-foreground')}>
                  {week.active && <Check aria-hidden className="size-4" />}
                </span>
                {i === weeks.length - 1 ? 'This week' : `Week ${week.week}`}
                <span className="sr-only">{week.active ? 'Active' : 'Inactive'}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
}

export function Achievement({ gamification, snapshot }: EmployeeHomeDashboardData) {
  const { totalXp, level } = gamification;
  const goal = level.next?.minXp;
  return (
    <Card className="space-y-3 p-3 @[16rem]:p-5 @[36rem]:p-6">
      <h3 className={cn(heading, 'flex items-center gap-2')}>
        <Award aria-hidden className="size-5 shrink-0 text-brand-blue" /> {level.current?.title ?? 'Achievements'}
      </h3>
      <p className="text-sm">{snapshot.completedTotal} module{snapshot.completedTotal === 1 ? '' : 's'} completed · {totalXp} XP</p>
      {level.next && goal != null && goal > 0 ? (
        <>
          <Progress label="XP toward the next level" value={100 * totalXp / goal} />
          <p className="text-sm text-muted-foreground">
            <strong className="text-primary">{Math.max(0, goal - totalXp)} more XP</strong> to reach {level.next.title}.
          </p>
        </>
      ) : <p>{level.current ? 'You reached the highest level.' : 'Level unavailable.'}</p>}
    </Card>
  );
}

export function Achievements({ data }: { data: EmployeeHomeDashboardData }) {
  const { snapshot, gamification } = data;
  const { current, milestones } = gamification.level;
  const badges = [
    { title: 'First step', rule: 'Complete one module.', earned: snapshot.completedTotal >= 1 },
    { title: 'Keep learning', rule: 'Complete two modules.', earned: snapshot.completedTotal >= 2 },
    { title: 'Consistency', rule: 'Complete a stage in two consecutive weeks.',
      earned: gamification.streak.longestStreakWeeks >= 2 },
  ];
  return (
    <section aria-label="Achievements" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 @[38rem]:grid-cols-2">
        <Achievement {...data} />
        <WeeklyTarget streak={gamification.streak} />
      </div>
      <h2 className={heading}>XP milestones</h2>
      <ol aria-label="XP milestones" className="grid grid-cols-1 gap-4 @[25rem]:grid-cols-2 @[42rem]:grid-cols-3">
        {milestones.map(({ title, minXp, levelNumber }) => {
          const active = levelNumber === current?.levelNumber;
          const locked = minXp > gamification.totalXp;
          const Icon = locked ? Lock : active ? Award : Check;
          return (
            <li key={levelNumber} aria-current={active ? 'step' : undefined}
              className="flex min-w-0 items-start gap-3 text-sm [overflow-wrap:anywhere]">
              <Icon aria-hidden className={cn('size-10 shrink-0 rounded-full p-2',
                locked ? 'bg-muted text-muted-foreground' : active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-brand-blue')} />
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-muted-foreground">{locked ? 'Locked' : active ? 'Current' : 'Earned'} · {minXp.toLocaleString('en-US')} XP</p>
              </div>
            </li>
          );
        })}
      </ol>
      <h2 className={heading}>Achievement badges</h2>
      <p className="text-sm text-muted-foreground">Badges recognize learning activities separately from XP levels.
        {data.dataSource === 'demo' ? ' These examples are for practice only.' : ' No badge history is available yet.'}</p>
      {data.dataSource === 'demo' && (
        <ul className="grid grid-cols-1 gap-4 @[42rem]:grid-cols-3">
          {badges.map(({ title, rule, earned }) => (
            <li key={title} className="flex items-start gap-3">
              <Award aria-hidden className={cn('size-10 shrink-0 rounded-full p-2',
                earned ? 'bg-secondary text-brand-blue' : 'bg-muted text-muted-foreground')} />
              <div className="text-sm">
                <p className="font-bold">{title}</p>
                <p className="text-muted-foreground">{earned ? 'Earned' : 'Not earned'} · {rule}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
