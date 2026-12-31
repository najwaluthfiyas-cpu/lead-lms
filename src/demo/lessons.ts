import type { CatalogModuleItem, EvaluationQuestionAdmin } from '../shared/types';
import type { RoomDetail, RoomStage } from '../lib/roomTypes';
import { historyFor, learnerStreak } from './progress';

type Question = EvaluationQuestionAdmin & { explanation: string };
type Lesson = {
  objectives: string[];
  topic: string;
  reading: string;
  check: Question;
  pairs: [string, string][];
  order: string[];
  scenario: Question;
  evaluation: Question[];
};

function question(id: string, prompt: string, options: string[], correctIndex: number,
  explanation: string): Question {
  return { id, prompt, options, correctIndex, explanation };
}

// Kunci dan pembahasan hanya untuk penilaian lokal pada mode contoh.
export const lessons: Partial<Record<number, Lesson>> = {
  1: {
    objectives: ['Membedakan tren dan perbandingan', 'Menghitung perubahan tanpa menyimpulkan sebab'],
    topic: 'Grafik',
    reading: 'Tim Contoh menuntaskan 20, 25, 23 dan 30 tiket dalam empat pekan berturut-turut. '
      + 'Untuk melihat arah perubahan, buat grafik garis dengan pekan pada sumbu mendatar dan jumlah tiket pada sumbu tegak. '
      + 'Untuk membandingkan beberapa tim dalam satu pekan, gunakan batang dengan titik awal nol.\n\n'
      + 'Selisih akhir dan awal adalah 30 − 20 = 10 tiket. Dibandingkan 20 tiket awal, kenaikannya 10 ÷ 20 × 100% = 50%. '
      + 'Ada penurunan pada pekan ketiga. Kenaikan keseluruhan tidak membuktikan penyebabnya.',
    check: question('grafik-cek', 'Kapan jumlah tiket turun?', ['Pekan 1 ke 2', 'Pekan 2 ke 3', 'Pekan 3 ke 4'], 1,
      'Dari 25 menjadi 23 berarti turun dua tiket.'),
    pairs: [['Sumbu mendatar', 'Pekan'], ['Sumbu tegak', 'Tiket selesai'], ['Selisih awal dan akhir', '10 tiket']],
    order: ['Pastikan satuan dan periode', 'Urutkan catatan menurut pekan', 'Gambar garis perubahan', 'Tulis kesimpulan beserta batasannya'],
    scenario: question('grafik-kasus', 'Rekan menyebut jadwal baru sebagai penyebab kenaikan. Apa tanggapanmu?',
      ['Setuju karena garis naik', 'Abaikan pekan ketiga', 'Periksa waktu perubahan jadwal dan faktor lain'], 2,
      'Grafik hanya mencatat hasil. Perlu informasi lain untuk menilai dampak jadwal.'),
    evaluation: [
      question('grafik-1', 'Grafik apa yang menunjukkan tren mingguan?', ['Garis', 'Lingkaran', 'Peta'], 0,
        'Garis menghubungkan nilai menurut urutan waktu.'),
      question('grafik-2', 'Berapa kenaikan dari 20 ke 30 tiket dalam persen?', ['10%', '50%', '150%'], 1,
        'Selisih 10 dibagi nilai awal 20 adalah 0,5.'),
      question('grafik-3', 'Apa satuan untuk sumbu tegak dalam contoh?', ['Hari', 'Pekan', 'Tiket selesai'], 2,
        'Tinggi titik menunjukkan banyaknya tiket yang selesai.'),
      question('grafik-4', 'Bagaimana membandingkan empat tim pada pekan yang sama?', ['Batang dari nol', 'Garis per hari', 'Batang dari 19'], 0,
        'Panjang batang dari nol menunjukkan perbandingan antarjumlah secara proporsional.'),
      question('grafik-5', 'Kesimpulan mana sesuai dengan 20, 25, 23 dan 30 tiket?',
        ['Selalu naik', 'Naik secara keseluruhan, sempat turun', 'Jadwal baru pasti berhasil'], 1,
        'Nilai akhir lebih tinggi dari awal, tetapi pekan ketiga lebih rendah dari pekan kedua.'),
    ],
  },
  2: {
    objectives: ['Memisahkan temuan dan dugaan', 'Menyusun permintaan tindakan yang bisa diperiksa'],
    topic: 'Pelaporan',
    reading: 'Koordinator Tim Contoh perlu memutuskan apakah alur peninjauan laporan perlu diubah. '
      + 'Dari 12 laporan pekan ini, sembilan tepat waktu dan tiga terlambat. Penyebabnya belum tercatat.\n\n'
      + 'Mulai dari kebutuhan pembaca. Sampaikan temuan dengan periode dan pembanding, lalu tandai hal yang belum pasti. '
      + 'Akhiri dengan tindakan, penanggung jawab dan tenggat. Misalnya, minta koordinator memeriksa waktu masuk ketiga laporan sebelum Jumat. '
      + 'Jangan menyalahkan orang berdasarkan dugaan.',
    check: question('laporan-cek', 'Manakah temuan yang bisa diverifikasi?',
      ['Peninjau terlalu lambat', 'Semua laporan terlambat', 'Tiga dari 12 laporan terlambat'], 2,
      'Angka tersebut tercantum di catatan pekan ini.'),
    pairs: [['Temuan', 'Sembilan laporan tepat waktu'], ['Dugaan', 'Antrean mungkin panjang'], ['Tenggat', 'Sebelum Jumat']],
    order: ['Tentukan keputusan yang diperlukan', 'Periksa angka sumber', 'Ringkas temuan dan ketidakpastian', 'Usulkan tindakan dengan tenggat'],
    scenario: question('laporan-kasus', 'Koordinator meminta penyebab sebelum data waktu masuk tersedia. Apa yang kamu kirim?',
      ['Sampaikan data yang ada dan rencana pemeriksaan', 'Tuduh peninjau', 'Tulis semua tepat waktu'], 0,
      'Laporan tetap berguna ketika membedakan hal yang diketahui dan yang perlu diperiksa.'),
    evaluation: [
      question('laporan-1', 'Apa yang ditentukan sebelum memilih angka laporan?', ['Jenis huruf', 'Kebutuhan pembaca', 'Warna judul'], 1,
        'Keputusan pembaca menentukan informasi yang relevan.'),
      question('laporan-2', 'Berapa bagian laporan yang terlambat?', ['25%', '9%', '75%'], 0,
        'Tiga dari dua belas sama dengan seperempat.'),
      question('laporan-3', 'Kalimat mana menandai ketidakpastian?', ['Tim pasti lalai', 'Tiga laporan terlambat', 'Penyebab masih diperiksa'], 2,
        'Penyebab belum tersedia di data awal.'),
      question('laporan-4', 'Usulan mana paling mudah ditindaklanjuti?', ['Segera perbaiki', 'Koordinator mengecek tiga waktu masuk sebelum Jumat', 'Semua harus lebih cepat'], 1,
        'Pembaca mengetahui siapa melakukan apa dan kapan.'),
      question('laporan-5', 'Ringkasan mana memberi konteks lengkap?', ['Pekan ini 9 dari 12 laporan tepat waktu', 'Ada sembilan', 'Hasil cukup baik'], 0,
        'Periode, hasil dan jumlah keseluruhan tersedia untuk diperiksa.'),
    ],
  },
};

