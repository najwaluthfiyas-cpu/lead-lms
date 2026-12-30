import { useEffect, useState, type ComponentType } from 'react';
import { Button } from '../ui/button';
import { ErrorState } from '../ui/feedback';
import { authFetch } from '@/src/lib/firebase';
import type { CatalogModuleItem } from '@/src/shared/types';

export type Sample = { motion: boolean; modules: CatalogModuleItem[] };
export type Technique = {
  title: string;
  purpose: string;
  destination: string;
  bytes: number;
  Example: ComponentType<Sample>;
};

const techniques = Object.values(import.meta.glob<Technique>('./*.example.tsx', {
  eager: true, import: 'default',
}));

export default function TechniqueGallery() {
  const [selected, setSelected] = useState(0);
  const [still, setStill] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<CatalogModuleItem[] | 'loading' | 'error'>('loading');

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await authFetch('/api/learning/modules');
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.modules)) throw new Error();
        if (active) setResult(data.modules);
      } catch {
        if (active) setResult('error');
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setResult('loading');
    setAttempt(n => n + 1);
  }

  if (result === 'loading') return <div role="status" className="h-32 rounded-lg bg-muted p-4">Memuat contoh…</div>;
  if (result === 'error') return <ErrorState onRetry={retry} />;
  if (!result.length || !techniques.length) return <p>Contoh belum tersedia. <Button onClick={retry}>Muat ulang</Button></p>;

  const { Example, destination, purpose, bytes, title } = techniques[selected];
  const motion = !still && !reduced;
  return (
    <div className="space-y-6 text-base [overflow-wrap:anywhere] [&_input]:accent-primary [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-accent">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="grid min-w-0 gap-2 font-semibold">
          Teknik yang dicoba
          <select className="h-11 min-w-0 rounded-md border bg-card px-2" value={selected}
            onChange={event => setSelected(Number(event.target.value))}>
            {techniques.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" className="size-5" checked={!motion} disabled={reduced}
            onChange={event => setStill(event.target.checked)} />
          Tanpa gerakan{reduced && ' (sesuai perangkat)'}
        </label>
      </div>
      <article className="space-y-4">
        <header className="space-y-2">
          <p className="text-sm font-semibold text-accent">{destination} · Sumber contoh {bytes} byte</p>
          <h3 className="text-section font-bold text-primary">{title}</h3>
          <p>{purpose}</p>
        </header>
        <Example modules={result} motion={motion} />
      </article>
    </div>
  );
}
