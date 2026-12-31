import type { AiCompanionMode } from '../shared/types';
import { materials } from './catalog';

const examples: [AiCompanionMode, string, string, number][] = [
  ['advisor', 'Saya baru belajar grafik. Mulai dari mana?',
    'Mulai dengan tabel berisi dua minggu data. Buat grafik pertama, lalu bandingkan angkanya dengan tabel asal.', 22],
  ['advisor', 'Apa langkah berikutnya setelah membuat grafik?',
    'Tunjukkan grafik kepada teman. Tanyakan pola apa yang terlihat sebelum kamu menjelaskan kesimpulanmu.', 40],
  ['tutor', 'Kapan sebaiknya saya memakai grafik?',
    'Gunakan grafik untuk melihat pola, misalnya kenaikan dari minggu ke minggu. Untuk mencari satu angka persis, tabel bisa lebih mudah dibaca.', 40],
  ['tutor', 'Bagaimana membaca dua garis biaya?',
    'Bandingkan tinggi kedua garis pada jumlah pemakaian yang sama. Di titik perpotongan, kedua pilihan punya biaya yang sama.', 49],
  ['ask_anything', 'Di mana panduan membuat grafik di LMS?',
    'Di Knowledge Hub, buka panduan di bawah. Mulai dengan memilih rentang angka yang ingin kamu tampilkan.', 22],
  ['ask_anything', 'Apa ada alat untuk mencoba dua tarif?',
    'Ada. Buka alat di Knowledge Hub berikut dan coba ubah tarif awal salah satu pilihan. Amati perubahan titik potongnya.', 49],
  ['practice_partner', 'Beri saya latihan membandingkan biaya.',
    'Pilihan A mulai dari 10 lalu naik 2 per unit. Pilihan B mulai dari 4 lalu naik 3 per unit. Gambar kedua garis dan jelaskan kapan pilihan A lebih hemat.', 49],
  ['practice_partner', 'Bagaimana melatih penjelasan tren?',
    'Bayangkan jumlah pesanan tiga minggu berturut-turut adalah 12, 18 dan 15. Buat grafik lalu ceritakan perubahan itu dalam satu kalimat tanpa menebak penyebabnya.', 22],
];

export function companionExamples() {
  return examples.map(([mode, question, answer, resourceId]) => ({
    mode, question, answer, resourceId,
    title: materials.find(item => item.id === resourceId)?.title,
  })).filter(item => item.title);
}