function publicQuestion({ id, prompt, options }: Question) {
  return { id, prompt, options };
}

// Four short reading stages for the other catalog cards. These are original demo examples.
const outlines: Record<number, [string, string, string, string]> = {
  3: ['Catat tenggat semua tugas hari ini.', 'Tandai pekerjaan yang ditunggu rekan.', 'Sisihkan satu jam untuk prioritas pertama.', 'Bandingkan rencana dengan waktu yang terpakai.'],
  4: ['Temukan selisih jumlah pada dua rekap.', 'Periksa satuan dan periode di setiap sumber.', 'Cari baris dengan nomor transaksi ganda.', 'Catat penyebab selisih dan bukti koreksinya.'],
  5: ['Pilih satu kejadian yang bisa diamati.', 'Jelaskan dampaknya pada tugas tim.', 'Minta rekan menyampaikan sudut pandangnya.', 'Sepakati satu perubahan dan waktu tinjauan.'],
  6: ['Rumuskan keputusan yang dibutuhkan.', 'Alokasikan waktu untuk setiap usulan.', 'Catat hasil diskusi dan alasan pilihan.', 'Kirim daftar tugas, penanggung jawab dan tenggat.'],
  7: ['Gunakan satu baris untuk nama kolom.', 'Pisahkan angka dari satuan pengukuran.', 'Isi satu catatan per baris.', 'Uji pengurutan pada kolom angka.'],
  8: ['Pilih rentang termasuk kepala tabel.', 'Tempatkan kategori pada baris tabel pivot.', 'Jumlahkan nilai per kategori.', 'Cocokkan hasil dengan total tabel asal.'],
  9: ['Tulis inti pesan pada judul slide.', 'Ukur kontras tulisan terhadap latarnya.', 'Tambahkan keterangan tren untuk grafik.', 'Periksa urutan baca setiap elemen.'],
  10: ['Pilih satu angka ringkasan untuk ditelusuri.', 'Hitung ulang dari baris sumber.', 'Uji pengaruh filter tanggal terhadap total.', 'Laporkan selisih beserta jejak perhitungannya.'],
  11: ['Dengarkan satu keluhan sampai selesai.', 'Sebutkan kembali inti kendalanya.', 'Minta konfirmasi atas pemahamanmu.', 'Tanyakan jenis bantuan yang diharapkan.'],
  12: ['Petakan kepentingan kedua tim.', 'Cari hasil yang dibutuhkan bersama.', 'Uji satu perubahan kecil dengan wakil tim.', 'Tetapkan waktu untuk meninjau masukan.'],
};

