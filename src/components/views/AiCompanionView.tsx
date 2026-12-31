import { useState } from 'react';
import { BookOpen, Compass, HelpCircle, MessageSquare } from 'lucide-react';
import { isDemo } from '@/src/lib/firebase';
import { AI_COMPANION_MODE_LABELS, type AiCompanionMode } from '@/src/shared/types';
import { CatalogExamples, Unavailable, useExamples } from '../ai/Examples';
import { Button } from '../ui/button';

const modes: [AiCompanionMode, typeof Compass, string][] = [
  ['advisor', Compass, 'Pilih langkah belajar'],
  ['tutor', BookOpen, 'Pahami konsep'],
  ['ask_anything', HelpCircle, 'Cari materi di LMS'],
  ['practice_partner', MessageSquare, 'Coba latihan'],
];

export function AiCompanionView({ open }: { open: (id: number) => void }) {
  const { enabled, toggle } = useExamples();
  const [mode, setMode] = useState<AiCompanionMode>('advisor');
  return (
    <section className="space-y-5 [overflow-wrap:anywhere] [&_button]:scroll-my-24 [&_summary]:scroll-my-24 [&_button]:h-auto [&_button]:whitespace-normal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title font-bold text-primary">AI Learning Companion</h1>
        {isDemo && <Button variant="outline" onClick={toggle}>
          {enabled ? 'Lihat keadaan nonaktif' : 'Tampilkan contoh'}
        </Button>}
      </div>
      {isDemo && enabled ? (
        <>
          <p className="text-muted-foreground">Simulasi lokal tanpa layanan AI. Jawaban contoh tidak memberi nilai atau XP.</p>
          <div role="group" aria-label="Mode belajar" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {modes.map(([id, Icon, hint]) => (
              <Button key={id} aria-pressed={mode === id} variant={mode === id ? 'default' : 'outline'}
                className="justify-start gap-3 px-4 py-4 text-left" onClick={() => setMode(id)}>
                <Icon aria-hidden size={20} />
                <span>{AI_COMPANION_MODE_LABELS[id]}<span className="block font-normal">{hint}</span></span>
              </Button>
            ))}
          </div>
          <CatalogExamples mode={mode} open={open} />
        </>
      ) : <Unavailable />}
    </section>
  );
}
