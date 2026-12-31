import type {
  CatalogModuleItem, KnowledgeCatalogItem, KnowledgeResourceDetail, KnowledgeContentFormat, KnowledgeResourceTypeSummary,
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
const faqType = { id: 8, slug: 'faq', name: 'FAQ', description: 'Pertanyaan umum', sortOrder: 7 };
resourceTypes.push(faqType);

const faqs = [
  {
    id: 8, category: analysis, topic: 'Pengurutan data',
    title: 'Bagaimana agar judul kolom tidak ikut diurutkan?',
    summary: 'Di Google Spreadsheet, pilih rentang tabel. Buka opsi pengurutan lanjutan dan tandai baris pertama sebagai header sebelum memilih kolom pengurutan.',
    url: 'https://support.google.com/docs/answer/3540681?hl=id',
  },
  {
    id: 9, category: communication, topic: 'Umpan balik',
    title: 'Bagaimana memberi masukan untuk satu kalimat saja?',
    summary: 'Sorot kalimat di Google Dokumen, pilih Tambahkan komentar, lalu tulis saran dan klik Komentar. Rekan bisa langsung melihat bagian yang dimaksud.',
    url: 'https://support.google.com/docs/answer/65129?hl=id',
  },
  {
    id: 10, category: analysis, topic: 'Pembekuan baris',
    title: 'Bagaimana agar judul kolom tetap terlihat saat tabel digulir?',
    summary: 'Di Google Spreadsheet pada komputer, pilih baris pertama yang berisi judul. Buka Lihat → Bekukan, lalu pilih satu baris.',
    url: 'https://support.google.com/docs/answer/9060449?hl=id',
  },
  {
    id: 11, category: communication, topic: 'Usulan revisi',
    title: 'Bagaimana mengusulkan revisi tanpa langsung mengubah tulisan rekan?',
    summary: 'Di Google Dokumen, buka menu Pengeditan dan pilih Pemberian saran. Ketik revisi agar pemilik dokumen bisa meninjaunya sebelum menerima perubahan.',
    url: 'https://support.google.com/docs/answer/6033474?hl=id',
  },
  {
    id: 12, category: communication, topic: 'Riwayat tim',
    title: 'Bagaimana meninjau perubahan yang dibuat tim?',
    summary: 'Jika punya izin edit, buka dokumen di komputer dan klik Terakhir diedit di kanan atas. Pilih versi sebelumnya untuk membandingkan perubahan.',
    url: 'https://support.google.com/docs/answer/190843?hl=id',
  },
  {
    id: 13, category: communication, topic: 'Pembagian tugas',
    title: 'Bagaimana meminta rekan meninjau sel tertentu?',
    summary: 'Tambahkan komentar pada sel. Ketik tanda tambah diikuti alamat email rekan agar ia menerima pesan dan tautan ke lembar kerja.',
    url: 'https://support.google.com/docs/answer/9331169?hl=id',
  },
  {
    id: 14, category: communication, topic: 'Tanya jawab',
    title: 'Bagaimana menampung pertanyaan saat presentasi?',
    summary: 'Di Google Slide, buka menu di samping Slideshow dan pilih Tampilan Presenter. Di Alat audiens, pilih Mulai sesi baru.',
    url: 'https://support.google.com/docs/answer/6386827?hl=id',
  },
  {
    id: 15, category: analysis, topic: 'Validasi data',
    title: 'Bagaimana menyeragamkan isian status tugas?',
    summary: 'Buat dropdown pada sel status. Di aturan validasi, masukkan pilihan seperti Baru dan Selesai atau ambil daftar dari rentang sel.',
    url: 'https://support.google.com/docs/answer/186103?hl=id',
  },
  {
    id: 16, category: analysis, topic: 'Analisis data',
    title: 'Mengapa sebagian nilai hilang dari hasil QUERY?',
    summary: 'Cek tipe data tiap kolom. Jika teks dan angka bercampur, QUERY mengikuti tipe yang paling banyak muncul dan menganggap nilai tipe lain kosong.',
    url: 'https://support.google.com/docs/answer/3093343?hl=id',
  },
  {
    id: 17, category: analysis, topic: 'Tabel',
    title: 'Bagaimana membuat tabel di slide?',
    summary: 'Di komputer, buka slide lalu pilih Sisipkan → Tabel. Tentukan jumlah kolom dan baris sesuai data yang akan dibandingkan.',
    url: 'https://support.google.com/docs/answer/1696711?hl=id',
  },
].map(item => ({
  ...item, type: faqType.name, provider: 'Bantuan Editor Google Dokumen',
  language: 'id', level: 'L1', checkedAt: '2026-12-31',
  thumbnailUrl: null, thumbnailSource: 'Ikon artikel proyek', license: null,
}));

const resources: KnowledgeCatalogItem[] = materials.map(([, title, contentFormat, category, topic, description], i) => ({
  id: i + 1, title: 'Contoh ' + title, description, contentFormat, topics: [topic],
  categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
  resourceTypeId: resourceTypes[i].id, resourceTypeSlug: resourceTypes[i].slug, resourceTypeName: resourceTypes[i].name,
  authorSource: 'Tim Contoh', allowDownload: false, hasContentBody: false, hasResourceUrl: false,
  hasDownloadUrl: false, isBookmarked: false, bookmarkedAt: null, updatedAt: publishedAt,
}));

for (const faq of faqs) {
  const { category } = faq;
  resources.push({
    id: faq.id, title: 'Contoh FAQ · ' + faq.title, description: faq.summary,
    contentFormat: 'article', topics: [faq.topic], authorSource: faq.provider,
    categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
    resourceTypeId: faqType.id, resourceTypeSlug: faqType.slug, resourceTypeName: faq.type,
    allowDownload: false, hasContentBody: false, hasResourceUrl: true, hasDownloadUrl: false,
    isBookmarked: false, bookmarkedAt: null, updatedAt: publishedAt,
  });
}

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
  const detail = pathname.match(/^\/api\/knowledge\/resources\/(\d+)$/);
  if (detail) {
    const faq = faqs.find(entry => entry.id === Number(detail[1]));
    const item = resources.find(entry => entry.id === faq?.id);
    if (!faq || !item) return;
    const resource: KnowledgeResourceDetail = {
      ...item, contentBody: null, resourceUrl: faq.url, hasDownloadSource: false,
      relatedResources: [], relatedModules: [],
    };
    return Response.json({ resource });
  }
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
