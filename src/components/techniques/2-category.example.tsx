import { useState } from 'react';
import { Comparison } from './Comparison';
import type { Sample, Technique } from './TechniqueGallery';

function Category({ modules }: Sample) {
  const [category, setCategory] = useState('Semua');
  const categoryOf = (name: string | null) => name?.trim() || 'Tanpa kategori';
  const choices = ['Semua', ...new Set(modules.map(m => categoryOf(m.categoryName)))];
  const results = modules.filter(m => category === 'Semua' || categoryOf(m.categoryName) === category);

  return (
    <Comparison>{flat => (
      <>
        {flat ? (
          <label className="grid gap-2">Kategori
            <select className="h-11 min-w-0 rounded-md border px-2" value={category}
              onChange={event => setCategory(event.target.value)}>
              {choices.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        ) : (
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2">Kategori</legend>
            {choices.map(name => (
              <label key={name} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 has-checked:border-accent has-checked:bg-secondary has-checked:font-bold">
                <input type="radio" name="category" value={name} checked={category === name}
                  onChange={() => setCategory(name)} />
                {name}
              </label>
            ))}
          </fieldset>
        )}
        <p role={flat ? undefined : 'status'} className="font-bold text-accent">{category} · {results.length} modul</p>
        <ul className="divide-y">{results.map(m => <li key={m.id} className="py-2">{m.title}</li>)}</ul>
      </>
    )}</Comparison>
  );
}

export default {
  title: 'Pilihan kategori', destination: 'Explore Learning', bytes: 1992,
  purpose: 'Saring modul tanpa membuka daftar. Pilih kategori, lalu kembali ke Semua. Kedua versi berubah bersama.',
  Example: Category,
} satisfies Technique;
