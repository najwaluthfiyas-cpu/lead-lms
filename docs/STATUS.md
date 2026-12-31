# Status proyek

## Sekarang
- **Uji tautan S14** · Chromium 390 px, gerak terbatas, jaringan luar diblokir. Dari Knowledge Hub buka alamat detail menurut ID pada [daftar e-book](SUMBER-CONTOH.md#e-book), periksa Open Resource dan tutup dengan Esc. Alamat 10/10 cocok, target _blank, rel noopener noreferrer, tanpa iframe, embed atau object. Situs tujuan tidak dibuka. S10 tidak memuat materi berformat PDF sehingga alur PDF belum diuji.
- **[S14](sesi/A-tampilan.md#s14) sedang dikerjakan** · `s14-knowledge` dari `ae8797a`. Bagian pertama memisahkan keadaan pencarian. Hapus filter tetap di Saved. Panel detail memakai alamat `#/knowledge-hub/{id}`. Delapan rak masing-masing berisi sepuluh materi. Sepuluh video latihan asli diputar setelah klik. Sumber S10 tetap ditautkan. Berikutnya tinjauan akhir S14.
- **Kisi dan daftar S14** · Daftar ringkas tanpa sampul, deskripsi atau topik. Chromium dari menu Knowledge Hub pada 390/768/1.440 px dengan gerak terbatas. Enter dan Spasi mengganti tampilan, urutan 80 materi tetap sama, tanpa luapan. Cari Grafik (3 hasil), ganti tampilan, simpan hasil pertama, buka Saved, buka detail, tekan Esc. Fokus pulih dan materi yang sama tetap tampil saat kembali ke kisi. Lint, dua build, tes data dan 9/9 tes S12–S13 lulus. JS awal demo 204,60 kB gzip.
- **Panel S14** · Chromium dengan gerak terbatas pada 390/768/1.440 px lewat menu Knowledge Hub. Buka materi ke-16 dengan Enter, tutup dengan Esc, periksa fokus dan posisi. Klik untuk buka lagi, Kembali memulihkan fokus, Maju dan muat ulang membuka materi yang sama. Setelah muat ulang atau menghapus satu-satunya simpanan di panel Saved, tutup panel dan fokus kembali ke pencarian. Uji pencarian di bawah juga lulus lagi. Lint, dua build, tes data dan `node --import tsx --test src/demo/room.test.mjs src/lib/exploreUrl.test.mjs` (9/9) lulus. JS awal demo 204,26 kB gzip. Belum menguji panel bertingkat, pembaca layar dan HP fisik.
- **Uji sebagian S14** · Bun tidak tersedia. Dengan dependensi terkunci dari bun.lock, `npm run lint`, `npm run build`, `npm run build -- --mode demo --base=/lead-lms/` dan `node_modules/.bin/tsx src/demo/check.ts` lulus. Peringatan ukuran bundel tetap ada. Chromium melalui menu Knowledge Hub di `npm run demo`, gerak terbatas, 390/768/1.440 px. Dari 80 materi, tahan respons Grafik sampai pencarian tanpa hasil selesai. Hasil tetap kosong saat Grafik dilepas. Simulasikan gagal membaca hasil data, pastikan kartu lama hilang, tekan Enter pada Coba lagi, simpan satu materi, cari tanpa hasil di Saved dan hapus filter. Hanya satu materi tersimpan terlihat. Belum menguji alur lengkap lintas halaman.
- **[S13](sesi/A-tampilan.md#s13)** · `s13-ruang-belajar` dari `f4fd12c` setelah #13. [PR #14](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/14) sudah digabung. [Cara mencoba, gambar dan hasil](UJI-S13.md).
- **Pemeriksaan S13** · M01 dan M02 dari peserta Baru, 60 → 80 → 100%, total tetap 200 XP. Chromium tiga lebar, lint, data, 9/9 tes dan dua build lulus. JS awal demo +0,91%. Peringatan bundel tetap ada. Progres contoh hilang saat muat ulang. HP fisik, pembaca layar, akun baru dan server produksi belum diuji.
- **[S12](sesi/A-tampilan.md#s12)** · `s12-explore` dari `6e40471` setelah #12. Katalog dengan filter di URL, detail 12 modul dan pemulihan posisi serta fokus. Respons lambat S9 sudah diuji ulang. [Gambar dan bukti uji](UJI-S12.md).
- **Pemeriksaan S12** · Lint, uji Node 6/6, data, kedua build dan Chromium 390/768/1.440 px lulus. JS awal demo +1,21%. Peringatan bundel tetap ada. Belum diuji pada HP fisik, akun baru atau pembaca layar. Periksa Actions pada PR sebelum penggabungan.
- **S11 Home** · `s11-home` dari `d0e7c9c` setelah #11. [Pratinjau tiga keadaan dan bukti](UJI-S11.md). Lint, pemeriksa data dan kedua build lulus. JS awal demo turun 1,50%. Peringatan bundel tetap ada. Chromium 390/768/1.440 px, tanpa luapan setelah pemilih dan menu disesuaikan. XP 0, 100 dan 1.250 cocok dengan Profile.
- **M2 disetujui** sesuai [OTOMASI](OTOMASI.md), S11 digabung lewat #12. HP fisik, tes lima detik dengan pengguna, pembaca layar dan uji akun baru belum dilakukan.
- **S10** di `s10-isi` dari `7a43780` setelah #10. 80/80 materi. 12 modul termasuk M01 dan M02 untuk S13, 8 diskusi, 10 notifikasi dan satu profil. [Daftar sumber](SUMBER-CONTOH.md).
- **[Uji S10](UJI-S10.md)** — Lint, kedua build, pemeriksa data dan Chromium 390/768/1.440 px lulus. Semua 82 sampul dimuat. Sepuluh FAQ memakai ikon. JS awal demo +5,66%. Peringatan bundel tetap ada. HP fisik, akun baru dan pemutaran penuh video belum diuji.
- **[Uji S9](riset/UJI-S9.md)** — Lint dan kedua build lulus, JS awal demo +136 byte gzip. Chromium 390, 768 dan 1.440 px lulus. HP fisik dan uji akun baru belum dilakukan. Di Explore respons lama bisa menimpa pencarian terbaru saat diperlambat, diperbaiki di S12.
- **[Uji S8](riset/STATUS.md#pemeriksaan-s8)** — Nilai, daftar, tautan dan 10 sampel cocok. Video belum ditonton dan kandidat tidak dijalankan.
- **S7 selesai** melalui #8. [Pilihan per kelas](riset/PILIHAN.md#cari-berdasarkan-kebutuhan) dan [bukti R4a–R4b](riset/STATUS.md#s7-r4a-dan-r4b) mencakup 22 repo A–E dan 20 F. D3 tanpa calon di [katalog 215 repo](riset/katalog.csv).
- **Uji S7** — Hitungan 42 skor, 169 berkas sumber dan 10 sampel katalog cocok. Cek lint dan build demo di Actions pada PR. Bun tidak tersedia lokal. Uji akun baru belum dilakukan. Kandidat belum diuji atau dipasang saat S7.
- **Uji S6** — 10 dari 10 sampel API cocok. Bun 1.5.0 lokal lulus lint, build biasa dan build demo, dengan peringatan bundel di atas 500 kB. Lihat pemeriksaan CI pada PR. Tidak ada perubahan aplikasi.
- S4 sudah digabung melalui #5. Penerbitan Pages belum diverifikasi di sesi ini.
- **Uji S4** — Lint, build biasa, build demo `/lead-lms/` dan `actionlint` lulus. Chromium 390/768/1.440 px membuka Home dengan gambar dan “Mode contoh” tanpa login, luapan horizontal atau permintaan API maupun autentikasi. Explore, muat ulang, pencarian keyboard, galeri, pemilih peran dan gambar cadangan lulus. Keterangan lingkungan dan peringatan bundel ada di [kartu S4](tugas/S4-pratinjau.md).
- **Masih terbatas** — Lonceng memakai ringkasan Home. Penulisan diskusi dan sebagian data admin masih 501. Bookmark demo hilang saat dimuat ulang.
- **Uji S3** — `bun run lint` dan `bun run build` lulus, peringatan JavaScript 795,65 kB. `bun run demo --host 127.0.0.1` di Chromium, 19 tujuan tanpa luapan horizontal pada 390/768/1.440 px. Klik dan keyboard, riwayat, tautan lama, pembatasan peran, pencarian dan empat keadaan lonceng lulus. Tidak ada galat konsol atau permintaan jaringan ke API asli saat uji ulang. Uji lokal memakai font cadangan, respons simulasi dan profil sementara di browser. Akun asli dan perangkat fisik belum diuji.

## Papan tugas
| Tugas | Isi | Status | Pengerja | Pull request |
|---|---|---|---|---|
| T0 | Menjalankan proyek dan mencatat kondisi awal | Selesai | Codex | #1 |
| T1 | Mode contoh tanpa login | Selesai | Codex | #1 |
| T2 | Huruf dan komponen | Selesai | Codex | #3 |
| T4 (S3) | Kerangka menu | Selesai | Codex | #4 |
| S4 | Pratinjau GitHub Pages | Selesai | Codex | #5 |
| S5 | [Katalog A dan B](tugas/S5-riset.md) | Selesai | Codex / Dot | #6 |
| S6 | [Katalog C sampai F](tugas/S6-riset.md) | Selesai | Codex / Dot | #7 |
| S7 | [Pilihan repo dan skill](sesi/A-tampilan.md#s7) | Selesai | Codex / Dot | #8 |
| S8 | [Teknik visual, kerangka dan usulan](sesi/A-tampilan.md#s8) | Selesai | Codex / Dot | #9 |
| S9 | [Galeri dan dua panduan](riset/UJI-S9.md) | Selesai | Codex | #10 |
| T3 (S10) | Isi contoh dan thumbnail | Selesai | Codex | #11 |
| T5 (S11) | Home | Selesai | Codex | #12 |
| T6 (S12) | Explore Learning dan detail modul | Selesai | Codex | #13 |
| T7 (S13) | Ruang belajar | Selesai | Codex | #14 |
| T8 (S14) | Knowledge Hub | Dikerjakan | Codex | |
| T9 | My Learning dan pencapaian | Belum | | |
| T10 | Learning Community dan notifikasi | Belum | | |
| T11 | AI Learning Companion | Belum | | |
| T12 | Halaman admin dan pemeriksaan akhir | Belum | | |

Status yang dipakai: Belum, Dikerjakan, Menunggu diperiksa, Selesai.

## Menjalankan contoh
Dari folder yang berisi `package.json`, jalankan `bun install --frozen-lockfile --ignore-scripts` lalu `bun run demo`. Buka alamat Local dari Vite di lingkungan yang sama. Tidak perlu .env, server API atau login. Gunakan pilihan peran di bawah bilah atas.

Home, Explore Learning (12 modul) dan Knowledge Hub (80 materi terverifikasi) sudah terisi. Cocokkan [peta API](PETA-API.md) dengan pemanggil dan `src/demo/` bila berbeda. Lihat [Fakta](FAKTA.md) untuk masalah server dan database tahap B.

## Catatan serah terima
- 30 Des 2026 | Codex | Linux cloud, Bun 1.5.0, Node v24.24.0. Instalasi di atas berhasil (405 paket). Lint dan build lulus, peringatan bundel 784,95 kB. Chromium di 127.0.0.1 membuka Home pada 390, 768 dan 1.440 px tanpa login, permintaan /api atau luapan horizontal. Tidak ada perubahan aplikasi.
- Uji percakapan baru tanpa riwayat, baca saja — lulus untuk prompt “Melanjutkan dari akun ChatGPT lain”. S2, cabang, berkas, delapan unsur, empat keadaan, ukuran dan pemeriksaan disebut tanpa pertanyaan teknis. Akses GitHub akun Salwa sendiri belum diuji.
- Sebelum S4, build demo lokal dengan basis `/lead-lms/` sudah bisa memuat gambar utama Home pada tiga lebar.

## Riwayat
- **Uji S2** — Lint dan build lulus, peringatan JS 784,98 kB. Chromium 390/768/1.440 px lulus untuk empat tab, pemulihan, progres 50 → 100 → 50, fokus, Esc, gerak terbatas dan lebar dialog. Kontras minimum terukur 5,29:1 (#5B667A pada #F1F5F9), termasuk pemeriksaan hover tombol utama. Home, kedua katalog dan pilihan peran diuji di desktop. Versi biasa menampilkan login tanpa galeri. Google Fonts tidak terjangkau sehingga uji memakai font cadangan.
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`
