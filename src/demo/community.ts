import { interests } from './interests';
import { demoLearner, type DemoLearner } from '../lib/demoLearner';
import { COMMUNITY_REPORT_REASONS } from '../shared/types';
import type { AuthUserProfile, CommunityCommentItem, CommunityPostItem, HomeNotificationItem } from '../shared/types';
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
    relevanceScore: 0, createdAt, updatedAt: createdAt,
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
const destinations: HomeNotificationItem['destination'][] = [
  undefined, undefined, undefined, { type: 'post', id: 4 },
  ...[22, 2, 45, 44, 10].map(id => ({ type: 'resource' as const, id })), { type: 'explore' },
];

export const notifications: HomeNotificationItem[] = messages.map(([title, body], i) => ({
  id: i + 1, title: 'Contoh · ' + title, body, category: 'learning', deliveryMechanism: 'in_app',
  isRead: i !== 0, relatedModuleId: [2, 1, 3][i] ?? null, destination: destinations[i],
  createdAt: since([0, 1, 4, 24, 36, 48, 72, 192, 240, 336][i]),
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

interface DiscussionState {
  feed: CommunityPostItem[];
  replies: Map<number, CommunityCommentItem[]>;
  receipts: Map<string, { request: string; result: string }>;
}

const discussions = new Map<DemoLearner, DiscussionState>();
let nextPostId = posts.length + 1;
let nextCommentId = 1;
let nextReportId = 1;

function discussionState(): DiscussionState {
  if (!discussions.has(demoLearner)) {
    discussions.set(demoLearner, {
      feed: posts.map(post => ({ ...post })), replies: new Map(), receipts: new Map(),
    });
  }
  return discussions.get(demoLearner)!;
}

function publish(state: DiscussionState, user: AuthUserProfile, postId: number | null | 'report', init: RequestInit) {
  const fail = (error: string, status = 400) => Response.json({ error }, { status });
  const key = new Headers(init.headers).get('Idempotency-Key');
  if (!key || typeof init.body !== 'string') return fail('Permintaan tidak lengkap.');
  const request = JSON.stringify([postId, init.body]);
  const previous = state.receipts.get(key);
  if (previous && previous.request !== request) return fail('Isi kiriman berubah.', 409);
  const respond = (result: string) => new Response(result, {
    status: 201, headers: { 'Content-Type': 'application/json' },
  });
  if (previous) return respond(previous.result);

  let input: Record<string, unknown>;
  try {
    input = JSON.parse(init.body);
  } catch {
    return fail('Isi kiriman tidak valid.');
  }
  const body = typeof input?.body === 'string' ? input.body.trim() : '';
  const { id, fullName, avatarUrl, department, jobTitle } = user;
  const author = { id, fullName, avatarUrl, department, jobTitle };
  const now = new Date().toISOString();
  const common = { body, author, createdAt: now, updatedAt: now };
  let result: string;
  if (postId === 'report') {
    const { targetType, targetId, reason, details } = input ?? {};
    if ((targetType !== 'post' && targetType !== 'comment') ||
        typeof targetId !== 'number' || !Number.isSafeInteger(targetId) || targetId < 1 ||
        !COMMUNITY_REPORT_REASONS.some(item => item.label === reason) ||
        (details != null && (typeof details !== 'string' || details.trim().length > 1000))) {
      return fail('Periksa tujuan, alasan dan keterangan laporan.');
    }
    const found = targetType === 'post'
      ? state.feed.some(post => post.id === targetId)
      : [...state.replies.values()].some(items => items.some(reply => reply.id === targetId));
    if (!found) return fail('Kiriman tidak ditemukan.', 404);
    result = JSON.stringify({ report: {
      id: nextReportId++, targetType, targetId, reason, details, createdAt: now, status: 'pending',
    } });
  } else if (postId !== null) {
    const post = state.feed.find(item => item.id === postId);
    if (!post) return fail('Diskusi tidak ditemukan.', 404);
    if (!body || body.length > 2000) return fail('Tulis balasan 1–2.000 karakter.');
    const comment = { ...common, id: nextCommentId++, postId };
    const replies = state.replies.get(postId) ?? [];
    replies.push(comment);
    state.replies.set(postId, replies);
    post.commentCount = replies.length;
    result = JSON.stringify({ comment });
  } else {
    if (body.length < 3 || body.length > 5000) return fail('Tulis pesan 3–5.000 karakter.');
    const { postType, categoryId, title } = input;
    if (postType !== 'discussion' && postType !== 'question') {
      return fail('Demo baru mendukung diskusi dan pertanyaan.');
    }
    if (title != null && (typeof title !== 'string' || title.trim().length > 180)) {
      return fail('Gunakan judul maksimal 180 karakter.');
    }
    const category = categories.find(item => item.id === categoryId);
    if (categoryId != null && !category) return fail('Kategori tidak ditemukan.');
    const post: CommunityPostItem = {
      ...common, id: nextPostId++, postType, title: typeof title === 'string' ? title.trim() || null : null,
      categoryId: category?.id ?? null, categoryName: category?.name ?? null,
      sharedResourceId: null, sharedResource: null, sharedModuleId: null, sharedModule: null,
      likeCount: 0, commentCount: 0, shareCount: 0, likedByMe: false, savedByMe: false, relevanceScore: 0,
    };
    state.feed.unshift(post);
    result = JSON.stringify({ post });
  }
  state.receipts.set(key, { request, result });
  return respond(result);
}

export function communityResponse(url: URL, method: string, user: AuthUserProfile, init: RequestInit) {
  const userId = user.id;
  const { pathname, searchParams } = url;
  const employeeOnly = pathname.startsWith('/api/community/') || pathname.startsWith('/api/employee/notifications');
  if (employeeOnly && (!user.isActive || !user.roles.includes('employee'))) {
    return Response.json({ error: 'Akses ditolak.' }, { status: 403 });
  }
  const notifications = learnerNotifications();
  const mark = pathname.match(/^\/api\/employee\/notifications\/(?:read-all|(\d+)\/read)$/);
  if (method === 'POST' && mark) {
    const targets = notifications.filter(n => !mark[1] || n.id === Number(mark[1]));
    if (!targets.length) return Response.json({ error: 'Pesan tidak ditemukan' }, { status: 404 });
    targets.forEach(n => { n.isRead = true; });
    return Response.json({ ok: true });
  }
  if (method === 'POST' && pathname === '/api/community/reports') {
    return publish(discussionState(), user, 'report', init);
  }
  const reply = pathname.match(/^\/api\/community\/posts\/(\d+)\/comments$/);
  if (method === 'POST' && (pathname === '/api/community/posts' || reply)) {
    return publish(discussionState(), user, reply ? Number(reply[1]) : null, init);
  }
  const action = pathname.match(/^\/api\/community\/posts\/(\d+)\/(reaction|save)$/);
  if (action) {
    const reaction = action[2] === 'reaction';
    const enable = method === (reaction ? 'PUT' : 'POST');
    if (!enable && method !== 'DELETE') return Response.json({ error: 'Metode tidak sesuai.' }, { status: 405 });
    const post = discussionState().feed.find(item => item.id === Number(action[1]));
    if (!post) return Response.json({ error: 'Diskusi tidak ditemukan.' }, { status: 404 });
    if (reaction) {
      post.likeCount += Number(enable) - Number(post.likedByMe);
      post.likedByMe = enable;
      return Response.json({ liked: enable, likeCount: post.likeCount });
    }
    post.savedByMe = enable;
    return Response.json({ saved: enable });
  }
  if (method !== 'GET') return;
  if (pathname === '/api/employee/notifications') {
    return Response.json({ notifications: { userId, items: notifications, dataSource: 'demo',
      unreadCount: notifications.filter(n => !n.isRead).length, fetchedAt: new Date().toISOString() } });
  }
  if (pathname === '/api/reference/notifications') return Response.json({ events: [] });
  if (pathname === '/api/community/posts') {
    const feed = discussionState().feed.filter(p => searchParams.get('saved') !== 'true' || p.savedByMe);
    if (searchParams.get('feed') === 'for_you') {
      const preferred = new Set(interests().map(item => item.categoryId));
      const ranked = feed.map(post => ({
        ...post, relevanceScore: Number(post.categoryId !== null && preferred.has(post.categoryId)),
      }));
      // Stable sort keeps the latest posts first within each group.
      return Response.json({ posts: ranked.sort((a, b) => b.relevanceScore - a.relevanceScore) });
    }
    return Response.json({ posts: feed });
  }
  const detail = pathname.match(/^\/api\/community\/posts\/(\d+)$/);
  if (detail) {
    const { feed, replies } = discussionState();
    const post = feed.find(p => p.id === Number(detail[1]));
    return post ? Response.json({ post: { ...post, comments: replies.get(post.id) ?? [] } })
      : Response.json({ error: 'Diskusi tidak ditemukan' }, { status: 404 });
  }
}
