import { Award, Check, Target } from 'lucide-react';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/progress';
import { isDemo } from '@/src/lib/firebase';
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
        <Target aria-hidden className="size-5 shrink-0 text-brand-blue" /> Target minggu ini
      </h3>
      <div>
        <p className="font-semibold">{met ? 'Target tercapai' : 'Selesaikan satu aktivitas'}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {met ? `${currentWeek.activities} aktivitas selesai minggu ini.` : 'Mulai dari satu tahap di modul pilihanmu.'}
        </p>
      </div>
      <div className="mt-auto border-t pt-4">
        <p className="text-sm font-semibold text-primary">
          {streak.currentStreakWeeks ? `Aktif ${streak.currentStreakWeeks} minggu berturut-turut` : 'Belum ada minggu aktif'}
        </p>
        {weeks.length > 0 && (
          <ol className="mt-3 grid grid-cols-2 gap-1 @[16rem]:grid-cols-4 text-xs text-muted-foreground" aria-label="Riwayat mingguan">
            {weeks.map((week, i) => (
              <li key={week.isoWeek} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center [overflow-wrap:anywhere]">
                <span className={cn('grid size-6 place-items-center rounded-full',
                  week.active ? 'bg-brand-blue text-primary-foreground' : 'border border-muted-foreground')}>
                  {week.active && <Check aria-hidden className="size-4" />}
                </span>
                {i === weeks.length - 1 ? 'Minggu ini' : `Pekan ${week.week}`}
                <span className="sr-only">{week.active ? 'Aktif' : 'Belum aktif'}</span>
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
        <Award aria-hidden className="size-5 shrink-0 text-brand-blue" /> {level.current?.title ?? 'Pencapaian'}
      </h3>
      <p className="text-sm">{snapshot.completedTotal} modul selesai · {totalXp} XP</p>
      {level.next && goal != null && goal > 0 ? (
        <>
          <Progress label="XP terkumpul dari syarat level berikutnya" value={100 * totalXp / goal} />
          <p className="text-sm text-muted-foreground">
            <strong className="text-primary">{Math.max(0, goal - totalXp)} XP lagi</strong> untuk menjadi {level.next.title}.
            {isDemo && goal === 1750 && ' Batas level ini masih sementara.'}
          </p>
        </>
      ) : <p>{level.current ? 'Kamu sudah mencapai level tertinggi.' : 'Level belum tersedia.'}</p>}
    </Card>
  );
}

export function Achievements({ data }: { data: EmployeeHomeDashboardData }) {
  const { snapshot, gamification } = data;
  const badges = [
    { title: 'Langkah pertama', rule: 'Selesaikan satu modul.', earned: snapshot.completedTotal >= 1 },
    { title: 'Terus belajar', rule: 'Selesaikan dua modul.', earned: snapshot.completedTotal >= 2 },
    { title: 'Konsisten', rule: 'Selesaikan satu tahap tiap pekan selama dua pekan berturut-turut.',
      earned: gamification.streak.longestStreakWeeks >= 2 },
  ];
  return (
    <section aria-label="Pencapaian" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 @[38rem]:grid-cols-2">
        <Achievement {...data} />
        <WeeklyTarget streak={gamification.streak} />
      </div>
      <h2 className={heading}>Lencana</h2>
      <ul className="grid grid-cols-1 gap-4 @[42rem]:grid-cols-3">
        {badges.map(({ title, rule, earned }) => (
          <li key={title} className="flex items-start gap-3">
            <Award aria-hidden className={cn('size-10 shrink-0 rounded-full p-2',
              earned ? 'bg-secondary text-brand-blue' : 'bg-muted text-muted-foreground')} />
            <div className="text-sm">
              <p className="font-bold">{title}</p>
              <p className="text-muted-foreground">{earned ? 'Diraih' : 'Belum diraih'} · {rule}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
