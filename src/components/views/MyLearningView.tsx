import { BookOpen } from 'lucide-react';
import type { AppRoute } from '../layout/AppShell';
import { Achievements } from '../learning/Achievements';
import { dashboardFor, readEmployee, useEmployeeData } from '../learning/data';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { authFetch, isDemo } from '@/src/lib/firebase';
import type { CatalogModuleItem, EmployeeKnowledgePersonalData, EmployeeMyLearningData } from '@/src/shared/types';

async function loadLearning(userId: number, signal: AbortSignal) {
  const [dashboard, { myLearning }, { knowledgePersonal }, catalog] = await Promise.all([
    dashboardFor(userId, signal),
    readEmployee<{ myLearning: EmployeeMyLearningData }>('my-learning', signal),
    readEmployee<{ knowledgePersonal: EmployeeKnowledgePersonalData }>('knowledge-personal', signal),
    authFetch('/api/learning/modules', { signal }),
  ]);
  if (!catalog.ok || myLearning?.userId !== userId || knowledgePersonal?.userId !== userId ||
      !Array.isArray(myLearning.records) || !Array.isArray(knowledgePersonal.savedResources)) throw new Error();
  const { modules }: { modules: CatalogModuleItem[] } = await catalog.json();
  const enrolled = new Set(myLearning.records.filter(r => r.status !== 'not_started').map(r => r.moduleId));
  return {
    dashboard,
    pending: modules.filter(m => m.enrollment.status === 'not_started' && !enrolled.has(m.id)),
    active: myLearning.records.filter(r => r.status === 'in_progress'),
    completed: myLearning.records.filter(r => r.status === 'completed'),
    saved: knowledgePersonal.savedResources,
  };
}

const labels = {
  active: 'In Progress', pending: 'To Be Learned', completed: 'Completed', saved: 'Saved',
};
const empty = {
  active: 'No modules in progress.',
  pending: 'You started all available modules.',
  completed: 'No completed modules yet.',
  saved: 'No saved resources yet.',
};

interface Props {
  userId: number;
  onOpenModule: (id: number) => void;
  onOpenKnowledgeResource: (id: number) => void;
  onNavigate: (route: AppRoute) => void;
}

export function MyLearningView({ userId, onOpenModule, onOpenKnowledgeResource, onNavigate }: Props) {
  const { data, failed, retry } = useEmployeeData(userId, loadLearning);
  if (failed) return <ErrorState onRetry={retry} />;
  if (!data) return <LoadingState label="Loading My Learning…" />;
  const tabs = Object.keys(labels) as (keyof typeof labels)[];
  const previous = tabs.find(tab => tab === history.state?.learningTab);
  return (
    <div className="@container space-y-6 [overflow-wrap:anywhere]">
      <h1 className="font-display text-[28px] font-bold text-primary">My Learning</h1>
      <Tabs defaultValue={previous ?? (data.dashboard.snapshot.allPublishedCompleted ? 'completed' : data.active.length ? 'active' : data.pending.length ? 'pending' : 'completed')}>
        <TabsList aria-label="Learning list" className="grid grid-cols-1 gap-1 @[16rem]:grid-cols-2 @[38rem]:grid-cols-4">
          {tabs.map(tab => (
            <TabsTrigger autoFocus={previous === tab} className="min-w-0 whitespace-normal px-1" key={tab} value={tab}>
              {labels[tab]} ({data[tab].length})
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(tab => (
          <TabsContent key={tab} value={tab}>
            {!data[tab].length ? (
              <EmptyState icon={BookOpen} title={empty[tab]} className="p-4"
                description={tab === 'saved' ? 'Save a resource from Knowledge Hub.' : 'Find a module in Explore Learning.'}
                action={<Button className="h-auto whitespace-normal" onClick={() =>
                  onNavigate(tab === 'saved' ? 'knowledge-hub' : 'explore')}>
                  {tab === 'saved' ? 'Open Knowledge Hub' : 'Open Explore Learning'}
                </Button>} />
            ) : (
              <Card className="divide-y">
                {data[tab].map(item => {
                  const saved = 'resourceId' in item;
                  const record = 'moduleId' in item;
                  const id = saved ? item.resourceId : record ? item.moduleId : item.id;
                  const action = saved ? 'Open resource' : !record ? 'Start learning' :
                    item.status === 'completed' ? 'Review module' : 'Continue learning';
                  return (
                    <div key={id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0 flex-[1_1_16rem] space-y-1">
                        <h2 className="font-semibold text-primary">{item.title}</h2>
                        <p className="text-sm text-muted-foreground">
                          {saved ? item.resourceTypeName : record ? (
                            <>
                              {item.requiredStagesCount > 0 && <>{item.completedStagesCount}/{item.requiredStagesCount} stages · </>}{item.progressPercent}% · {item.awardedXp + item.bonusXp} XP
                              {item.bonusXp > 0 && <> ({item.awardedXp} Base XP + {item.bonusXp} Bonus XP)</>}
                              {item.bestEvaluationScore != null && (
                                <> · Best score {item.bestEvaluationScore}% · {item.evaluationPassed ? 'Passed' : 'Not passed'}</>
                              )}
                            </>
                          ) : <>{item.estimatedMinutes} min · {item.baseXp} XP on completion</>}
                        </p>
                      </div>
                      <Button variant="outline" className="h-auto max-w-full whitespace-normal"
                        aria-label={action + ' ' + item.title}
                        onClick={() => {
                          history.replaceState({ ...history.state, learningTab: tab }, '');
                          if (saved) onOpenKnowledgeResource(id);
                          else onOpenModule(id);
                        }}>{action}</Button>
                    </div>
                  );
                })}
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>
      {isDemo && <p className="text-sm text-muted-foreground">Reloading resets demo progress and saved items.</p>}
      <Achievements data={data.dashboard} />
    </div>
  );
}
