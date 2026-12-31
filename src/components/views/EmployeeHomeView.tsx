import { useState } from 'react';
import { dashboardFor, readEmployee, useEmployeeData } from '../learning/data';
import { Achievement, WeeklyTarget } from '../learning/Achievements';
import { ArrowRight, BookOpen, ChevronRight, FileText, type LucideIcon } from 'lucide-react';
import hero from '@/src/assets/images/hero_lms_navy_1798540183409.jpg';
import type { AppRoute } from '@/src/components/layout/AppShell';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { EmptyState, ErrorState, LoadingState } from '@/src/components/ui/feedback';
import { Progress } from '@/src/components/ui/progress';
import { isDemo } from '@/src/lib/firebase';
import type { AuthUserProfile, EmployeeHomeDashboardData, EmployeeKnowledgePersonalData, HomeContinueModuleItem } from '@/src/shared/types';

interface HomeProps {
  user: AuthUserProfile;
  allDone: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenModule: (id: number) => void;
  onOpenKnowledgeResource: (id: number) => void;
}

const heading = 'font-display text-lg font-bold text-primary';

function coverTitle(title: string) {
  return isDemo ? title.replace(/^Sample (· )?/, '') : title;
}

function nextStep(item: HomeContinueModuleItem) {
  if (item.completedStagesCount < item.requiredStagesCount) {
    return `${item.completedStagesCount} of ${item.requiredStagesCount} stages complete`;
  }
  if (item.requiresWorksheet && !item.worksheetSubmitted) return 'Submit worksheet';
  if (item.requiresMandatoryEvaluation && !item.evaluationPassed) return 'Take evaluation';
  return 'Review module';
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

async function loadRecent(userId: number, signal: AbortSignal) {
  const { knowledgePersonal } = await readEmployee<{ knowledgePersonal: EmployeeKnowledgePersonalData }>(
    'knowledge-personal', signal);
  if (knowledgePersonal?.userId !== userId || !Array.isArray(knowledgePersonal.accessHistory)) throw new Error();
  return knowledgePersonal.accessHistory.filter(item => item.eventType === 'access').slice(0, 3);
}

function RecentResources({ userId, open }: { userId: number; open: (id: number) => void }) {
  const { data, failed, retry } = useEmployeeData(userId, loadRecent);
  if (failed) return <ErrorState onRetry={retry} message="Could not load recent resources." />;
  if (!data) return <LoadingState label="Loading recent resources…" rows={1} />;
  return (
    <section>
      <h3 className={heading}>Recently viewed in Knowledge Hub</h3>
      <Card className="mt-2 divide-y">
        {data.map(item => <LearningRow key={item.eventId} title={item.title} icon={FileText}
          description={item.resourceTypeName} onClick={() => open(item.resourceId)} />)}
        {!data.length && <p className="p-4 text-sm text-muted-foreground">Open a resource in Knowledge Hub to see it here.</p>}
      </Card>
    </section>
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
  const action = finished ? 'Explore Knowledge Hub' : active ? 'Continue learning'
    : featured ? 'Start learning' : 'Choose a module';
  const open = () => {
    if (finished) onNavigate('knowledge-hub');
    else if (featured) onOpenModule(featured.moduleId);
    else onNavigate('explore');
  };

  return (
    <div className="@container space-y-5 [overflow-wrap:anywhere] [&_button]:scroll-my-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section font-bold text-primary @[36rem]:text-title">{name ? `Hello, ${name}!` : 'Hello!'}</h2>
        <span className="text-sm font-semibold text-brand-blue">
          {gamification.level.current && gamification.level.current.title + ' · '}{gamification.totalXp} XP
        </span>
      </div>
      <div className="grid gap-5 @[60rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {empty ? (
          <EmptyState icon={BookOpen} title="Nothing here yet"
            description="Browse modules in Explore Learning."
            action={<Button onClick={() => onNavigate('explore')}>Open Explore Learning</Button>} />
        ) : (
          <Card className="grid overflow-hidden @[36rem]:grid-cols-[3fr_2fr]">
            <div className="flex min-w-0 flex-col justify-center gap-4 p-5 @[36rem]:p-7">
              <div>
                <p className="mb-2 text-sm font-semibold text-brand-blue">
                  {finished ? 'All modules complete' : active ? 'Active module' : 'Featured module'}
                </p>
                <h3 className="text-section font-bold leading-tight text-primary @[36rem]:text-title">
                  {finished ? `${data.snapshot.completedTotal} modules complete` : featured ? coverTitle(featured.title) : 'Find your next module'}
                </h3>
              </div>
              {active ? (
                <div className="space-y-2">
                  <p className="flex flex-wrap justify-between gap-2 text-sm">
                    {nextStep(active)} <strong className="text-brand-blue">{Math.round(active.progressPercent)}%</strong>
                  </p>
                  <Progress value={active.progressPercent} label="Module progress" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {finished ? 'Find reading and guides to put your learning into practice.'
                    : recommendedLearning[0]?.reason || 'Choose a topic in Explore Learning.'}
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
              <h3 className={heading}>Other active modules</h3>
              <Card className="mt-2 divide-y">
                {others.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                  description={nextStep(m)} onClick={() => onOpenModule(m.moduleId)} />)}
              </Card>
            </section>
          )}
          {isDemo && <RecentResources userId={user.id} open={onOpenKnowledgeResource} />}
          <section>
            <h3 className={heading}>Recommended for you</h3>
            <Card className="mt-2 divide-y">
              {choices.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                description={m.reason} onClick={() => onOpenModule(m.moduleId)} />)}
              {recommendedResources.map(r => <LearningRow key={r.resourceId} title={r.title} icon={FileText}
                description={r.reason} onClick={() => onOpenKnowledgeResource(r.resourceId)} />)}
              {!choices.length && !recommendedResources.length &&
                <p className="p-4 text-sm text-muted-foreground">No other recommendations yet.</p>}
            </Card>
          </section>
          <section>
            <h3 className={heading}>New content</h3>
            <Card className="mt-2 divide-y">
              {newLearningContent.map(m => <LearningRow key={m.moduleId} title={m.title} icon={BookOpen}
                description={m.summary} onClick={() => onOpenModule(m.moduleId)} />)}
              {!newLearningContent.length && <p className="p-4 text-sm text-muted-foreground">No new modules yet.</p>}
            </Card>
          </section>
        </div>
        <div className="space-y-3">
          <Achievement {...data} />
          <Button variant="ghost" className="h-auto w-full whitespace-normal text-brand-blue" onClick={() => onNavigate('profile')}>
            View profile <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function EmployeeHomeView(props: HomeProps) {
  const { data, failed, retry } = useEmployeeData(props.user.id, dashboardFor);
  if (failed) return <ErrorState onRetry={retry} />;
  if (!data) return <LoadingState label="Loading learning summary…" />;
  return <HomeContent {...props} data={data} />;
}