export function moduleDetail(item: CatalogModuleItem): RoomDetail | undefined {
  const lesson = lessons[item.id];
  const outline = outlines[item.id];
  if (!lesson && !outline) return;
  const parts = lesson ? lessonParts(lesson) : outline.map((body, i) => ({
    title: body.slice(0, -1), body, minutes: Math.floor((item.estimatedMinutes ?? 0) * (i + 1) / 4) - Math.floor((item.estimatedMinutes ?? 0) * i / 4),
    practice: undefined,
  }));
  const { enrollment } = item;
  const completed = enrollment.status === 'completed';
  const { done, startedAt, submissions, quiz } = historyFor(item.id, item.stageCount);
  const missing = parts.findIndex((_, i) => !done.has(i));
  const stages = parts.map(({ title, body, minutes, practice }, i): RoomStage => {
    const last = i === parts.length - 1;
    const locked = missing >= 0 && i > missing &&
      (item.navigationMode === 'sequential' || (item.navigationMode === 'hybrid' && last));
    const stageKey = item.code + '-' + (i + 1);
    const evaluation = last && item.requiresMandatoryEvaluation;
    return {
      id: item.id * 100 + i, stageKey, sortOrder: i, title,
      stageType: evaluation ? 'evaluation' : practice ? 'activity' : 'content',
      video: item.id === 1 && i === 0 ? {
        title: 'Tiket selesai per pekan', url: new URL('./grafik.webm', import.meta.url).href,
      } : undefined,
      contentBody: body, estimatedMinutes: minutes, isRequired: true, practice,
      activityConfig: evaluation && lesson ? { questions: lesson.evaluation.map(publicQuestion) }
        : practice ? { prompt: 'Tulis jawaban dan jelaskan alasanmu.' } : {},
      submission: submissions.get(stageKey), isCompleted: done.has(i), isLocked: locked,
      lockReason: locked ? item.navigationMode === 'hybrid' ? 'Selesaikan semua tahap sebelumnya.'
        : 'Selesaikan “' + parts[missing].title + '” terlebih dahulu.' : null,
    };
  });
  return {
    module: { ...item, learningObjectives: lesson?.objectives ?? [item.summary ?? item.title], topics: [lesson?.topic ?? item.title],
      worksheetPrompt: null, evaluationPassingScore: 80 },
    stages, progress: {
      ...enrollment, enrolled: enrollment.status !== 'not_started', startedAt,
      completedStages: stages.filter(s => s.isCompleted).map(s => s.stageKey),
      worksheetSubmitted: false, evaluationPassed: completed && item.requiresMandatoryEvaluation, mandatoryRequirementsMet: completed, feedbackSubmitted: false,
    },
    worksheet: null, quiz, latestEvaluationAttempt: quiz?.attempt ?? null, feedback: null,
    completion: { completed, completedAt: enrollment.completedAt, awardedXp: completed ? item.baseXp : 0, streakUpdated: false,
      currentStreakWeeks: learnerStreak().currentStreakWeeks, remainingRequirements: completed ? [] : [item.requiresMandatoryEvaluation ? 'Selesaikan semua tahap dan lulus evaluasi.' : 'Selesaikan semua tahap.'] },
  };
}

function lessonParts({ check, pairs, order, scenario, reading }: Lesson) {
  const choices = (q: Question) => [q.prompt, ...q.options].join('\n• ');
  const right = pairs.map(pair => pair[1]).reverse();
  const steps = [order[2], order[0], order[3], order[1]];
  return [
    { title: 'Bacaan awal', body: reading, minutes: 4 },
    { title: 'Cek pemahaman', body: choices(check), minutes: 2,
      practice: { kind: 'knowledge_check' as const, question: publicQuestion(check) } },
    { title: 'Pasangkan istilah', body: pairs.map(pair => pair[0]).join(' · ') + '\nPilihan: ' + right.join(' · '), minutes: 3,
      practice: { kind: 'matching' as const, left: pairs.map(pair => pair[0]), right } },
    { title: 'Urutkan langkah', body: steps.join('\n'), minutes: 3, practice: { kind: 'sequencing' as const, steps } },
    { title: 'Ambil keputusan', body: choices(scenario), minutes: 3,
      practice: { kind: 'scenario' as const, question: publicQuestion(scenario) } },
    { title: 'Evaluasi', body: 'Jawab lima soal. Empat jawaban benar memenuhi batas lulus 80%.', minutes: 5 },
  ];
}
