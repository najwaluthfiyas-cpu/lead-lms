import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, History, PowerOff } from 'lucide-react';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { demoLearner, type DemoLearner } from '@/src/lib/demoLearner';
import { AI_COMPANION_MODE_LABELS, type AiCompanionMode } from '@/src/shared/types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';

type Example = {
  mode: AiCompanionMode;
  question: string;
  answer: string;
  resourceId?: number;
  title: string;
};

type Session = {
  enabled: boolean;
  toggle: () => void;
  recent: Example[];
  remember: (item: Example) => void;
};

const ExamplesContext = createContext<Session | null>(null);

export function ExampleProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(isDemo);
  const [history, setHistory] = useState<Partial<Record<DemoLearner, Example[]>>>({});
  const learner = demoLearner;
  const recent = history[learner] ?? [];
  function remember(item: Example) {
    setHistory(previous => ({
      ...previous,
      [learner]: [item, ...(previous[learner] ?? []).filter(old =>
        old.question !== item.question || old.title !== item.title)].slice(0, 10),
    }));
  }
  return (
    <ExamplesContext.Provider value={{ enabled, toggle: () => setEnabled(value => !value), recent, remember }}>
      {children}
    </ExamplesContext.Provider>
  );
}

export function useExamples() {
  const session = useContext(ExamplesContext);
  if (!session) throw new Error('ExampleProvider diperlukan');
  return session;
}

export function Unavailable() {
  return <EmptyState icon={PowerOff} title="AI belum diaktifkan"
    description="Kamu tetap bisa belajar melalui Explore Learning dan Knowledge Hub." />;
}

function Answer({ item, open }: { item: Example; open?: (id: number) => void }) {
  const id = item.resourceId;
  return (
    <div className="space-y-2 rounded-lg bg-secondary p-4">
      <p className="text-sm font-bold text-brand-blue">Jawaban contoh</p>
      <p className="max-w-[72ch] leading-relaxed">{item.answer}</p>
      <p className="text-sm font-semibold">Rujukan materi</p>
      {open && id != null ? (
        <Button variant="outline" className="w-full justify-start text-left" onClick={() => open(id)}>
          <BookOpen aria-hidden size={16} />{item.title}
        </Button>
      ) : <p className="text-sm">{item.title}</p>}
    </div>
  );
}

export function Questions({ items, open }: { items: Example[]; open?: (id: number) => void }) {
  const { remember } = useExamples();
  const [selected, setSelected] = useState<Example>();
  return (
    <div className="space-y-3">
      <h2 className="font-semibold text-primary">Pilih pertanyaan contoh</h2>
      {items.map(item => (
        <Button key={item.question} variant={selected?.question === item.question ? 'default' : 'outline'}
          className="w-full justify-start text-left" aria-pressed={selected?.question === item.question}
          onClick={() => { setSelected(item); remember(item); }}>
          {item.question}
        </Button>
      ))}
      <div aria-live="polite">{selected && <Answer item={selected} open={open} />}</div>
    </div>
  );
}

export function CatalogExamples({ mode, open }: { mode: AiCompanionMode; open: (id: number) => void }) {
  const { recent } = useExamples();
  const [items, setItems] = useState<Example[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!isDemo) return;
    let current = true;
    async function load() {
      try {
        const response = await authFetch('/api/demo/companion');
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error();
        if (current) setItems(result);
      } catch {
        if (current) setFailed(true);
      }
    }
    void load();
    return () => { current = false; };
  }, [attempt]);

  if (failed) return <ErrorState onRetry={() => { setFailed(false); setAttempt(attempt + 1); }} />;
  if (!items) return <LoadingState label="Memuat pertanyaan…" />;
  const choices = items.filter(item => item.mode === mode);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <Card className="space-y-4 p-5">
        <h2 className="text-section font-bold text-primary">{AI_COMPANION_MODE_LABELS[mode]}</h2>
        {choices.length ? <Questions key={mode} items={choices} open={open} /> :
          <p>Belum ada pertanyaan. Pilih mode lain.</p>}
      </Card>
      <Card className="space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-bold text-primary"><History aria-hidden size={18} />Riwayat</h2>
        <p className="text-sm text-muted-foreground">{recent.length
          ? 'Hingga 10 pertanyaan terakhir sampai halaman dimuat ulang.'
          : 'Belum ada riwayat. Pilih pertanyaan untuk melihat jawaban.'}</p>
        {recent.map(item => (
          <details key={item.title + item.question} className="border-t pt-2">
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-primary">
              {AI_COMPANION_MODE_LABELS[item.mode]} · {item.question}
            </summary>
            <Answer item={item} open={open} />
          </details>
        ))}
      </Card>
    </div>
  );
}
