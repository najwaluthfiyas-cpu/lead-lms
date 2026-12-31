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
  active: 'Belum ada modul yang sedang dipelajari.',
  pending: 'Semua modul sudah dimulai.',
  completed: 'Belum ada modul selesai.',
  saved: 'Belum ada materi tersimpan.',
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
  if (!data) return <LoadingState label="Memuat My Learning…" />;
  const tabs = Object.keys(labels) as (keyof typeof labels)[];
  const previous = tabs.find(tab => tab === history.state?.learningTab);
  return (
    <div className="@container space-y-6 [overflow-wrap:anywhere]">
      <h1 className="font-display text-[28px] font-bold text-primary">My Learning</h1>
      <Tabs defaultValue={previous ?? (data.active.length ? 'active' : data.pending.length ? 'pending' : 'completed')}>
        <TabsList aria-label="Daftar belajar" className="grid grid-cols-1 gap-1 @[16rem]:grid-cols-2 @[38rem]:grid-cols-4">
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
                description={tab === 'saved' ? 'Simpan materi dari Knowledge Hub.' : 'Cari modul di Explore Learning.'}
                action={<Button className="h-auto whitespace-normal" onClick={() =>
                  onNavigate(tab === 'saved' ? 'knowledge-hub' : 'explore')}>
                  {tab === 'saved' ? 'Buka Knowledge Hub' : 'Buka Explore'}
                </Button>} />
            ) : (
              <Card className="divide-y">
                {data[tab].map(item => {
                  const saved = 'resourceId' in item;
                  const record = 'moduleId' in item;
                  const id = saved ? item.resourceId : record ? item.moduleId : item.id;
                  const action = saved ? 'Buka materi' : !record ? 'Mulai belajar' :
                    item.status === 'completed' ? 'Tinjau modul' : 'Lanjutkan belajar';
                  return (
                    <div key={id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0 flex-[1_1_16rem] space-y-1">
                        <h2 className="font-semibold text-primary">{item.title}</h2>
                        <p className="text-sm text-muted-foreground">
                          {saved ? item.resourceTypeName : record ? (
                            <>
                              {item.completedStagesCount}/{item.requiredStagesCount} tahap · {item.progressPercent}% · {item.awardedXp} XP
                              {item.latestEvaluationScore != null && (
                                <> · Nilai terakhir {item.latestEvaluationScore}% · {item.evaluationPassed ? 'Sudah lulus' : 'Belum lulus'}</>
                              )}
                            </>
                          ) : <>{item.estimatedMinutes} menit · {item.baseXp} XP saat selesai</>}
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
      {isDemo && <p className="text-sm text-muted-foreground">Progres dan simpanan contoh direset saat halaman dimuat ulang.</p>}
      <Achievements data={data.dashboard} />
    </div>
  );
}
