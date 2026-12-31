import { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpen, Check, ChevronRight, FileText, Target, type LucideIcon } from 'lucide-react';
import hero from '@/src/assets/images/hero_lms_navy_1798540183409.jpg';
import type { AppRoute } from '@/src/components/layout/AppShell';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/src/components/ui/feedback';
import { Progress } from '@/src/components/ui/progress';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { cn } from '@/src/lib/utils';
import type { AuthUserProfile, EmployeeHomeDashboardData, HomeContinueModuleItem } from '@/src/shared/types';

interface HomeProps {
  user: AuthUserProfile;
  allDone: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenModule: (id: number) => void;
  onOpenKnowledgeResource: (id: number) => void;
}

const heading = 'font-display text-lg font-bold text-primary';

function coverTitle(title: string) {
  return isDemo ? title.replace(/^Contoh (· )?/, '') : title;
}

function nextStep(item: HomeContinueModuleItem) {
  if (item.completedStagesCount < item.requiredStagesCount) {
    return `${item.completedStagesCount} dari ${item.requiredStagesCount} tahap selesai`;
  }
  if (item.requiresWorksheet && !item.worksheetSubmitted) return 'Kirim lembar kerja';
  if (item.requiresMandatoryEvaluation && !item.evaluationPassed) return 'Kerjakan evaluasi';
  return 'Tinjau kembali modul';
}

function LearningRow({ title, description, icon: Icon, onClick }: {
  title: string;
  description: string | null;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick}
      className="flex w-full items-center gap-3 rounded-md p-3 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring @[36rem]:p-4">
      <span className="hidden @[18rem]:grid size-11 shrink-0 place-items-center rounded-md bg-brand-blue-soft text-brand-blue">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-primary">{coverTitle(title)}</span>
        {description && <span className="mt-1 block text-sm text-muted-foreground">{description}</span>}
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-brand-blue" />
    </button>
  );
}

