# Keputusan

## Sudah dikunci
| No | Keputusan | Alasan |
|---|---|---|
| K-01 | Lanjutkan React 19, Vite, TypeScript, Tailwind 4, Radix. Server tetap Express, PostgreSQL, Drizzle, Firebase Auth | Sekitar 20 halaman dan 35 definisi tabel sudah ada. Pindah ke Next.js dan Supabase berarti menulis ulang tanpa menambah fitur |
| K-02 | Front end dulu, memakai data contoh | Pemilik ingin melihat dan menyetujui tampilan sebelum fitur |
| K-03 | Warna `#041562`, `#11468F`, `#DA1212`, `#FFFFFF`. Putih dominan, merah hanya untuk penekanan | Palet yang sudah disetujui pemilik produk (D-015) |
| K-04 | Sidebar bisa diciutkan, kepadatan informasi seimbang | D-016 dan D-017 |
| K-05 | Tidak ada papan peringkat, dan tidak ada XP untuk login, klik, like, atau simpan | Aturan di dokumen kebutuhan. Referensi yang menampilkan leaderboard tidak diikuti pada bagian itu |
| K-06 | Streak dihitung mingguan, bukan harian | Aturan di dokumen kebutuhan |
| K-07 | Kontrak API yang ada tidak diubah selama tahap A | Supaya halaman bisa disambungkan lagi ke server tanpa ditulis ulang (D-019) |
| K-08 | Satu tugas, satu cabang, satu pull request | Dua orang dengan dua AI mudah saling menimpa |
| K-09 | Tidak ada harga, checkout, job board, atau referral | Ini LMS internal karyawan, bukan toko kursus |

## Fitur dari riset yang ditunda
Riset awal menghasilkan 39 ide. Yang masuk tahap A adalah yang ada di `PRODUK.md`, ditambah pencarian cepat dan panel notifikasi. Berikut ini jangan dibuat sebelum aplikasi dasarnya dipakai: ruang belajar virtual, Pomodoro, knowledge graph, flashcard, sandbox kode, papan tulis bersama, kelas live, booking mentor, portofolio publik, skenario video bercabang, SCORM/xAPI/LTI, AI lokal di browser, dan mode offline.

Alasannya: masing-masing adalah proyek tersendiri, dan tidak satu pun diminta di dokumen kebutuhan awal.

## Ringkasan M3

Checkpoint B disetujui PO pada 1 Jan 2027 pukul 00.39 WIB. Keputusan bisnis berikut sudah berlaku. UI memakai en-US, termasuk penanda **Sample** untuk data contoh. Pertahankan bahasa dan judul rujukan asli. Laporan kerja memakai Bahasa Indonesia.

| Acuan | Keputusan | Batas bukti S19 |
|---|---|---|
| P-01 | Supervisor adalah izin tambahan Employee untuk tim yang ditugaskan | Tiga peran demo. Belum ada pemeriksaan tim di server |
| P-02 | Umpan balik akhir modul mengikuti konfigurasi | Editor menampilkan pilihan. Kontrak peserta lama masih opsional |
| P-03 | Learning Enthusiast mulai 1.750 XP | Batas diuji dengan data rekaan |
| P-04 | Email dan kata sandi awal unik yang wajib diganti pada login pertama | Gerbang lama masih Google. Peran demo dipilih tanpa login |

**Satu pesan untuk PO setelah tinjauan Dot dan penggabungan S19.** Lihat [hasil K1 dan bukti layar](UJI-S19.md). Jawab per butir agar batas izin jelas. M3 belum disetujui.

1. **Tampilan.** Apakah tampilan K1 dapat diterima? Saran saya setujui bila tiga alur sudah sesuai. Bila ada koreksi, sebut layar dan tindakan yang perlu diubah.
2. **Implementasi teknis.** Apakah tahap server boleh dimulai sesuai kartu, satu sesi per PR? Saran saya pertahankan stack K-01, gunakan database uji terisolasi, uji login pertama, penolakan akun nonaktif, pemisahan registri dan pemberian akses serta pemeriksaan tim di server. Tinjau dulu penanganan akun Google lama dan admin pertama. Perubahan penyedia, akses produksi atau biaya perlu keputusan terpisah.
3. **Database.** Apakah sudah ada database berisi data yang perlu dipertahankan? Jawab ada, kosong atau belum tahu. Jangan kirim kredensial. Bila ada atau belum tahu, lindungi database tersebut dan gunakan salinan rekaan untuk pengujian.
4. **P-05 dan privasi.** Saran saya AI langsung tetap mati. Tidak ada pengiriman keluar sampai penyedia, jenis data, izin penggunaan, retensi dan biaya disetujui. Apakah batas ini dipertahankan? Bila perlu kajian, tentukan penanggung jawabnya saja.
5. **Kebijakan tersisa.** Siapa yang menetapkan hak materi, dasar penghitungan laporan, jadwal dan kanal distribusi, aturan bonus serta retensi? Saran saya bahas saat kartu terkait tiba. Biarkan operasi yang memerlukan kebijakan tetap terkunci.

Contoh jawaban singkat untuk diisi PO — “Visual … / izin teknis … / akun lama dan admin awal … / database … / P-05 … / penanggung jawab kebijakan …”. Tidak ada persetujuan otomatis. Izin rilis dan penggunaan data asli tetap mengikuti M4–M6.

## Usulan
Tulis di sini: `tanggal | usulan | manfaat | biaya dan risiko | menunggu siapa`

31 Des 2026 | S8 · [M1 nomor 1–7](riset/USULAN-M1.md), dua revisi panduan dan lima perbandingan galeri | Cek kemudahan mencari dan melanjutkan modul serta meneruskan pekerjaan | Rp0, tanpa paket baru. Risiko gerak mengganggu, fokus hilang dan pemeriksaan berulang | [M1 disetujui untuk uji S9 saja](OTOMASI.md#jawaban-titik-manusia).
