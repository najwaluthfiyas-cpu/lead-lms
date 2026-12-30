import { useState } from 'react';
import { Comparison, CoverArt } from './Comparison';
import type { Sample, Technique } from './TechniqueGallery';

function Color({ modules, motion }: Sample) {
  const [index, setIndex] = useState(0);
  const choices = modules.filter((m, i) => m.categoryName?.trim() &&
    modules.findIndex(other => other.categoryName === m.categoryName) === i).slice(0, 2);
  const current = choices[index];
  if (choices.length < 2) return <p>Perlu dua kategori untuk membandingkan warna. Pilih teknik lain.</p>;

  return (
    <>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="font-semibold">Kategori sampul</legend>
        {choices.map((m, i) => (
          <label key={m.id} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input name="cover" type="radio" checked={i === index} onChange={() => setIndex(i)} />
            {m.categoryName}
          </label>
        ))}
      </fieldset>
      <Comparison>{flat => (
        <>
          <div className="mx-auto w-36 max-w-full rounded-md" style={{
            backgroundColor: index ? 'var(--accent)' : 'var(--primary)',
            backgroundImage: flat ? undefined : 'linear-gradient(135deg, transparent 35%, var(--accent))',
            transition: motion && !flat ? 'background-color 180ms ease-out' : 'none',
          }}>
            <CoverArt />
          </div>
          <p className="text-sm font-semibold text-accent">{current.categoryName}</p>
          <p className="font-bold">{current.title}</p>
        </>
      )}</Comparison>
    </>
  );
}

export default {
  title: 'Warna kategori', destination: 'Home dan Explore Learning', bytes: 1844,
  purpose: 'Ganti kategori untuk mengenali kelompok modul dari warna sampul. Nama kategori selalu terlihat.',
  Example: Color,
} satisfies Technique;
