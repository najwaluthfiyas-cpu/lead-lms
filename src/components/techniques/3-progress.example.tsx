import { useState } from 'react';
import { Comparison } from './Comparison';
import type { Technique } from './TechniqueGallery';

function Ring() {
  const [done, setDone] = useState(3);
  const total = done < 0 ? 0 : 4;
  const percent = total ? done * 100 / total : null;

  return (
    <>
      <label className="flex flex-wrap items-center gap-3">Tahap selesai
        <select className="h-11 rounded-md border bg-card px-3" value={done}
          onChange={event => setDone(Number(event.target.value))}>
          {[0, 1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}
          <option value="-1">Total belum ada</option>
        </select>
      </label>
      <Comparison>{flat => (
        <div className="grid min-h-40 place-items-center gap-4">
          {percent !== null && (flat ? (
            <div aria-hidden className="h-3 w-full rounded-full bg-secondary">
              <div className="h-full rounded-full bg-accent" style={{ width: percent + '%' }} />
            </div>
          ) : (
            <svg aria-hidden width="112" height="112" viewBox="0 0 112 112" className="text-accent">
              <g fill="none" strokeWidth="10">
                <circle cx="56" cy="56" r="48" stroke="var(--secondary)" />
                <circle cx="56" cy="56" r="48" stroke="currentColor" pathLength="100"
                  strokeDasharray="100" strokeDashoffset={100 - percent} transform="rotate(-90 56 56)" />
              </g>
              <text x="56" y="63" textAnchor="middle" fontSize="20" fontWeight="bold" fill="currentColor">{percent}%</text>
            </svg>
          ))}
          <p className="font-semibold">{percent === null ? 'Jumlah tahap belum tersedia' : done + ' dari ' + total + ' tahap selesai · ' + percent + '%'}</p>
        </div>
      )}</Comparison>
    </>
  );
}

export default {
  title: 'Cincin progres', destination: 'Home dan Explore Learning', bytes: 2069,
  purpose: 'Lihat berapa tahap yang tersisa pada modul contoh. Ubah angka untuk membandingkan cincin dan batang.',
  Example: Ring,
} satisfies Technique;
