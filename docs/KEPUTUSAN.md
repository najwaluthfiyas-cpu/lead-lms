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

**Jawaban PO, 1 Jan 2027 pukul 09.35 WIB** · “visual setuju / teknis setuju / akun lama pertahnkan / database belum tahu / AI nonaktif / kebijakan setuju”.

**Penegasan formal PO pukul 09.38 WIB** · S20–S34 mengikuti peta sesi, SMART, kriteria lulus dan pagar merge dalam satu antrean. Autentikasi dan pemberian akses hanya untuk akun uji. Kebutuhan AI tetap termasuk 103 syarat wajib sebelum demo fungsional.

- [K1](UJI-S19.md) diterima. K-01 boleh berjalan per kartu, satu sesi per PR. Checkpoint B dan C diterapkan pada sesi terkait. Pertahankan akun Google lama, tanpa penghapusan atau migrasi tanpa izin. Admin awal hanya rekaan untuk tes.
- Status database asli belum diketahui. Jangan meminta akses, menghubungkan atau mengubahnya. Gunakan PostgreSQL uji terisolasi dan data rekaan. Siapkan cadangan serta uji pemulihan di S34.
- Employee, Learning Academy (registrasi dan impor) dan System Admin (pemberian akses dan peran) tetap terpisah. Tolak akun nonaktif, pertahankan riwayat. Streak mingguan, enam level, Base XP 50/100/150 sekali.
- P-05 tetap mati, tanpa pengiriman ke AI eksternal. Hak materi, pelaporan, distribusi dan retensi diputuskan PO saat kartu terkait. Rp0, tanpa perubahan penyedia, akun produksi atau hosting. M4–M6 tetap berlaku.

## S25 · Keputusan produk 1 Jan 2027, 23.42 WIB

Persetujuan PO ini untuk rancangan dan pengembangan. Pengesahan perusahaan dan aktivasi operasional belum ada.

- Learning Academy menentukan kelayakan, syarat selesai dan jumlah Bonus XP per aktivitas belajar opsional atau worksheet opsional. Awalnya mati. Saat aktif, jumlah harus bilangan bulat positif. Tidak ada angka bawaan, rumus persentase atau batas total yang ditentukan. Aturan kosong, tidak sah, mati, kegiatan wajib dan draf menghasilkan nol bonus. Maksimal sekali per karyawan, modul dan aktivitas. Streak diperiksa terpisah.
- S25 menguji perhitungan dengan aturan rekaan terisolasi. S26 menyiapkan konfigurasi Academy dan publikasi. P-02 tetap berlaku. Kontrak lama masih membatasi feedback wajib dengan nilai false. S26–27 harus membuktikan bahwa Base XP menunggu feedback wajib dan tidak menunggu feedback opsional.
- Tahan notifikasi otomatis untuk ambang streak 1, 2, 4, 8, 12, 24 dan 52 minggu. Simpan riwayat. Enam level XP terpisah dari pencapaian berbasis peristiwa, lencana dan riwayatnya di S30. Penghargaan bersyarat tetap nonaktif.

## S26 · Hak materi, 2 Januari 2027, 05.52 WIB

Learning Academy wajib mencatat sumber dan hak penggunaan setiap materi sebelum terbit. Hak belum jelas berarti tetap draf. Izin unduh mati secara bawaan, hanya boleh aktif bila haknya jelas dan Academy memilihnya. Catat per versi. S28 wajib menegakkan izin pada akses dan unduhan sumber daya. Masih hanya Sample tanpa unggah atau aktivasi sumber asli.

## Usulan
Tulis di sini: `tanggal | usulan | manfaat | biaya dan risiko | menunggu siapa`

31 Des 2026 | S8 · [M1 nomor 1–7](riset/USULAN-M1.md), dua revisi panduan dan lima perbandingan galeri | Cek kemudahan mencari dan melanjutkan modul serta meneruskan pekerjaan | Rp0, tanpa paket baru. Risiko gerak mengganggu, fokus hilang dan pemeriksaan berulang | [M1 disetujui untuk uji S9 saja](OTOMASI.md#jawaban-titik-manusia).

1 Jan 2027 | S23 · Tinjau pembaruan rantai drizzle-kit yang membawa esbuild 0.18.20 setelah ada izin | [Advisori sedang](UJI-S23.md#audit-dan-tindak-lanjut) pada server pengembangan. Rp0 saat ini, tanpa perubahan paket. Periksa kompatibilitas, lisensi, ukuran dan seluruh jalur migrasi sebelum memilih versi | Menunggu PO.

2 Jan 2027 | S29 · Distribusi berkala, frekuensi, penerima, format dan tingkat rincian | Menunggu PO. Tidak ada jadwal, pengiriman atau aktivasi penyedia. Hanya unduhan manual sesuai kartu.
