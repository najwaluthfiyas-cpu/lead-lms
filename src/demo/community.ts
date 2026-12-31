import { demoLearner, type DemoLearner } from '../lib/demoLearner';
import type { CommunityPostItem, HomeNotificationItem } from '../shared/types';
import { categories } from './catalog';

const since = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString();
const conversations = [
  ['Mika Awan', 'Memilih grafik', 'Untuk rekap empat pekan, kapan kalian memilih batang dibanding garis? Saya ingin menonjolkan perubahan tanpa menyembunyikan penurunan.'],
  ['Laras Pagi', 'Meringkas laporan', 'Saya menaruh keputusan yang dibutuhkan di paragraf pertama. Bagaimana kalian menyusun bagian angka pendukung?'],
  ['Banyu Reka', 'Baris ganda', 'Dua baris bisa punya nama sama tetapi kode berbeda. Kolom apa yang kalian cek sebelum menyimpulkan ada duplikasi?'],
  ['Sora Senja', 'Menutup rapat', 'Kami menyisihkan dua menit untuk membaca ulang keputusan. Apa cara kalian memastikan setiap tugas punya penanggung jawab?'],
  ['Ranu Bintang', 'Label grafik', 'Saya menulis satuan di judul sumbu. Kapan nilai pada setiap titik juga perlu tampil?'],
  ['Mika Awan', 'Meminta masukan', 'Saya mendapat jawaban lebih spesifik ketika menanyakan satu bagian draf. Pertanyaan apa yang paling membantu kalian?'],
  ['Sora Senja', 'Kontras slide', 'Grafik kami sulit dibaca saat diproyeksikan. Selain mengganti warna, bagaimana membedakan dua seri data?'],
  ['Laras Pagi', 'Waktu fokus', 'Saya memindahkan rapat rutin ke siang hari untuk menjaga waktu fokus. Kapan kalian menjadwalkan pekerjaan yang butuh konsentrasi?'],
];

export const posts: CommunityPostItem[] = conversations.map(([name, title, body], i) => {
  const category = categories[i % 2];
  const createdAt = since(i * 3 + 1);
  return {
    id: i + 1, postType: 'discussion', title: 'Contoh · ' + title, body,
    categoryId: category.id, categoryName: category.name,
    author: { id: conversations.findIndex(row => row[0] === name) + 1, fullName: name + ' (Contoh)',
      avatarUrl: null, jobTitle: null, department: null },
    sharedResource: null, sharedModule: null, sharedModuleId: null, sharedResourceId: null,
    likeCount: 0, commentCount: 0, shareCount: 0, likedByMe: false, savedByMe: false,
    relevanceScore: category.id === 1 ? 2 : 1, createdAt, updatedAt: createdAt,
  };
});

const messages = [
  ['Modul baru', 'Menyusun Laporan sudah tersedia. Ubah tiga angka menjadi satu usulan tindakan.'],
  ['Lanjutkan belajar', 'Tiga tahap Membaca Grafik sudah selesai. Berikutnya, urutkan langkah analisis.'],
  ['Modul selesai', 'Kamu menyelesaikan Mengatur Waktu dan memperoleh 100 XP.'],
  ['Diskusi baru', 'Bagikan caramu menutup rapat dengan daftar tindakan yang jelas.'],
  ['Panduan baru', 'Lihat cara membuat grafik dari tabel di Knowledge Hub.'],
  ['Latihan komunikasi', 'Pelajari cara mendengar dari video pilihan di Knowledge Hub.'],
  ['Templat pilihan', 'Gunakan kerangka notulen untuk mencatat keputusan dan tenggat.'],
  ['Bacaan pilihan', 'Pelajari alasan memeriksa kualitas data sebelum menyusun laporan.'],
  ['FAQ baru', 'Temukan cara menjaga judul kolom tetap terlihat saat menggulir tabel.'],
  ['Selamat datang', 'Mulai dari Explore Learning dan pilih modul sesuai tujuan belajarmu.'],
];
export const notifications: HomeNotificationItem[] = messages.map(([title, body], i) => ({
  id: i + 1, title: 'Contoh · ' + title, body, category: 'learning', deliveryMechanism: 'in_app',
  isRead: i !== 0, relatedModuleId: [2, 1][i] ?? null, createdAt: since(i * 4),
}));

const inboxes = new Map<DemoLearner, HomeNotificationItem[]>();

export function learnerNotifications() {
  const existing = inboxes.get(demoLearner);
  if (existing) return existing;
  const inbox = notifications.filter(n => {
    if (n.id === 2) return demoLearner === 'learning';
    if (n.id === 3) return demoLearner !== 'new';
    return true;
  }).map(item => ({ ...item }));
  inboxes.set(demoLearner, inbox);
  return inbox;
}

export function communityResponse(url: URL, method: string, userId: number) {
  const { pathname, searchParams } = url;
  const notifications = learnerNotifications();
  const mark = pathname.match(/^\/api\/employee\/notifications\/(?:read-all|(\d+)\/read)$/);
  if (method === 'POST' && mark) {
    const targets = notifications.filter(n => !mark[1] || n.id === Number(mark[1]));
    if (!targets.length) return Response.json({ error: 'Pesan tidak ditemukan' }, { status: 404 });
    targets.forEach(n => { n.isRead = true; });
    return Response.json({ ok: true });
  }
  if (method !== 'GET') return;
  if (pathname === '/api/employee/notifications') {
    return Response.json({ notifications: { userId, items: notifications, dataSource: 'demo',
      unreadCount: notifications.filter(n => !n.isRead).length, fetchedAt: new Date().toISOString() } });
  }
  if (pathname === '/api/reference/notifications') return Response.json({ events: [] });
  if (pathname === '/api/community/posts') {
    const feed = posts.filter(p => searchParams.get('saved') !== 'true' || p.savedByMe);
    if (searchParams.get('feed') === 'for_you') feed.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return Response.json({ posts: feed });
  }
  const detail = pathname.match(/^\/api\/community\/posts\/(\d+)$/);
  if (detail) {
    const post = posts.find(p => p.id === Number(detail[1]));
    return post ? Response.json({ post: { ...post, comments: [] } })
      : Response.json({ error: 'Diskusi tidak ditemukan' }, { status: 404 });
  }
}
