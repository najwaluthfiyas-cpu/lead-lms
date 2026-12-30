import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '../ui/button';
import { Comparison, CoverArt } from './Comparison';
import type { Sample, Technique } from './TechniqueGallery';

function Detail({ modules, motion }: Sample) {
  const [selected, setSelected] = useState<number | null>(null);

  function toggle(id: number, flat: boolean, trigger: HTMLButtonElement) {
    const update = () => {
      flushSync(() => setSelected(selected === null ? id : null));
      trigger.focus();
      trigger.scrollIntoView({ block: 'nearest' });
    };
    if (flat || !motion || !document.startViewTransition) update();
    else document.startViewTransition(update);
  }

  return (
    <>
      <style>{`
        ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 180ms }
        ::view-transition-old(root) { display: none }
        ::view-transition-new(root), ::view-transition-group(root) { animation: none }
      `}</style>
      <Comparison>{flat => (
        <ul className="space-y-6">
          {modules.slice(0, 2).map(item => {
            const open = selected === item.id;
            return (
              <li key={item.id} hidden={selected !== null && !open} className="space-y-3">
                <div className="mx-auto max-w-full rounded-md bg-primary" style={{
                  width: open ? 176 : 80,
                  viewTransitionName: flat || !motion ? 'none' : 'sample-cover-' + item.id,
                }}>
                  <CoverArt />
                </div>
                <p className="font-bold">{item.title}</p>
                {open && <div role="status">
                  <p>{item.summary}</p>
                  <p>{item.stageCount} tahap {item.estimatedMinutes && '· ' + item.estimatedMinutes + ' menit'}</p>
                </div>}
                <Button variant="outline" className="transition-none" aria-expanded={open}
                  aria-label={(open ? 'Kembali ke ' : 'Buka detail ') + item.title}
                  onClick={event => toggle(item.id, flat, event.currentTarget)}>
                  {open ? 'Kembali' : 'Buka detail'}
                </Button>
              </li>
            );
          })}
        </ul>
      )}</Comparison>
    </>
  );
}

export default {
  title: 'Sampul menuju detail', destination: 'Explore Learning dan detail modul', bytes: 2576,
  purpose: 'Buka detail untuk mengikuti sampul yang dipilih, lalu kembali ke kartu asal. Versi datar langsung berganti.',
  Example: Detail,
} satisfies Technique;