function WeeklyTarget({ streak }: { streak: EmployeeHomeDashboardData['gamification']['streak'] }) {
  // Urutan dari minggu paling lama ke minggu ini.
  const weeks = streak.recentWeeks.slice(-4);
  const currentWeek = weeks.at(-1);
  const met = currentWeek?.active;
  return (
    <Card className="flex flex-col gap-3 p-5 @[36rem]:p-6">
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
          <ol className="mt-3 flex justify-between gap-1 text-xs text-muted-foreground" aria-label="Riwayat mingguan">
            {weeks.map((week, i) => (
              <li key={week.isoWeek} className="flex flex-1 flex-col items-center gap-1 text-center">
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

function Achievement({ gamification, snapshot }: EmployeeHomeDashboardData) {
  const { totalXp, level } = gamification;
  const goal = level.next?.minXp;
  return (
    <Card className="space-y-3 p-5 @[36rem]:p-6">
      <h3 className={cn(heading, 'flex items-center gap-2')}>
        <Award aria-hidden className="size-5 shrink-0 text-brand-blue" /> Pencapaian terdekat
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

function HomeContent({ data, allDone, onNavigate, onOpenModule, onOpenKnowledgeResource, user }: HomeProps & {
  data: EmployeeHomeDashboardData;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const { continueLearning, recommendedLearning, recommendedResources, newLearningContent, gamification } = data;
  const [active, ...others] = continueLearning;
  const finished = allDone && data.snapshot.completedTotal > 0;
  const featured = active ?? recommendedLearning[0];
  const choices = recommendedLearning.filter(item => item.moduleId !== featured?.moduleId);
  const empty = !featured && !newLearningContent.length && !recommendedResources.length;
  const name = user.fullName.trim().split(/\s+/)[0];
  const action = finished ? 'Jelajahi Knowledge Hub' : active ? 'Lanjutkan belajar'
    : featured ? 'Mulai belajar' : 'Pilih modul';
  const open = () => {
    if (finished) onNavigate('knowledge-hub');
    else if (featured) onOpenModule(featured.moduleId);
    else onNavigate('explore');
  };

  return (
    <div className="@container space-y-5 [overflow-wrap:anywhere] [&_button]:scroll-my-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section font-bold text-primary @[36rem]:text-title">{name ? `Halo, ${name}!` : 'Halo!'}</h2>
        <span className="text-sm font-semibold text-brand-blue">
          {gamification.level.current && gamification.level.current.title + ' · '}{gamification.totalXp} XP
        </span>
      </div>
      <div className="grid gap-5 @[60rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {empty ? (
          <EmptyState icon={BookOpen} title="Belum ada materi di Home"
            description="Lihat modul yang tersedia di Explore Learning."
            action={<Button onClick={() => onNavigate('explore')}>Buka Explore Learning</Button>} />
        ) : (
          <Card className="grid overflow-hidden @[36rem]:grid-cols-[3fr_2fr]">
            <div className="flex min-w-0 flex-col justify-center gap-4 p-5 @[36rem]:p-7">
              <div>
                <p className="mb-2 text-sm font-semibold text-brand-blue">
                  {finished ? 'Semua modul selesai' : active ? 'Modul aktif' : 'Modul pilihan'}
                </p>
                <h3 className="text-section font-bold leading-tight text-primary @[36rem]:text-title">
                  {finished ? `${data.snapshot.completedTotal} modul tuntas` : featured ? coverTitle(featured.title) : 'Temukan modul berikutnya'}
                </h3>
              </div>
              {active ? (
                <div className="space-y-2">
                  <p className="flex flex-wrap justify-between gap-2 text-sm">
                    {nextStep(active)} <strong className="text-brand-blue">{Math.round(active.progressPercent)}%</strong>
                  </p>
                  <Progress value={active.progressPercent} label="Kemajuan modul" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {finished ? 'Temukan bacaan dan panduan untuk menerapkan yang sudah kamu pelajari.'
                    : recommendedLearning[0]?.reason || 'Pilih topik yang ingin kamu pelajari di Explore Learning.'}
                </p>
              )}
              <Button className="h-auto w-full whitespace-normal @[36rem]:w-fit" onClick={open}>
                {action} <ArrowRight aria-hidden className="size-4 shrink-0" />
              </Button>
            </div>
            <div className="relative order-first grid h-24 place-items-center bg-secondary @[36rem]:order-last @[36rem]:h-auto">
              {imageFailed ? <BookOpen aria-hidden className="size-12 text-brand-blue" /> : (
                <img src={hero} onError={() => setImageFailed(true)} alt="" width={1200} height={896}
                  loading="lazy" className="absolute inset-0 size-full object-cover" />
              )}
            </div>
          </Card>
        )}
        <WeeklyTarget streak={gamification.streak} />
        <div className="min-w-0 space-y-5">
          {others.length > 0 && (
            <section>
              <h3 className={heading}>Modul aktif lainnya</h3>
              <Card className="mt-2 divide-y">
                {others.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                  description={nextStep(m)} onClick={() => onOpenModule(m.moduleId)} />)}
              </Card>
            </section>
          )}
          <section>
            <h3 className={heading}>Rekomendasi untukmu</h3>
            <Card className="mt-2 divide-y">
              {choices.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                description={m.reason} onClick={() => onOpenModule(m.moduleId)} />)}
              {recommendedResources.map(r => <LearningRow key={r.resourceId} title={r.title} icon={FileText}
                description={r.reason} onClick={() => onOpenKnowledgeResource(r.resourceId)} />)}
              {!choices.length && !recommendedResources.length &&
                <p className="p-4 text-sm text-muted-foreground">Belum ada rekomendasi lain.</p>}
            </Card>
          </section>
          <section>
            <h3 className={heading}>Konten baru</h3>
            <Card className="mt-2 divide-y">
              {newLearningContent.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                description={m.summary} onClick={() => onOpenModule(m.moduleId)} />)}
              {!newLearningContent.length && <p className="p-4 text-sm text-muted-foreground">Belum ada modul baru.</p>}
            </Card>
          </section>
        </div>
        <div className="space-y-3">
          <Achievement {...data} />
          <Button variant="ghost" className="h-auto w-full whitespace-normal text-brand-blue" onClick={() => onNavigate('profile')}>
            Lihat profil <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function EmployeeHomeView(props: HomeProps) {
  const [data, setData] = useState<EmployeeHomeDashboardData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await authFetch('/api/employee/home-dashboard', { signal: controller.signal });
        if (!response.ok) throw new Error();
        const { dashboard } = await response.json();
        if (!dashboard?.gamification?.level || !Array.isArray(dashboard.gamification.streak?.recentWeeks)
          || !dashboard.snapshot || !Array.isArray(dashboard.continueLearning)
          || !Array.isArray(dashboard.recommendedLearning) || !Array.isArray(dashboard.recommendedResources)
          || !Array.isArray(dashboard.newLearningContent)) throw new Error();
        if (!controller.signal.aborted) setData(dashboard);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  if (failed) return <ErrorState onRetry={() => { setFailed(false); setAttempt(value => value + 1); }} />;
  if (!data) return <LoadingState label="Memuat ringkasan belajar…" />;
  return <HomeContent {...props} data={data} />;
}
