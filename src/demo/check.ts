// Jalankan dengan bun src/demo/check.ts
import { strict as assert } from 'node:assert';
import { materials, catalogResponse, modules } from './catalog';
import { kinds } from './sources';

function unique(values: (number | string)[], name: string) {
  assert.equal(new Set(values).size, values.length, name + ' ganda');
}
unique(materials.map(m => m.id), 'ID materi');
unique(materials.map(m => m.url), 'URL');
for (const m of materials) {
  assert(m.description.length <= 160 && m.description.trim() && m.title.includes('Contoh'), m.title);
  assert(new URL(m.url).protocol === 'https:' && m.checkedAt && m.authorSource);
  if (m.resourceTypeName !== 'FAQ') assert(m.thumbnailUrl?.startsWith('data:image/svg+xml,'));
  const detail = catalogResponse(new URL('/api/knowledge/resources/' + m.id, 'https://localhost'), 'GET');
  assert.equal((await detail!.json()).resource.resourceUrl, m.url);
}
for (const kind of kinds) {
  const rows = materials.filter(m => m.resourceTypeName === kind);
  console.log(kind, rows.length, 'Bahasa Indonesia', rows.filter(m => m.language === 'id').length);
  assert(rows.length >= 10, kind);
  assert.equal(rows.filter(m => m.categorySlug === 'soft-skills').length * 2, rows.length, kind);
}

unique(modules.map(m => m.id), 'ID modul');
unique(modules.map(m => m.code), 'Kode modul');
for (const slug of ['supporting-technical-skills', 'soft-skills']) {
  const group = modules.filter(m => m.categorySlug === slug);
  assert.equal(group.length, 6);
  assert.equal(new Set(group.map(m => m.competencyLevel)).size, 4);
  assert.equal(new Set(group.map(m => m.navigationMode)).size, 3);
  assert(group.every(m => m.imageUrl?.startsWith('data:image/svg+xml,')));
}
