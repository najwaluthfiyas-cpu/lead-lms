import type {
  CatalogModuleItem, KnowledgeCatalogItem, KnowledgeContentFormat, KnowledgeResourceTypeSummary,
  ModuleCategorySummary, LearningTier, CompetencyLevel, NavigationMode,
} from '../shared/types';

const categories: ModuleCategorySummary[] = ['Analisis', 'Komunikasi', 'Produktivitas'].map((name, i) => ({
  id: i + 1, name, slug: name.toLowerCase(), description: null, sortOrder: i,
}));
const publishedAt = new Date().toISOString();

function moduleItem(id: number, title: string, summary: string, category: ModuleCategorySummary,
  learningTier: LearningTier, competencyLevel: CompetencyLevel, navigationMode: NavigationMode): CatalogModuleItem {
  const progressPercent = id === 1 ? 50 : id === 3 ? 100 : 0;
  return {
    id, code: 'M0' + id, title: 'Contoh ' + title, summary,
    categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
    learningTier, competencyLevel, navigationMode, worksheetRequirement: 'none',
    requiresWorksheet: false, requiresMandatoryEvaluation: false, feedbackIsMandatory: false,
    estimatedMinutes: { light: 10, standard: 20, extended: 40 }[learningTier],
    baseXp: { light: 50, standard: 100, extended: 150 }[learningTier],
    imageUrl: null, stageCount: 4, publishedAt,
    enrollment: { progressPercent, status: id === 1 ? 'in_progress' : id === 3 ? 'completed' : 'not_started',
      completedAt: id === 3 ? publishedAt : null, lastAccessedAt: progressPercent ? publishedAt : null },
  };
}
const [analysis, communication, productivity] = categories;
const modules = [
  moduleItem(1, 'Membaca Grafik', 'Kenali tren dari data mingguan.', analysis, 'standard', 'L2', 'sequential'),
  moduleItem(2, 'Menyusun Laporan', 'Ubah hasil analisis menjadi laporan singkat.', communication, 'standard', 'L2', 'hybrid'),
  moduleItem(3, 'Mengatur Waktu', 'Susun prioritas harian.', productivity, 'light', 'L1', 'sequential'),
  moduleItem(4, 'Validasi Data', 'Telusuri sumber angka yang tidak konsisten.', analysis, 'extended', 'L4', 'guided_flexible'),
  moduleItem(5, 'Umpan Balik', 'Latih percakapan evaluasi tim.', communication, 'light', 'L1', 'guided_flexible'),
  moduleItem(6, 'Rapat Efektif', 'Tentukan agenda dan tindak lanjut.', productivity, 'extended', 'L3', 'hybrid'),
];

const materials: [string, string, KnowledgeContentFormat, ModuleCategorySummary, string, string][] = [
  ['Artikel', 'Memilih Grafik', 'article', analysis, 'Grafik', 'Batang atau garis?'],
  ['Video', 'Presentasi Data', 'video', communication, 'Grafik', 'Latihan menjelaskan perubahan angka.'],
  ['E-book', 'Manajemen Waktu', 'pdf', productivity, 'Prioritas', 'Panduan membagi waktu kerja.'],
  ['Presentation & Training Materials', 'Rapat Tim', 'presentation', communication, 'Rapat', 'Urutan pembahasan agenda.'],
  ['Template & Tools', 'Tabel Prioritas', 'pdf', productivity, 'Prioritas', 'Lembar kerja untuk membagi tugas.'],
  ['Practical Guide', 'Pemeriksaan Data', 'pdf', analysis, 'Validasi', 'Langkah mengecek duplikasi.'],
  ['Tips & Best Practices', 'Meringkas Notulen', 'article', communication, 'Rapat', 'Catat keputusan dan penanggung jawab.'],
];
const resourceTypes: KnowledgeResourceTypeSummary[] = materials.map(([name], i) => ({
  id: i + 1, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, description: name, sortOrder: i,
}));
const resources: KnowledgeCatalogItem[] = materials.map(([, title, contentFormat, category, topic, description], i) => ({
  id: i + 1, title: 'Contoh ' + title, description, contentFormat, topics: [topic],
  categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
  resourceTypeId: resourceTypes[i].id, resourceTypeSlug: resourceTypes[i].slug, resourceTypeName: resourceTypes[i].name,
  authorSource: 'Tim Contoh', allowDownload: false, hasContentBody: false, hasResourceUrl: false,
  hasDownloadUrl: false, isBookmarked: false, bookmarkedAt: null, updatedAt: publishedAt,
}));

export function catalogResponse({ pathname, searchParams: params }: URL, method: string) {
  const bookmark = pathname.match(/^\/api\/knowledge\/resources\/(\d+)\/bookmark$/);
  if (bookmark && (method === 'POST' || method === 'DELETE')) {
    const item = resources.find(r => r.id === Number(bookmark[1]));
    if (!item) return Response.json({ error: 'Materi tidak ditemukan' }, { status: 404 });
    item.isBookmarked = method === 'POST';
    item.bookmarkedAt = item.isBookmarked ? new Date().toISOString() : null;
    return Response.json({ isBookmarked: item.isBookmarked });
  }
  if (method !== 'GET') return;
  const matches = (key: string, value: string | null) => !params.has(key) || params.get(key) === value;
  const query = params.get('search')?.trim().toLowerCase() ?? '';
  const contains = (...fields: (string | null)[]) => fields.join(' ').toLowerCase().includes(query);
  switch (pathname) {
    case '/api/learning/categories':
    case '/api/knowledge/categories':
      return Response.json({ categories });
    case '/api/learning/modules':
      return Response.json({ modules: modules.filter(m =>
        matches('category', m.categorySlug) && matches('competencyLevel', m.competencyLevel) &&
        matches('learningTier', m.learningTier) && matches('navigationMode', m.navigationMode) &&
        contains(m.title, m.code, m.summary)) });
    case '/api/knowledge/resource-types':
      return Response.json({ resourceTypes });
    case '/api/knowledge/topics':
      return Response.json({ topics: [...new Set(resources.flatMap(r => r.topics))] });
    case '/api/knowledge/resources':
      return Response.json({ resources: resources.filter(r =>
        matches('category', r.categorySlug) && matches('resourceType', r.resourceTypeSlug) &&
        matches('format', r.contentFormat) && matches('bookmarked', String(r.isBookmarked)) &&
        r.topics.some(t => matches('topic', t)) &&
        contains(r.title, r.description, r.authorSource, r.contentFormat, r.resourceTypeName, ...r.topics)) });
  }
}
