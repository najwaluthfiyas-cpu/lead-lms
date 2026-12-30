# Status proyek

## Sekarang
- **S10 sebagian** di `s10-isi` dari `7a43780` setelah S9 digabung lewat #10. Berhenti untuk cek kuota oleh Dot. Belum ada PR. Lanjut di cabang yang sama setelah cek kuota.
- **Inventaris** — 4/80 materi terverifikasi, semuanya FAQ. Tujuh kartu lama belum bersumber. Demo memiliki 6 modul dalam 3 kategori, profil Nara (Contoh), 1 notifikasi Home dan belum ada daftar diskusi. [Sumber dan rencana](SUMBER-CONTOH.md).
- **Coba** — Mode contoh → Knowledge Hub → FAQ → buka pertanyaan → Open Resource. Uji Node 24 melalui `demoFetch` lulus untuk 11 ID unik, 8 jenis, filter FAQ, pencarian, panjang jawaban, keempat URL detail dan tambah/hapus bookmark. `git diff --check` lulus. Bun dan node_modules tidak tersedia. Lint, build, tampilan, gambar dan uji akun baru belum diuji.
- **Berikutnya** — Lengkapi 6 FAQ lalu tujuh jenis lain, sampul dan skrip jumlah/ID. Sesuaikan katalog menjadi 12 modul dalam dua kategori, selaraskan profil dan Home, lengkapi diskusi, notifikasi dan dua modul untuk S13 sesuai [kartu S10](sesi/A-tampilan.md#s10). Tetap di S10 sampai seluruh kriteria lulus.
- **[Uji S9](riset/UJI-S9.md)** — Lint dan kedua build lulus, JS awal demo +136 byte gzip. Chromium 390, 768 dan 1.440 px lulus. HP fisik dan uji akun baru belum dilakukan. Di Explore respons lama bisa menimpa pencarian terbaru saat diperlambat, periksa di S12.
- **[Uji S8](riset/STATUS.md#pemeriksaan-s8)** — Nilai, daftar, tautan dan 10 sampel cocok. Video belum ditonton dan kandidat tidak dijalankan.
- **S7 selesai** melalui #8. [Pilihan per kelas](riset/PILIHAN.md#cari-berdasarkan-kebutuhan) dan [bukti R4a–R4b](riset/STATUS.md#s7-r4a-dan-r4b) mencakup 22 repo A–E dan 20 F. D3 tanpa calon di [katalog 215 repo](riset/katalog.csv).
- **Uji S7** — Hitungan 42 skor, 169 berkas sumber dan 10 sampel katalog cocok. Cek lint dan build demo di Actions pada PR. Bun tidak tersedia lokal. Uji akun baru belum dilakukan. Kandidat belum diuji atau dipasang saat S7.
- **Uji S6** — 10 dari 10 sampel API cocok. Bun 1.5.0 lokal lulus lint, build biasa dan build demo, dengan peringatan bundel di atas 500 kB. Lihat pemeriksaan CI pada PR. Tidak ada perubahan aplikasi.
- S4 sudah digabung melalui #5. Penerbitan Pages belum diverifikasi di sesi ini.
- **Uji S4** — Lint, build biasa, build demo `/lead-lms/` dan `actionlint` lulus. Chromium 390/768/1.440 px membuka Home dengan gambar dan “Mode contoh” tanpa login, luapan horizontal atau permintaan API maupun autentikasi. Explore, muat ulang, pencarian keyboard, galeri, pemilih peran dan gambar cadangan lulus. Keterangan lingkungan dan peringatan bundel ada di [kartu S4](tugas/S4-pratinjau.md).
- **Masih terbatas** — Lonceng memakai ringkasan Home. Halaman Notifications lengkap, detail materi selain FAQ, modul, diskusi dan sebagian data admin masih 501. Bookmark demo hilang saat dimuat ulang.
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
| T3 (S10) | Isi contoh dan thumbnail | Dikerjakan | Codex | |
| T5 | Home | Belum | | |
| T6 | Explore Learning dan detail modul | Belum | | |
| T7 | Ruang belajar | Belum | | |
| T8 | Knowledge Hub | Belum | | |
| T9 | My Learning dan pencapaian | Belum | | |
| T10 | Learning Community dan notifikasi | Belum | | |
| T11 | AI Learning Companion | Belum | | |
| T12 | Halaman admin dan pemeriksaan akhir | Belum | | |

Status yang dipakai: Belum, Dikerjakan, Menunggu diperiksa, Selesai.

## Menjalankan contoh
Dari folder yang berisi `package.json`, jalankan `bun install --frozen-lockfile --ignore-scripts` lalu `bun run demo`. Buka alamat Local dari Vite di lingkungan yang sama. Tidak perlu .env, server API atau login. Gunakan pilihan peran di bawah bilah atas.

Home, Explore Learning (6 modul) dan Knowledge Hub (7 kartu awal dan 4 FAQ) sudah terisi. Cocokkan [peta API](PETA-API.md) dengan pemanggil dan `src/demo/` bila berbeda. Lihat [Fakta](FAKTA.md) untuk masalah server dan database tahap B.

## Catatan serah terima
- 30 Des 2026 | Codex | Linux cloud, Bun 1.5.0, Node v24.24.0. Instalasi di atas berhasil (405 paket). Lint dan build lulus, peringatan bundel 784,95 kB. Chromium di 127.0.0.1 membuka Home pada 390, 768 dan 1.440 px tanpa login, permintaan /api atau luapan horizontal. Tidak ada perubahan aplikasi.
- Uji percakapan baru tanpa riwayat, baca saja — lulus untuk prompt “Melanjutkan dari akun ChatGPT lain”. S2, cabang, berkas, delapan unsur, empat keadaan, ukuran dan pemeriksaan disebut tanpa pertanyaan teknis. Akses GitHub akun Salwa sendiri belum diuji.
- Sebelum S4, build demo lokal dengan basis `/lead-lms/` sudah bisa memuat gambar utama Home pada tiga lebar.

## Riwayat
- **Uji S2** — Lint dan build lulus, peringatan JS 784,98 kB. Chromium 390/768/1.440 px lulus untuk empat tab, pemulihan, progres 50 → 100 → 50, fokus, Esc, gerak terbatas dan lebar dialog. Kontras minimum terukur 5,29:1 (#5B667A pada #F1F5F9), termasuk pemeriksaan hover tombol utama. Home, kedua katalog dan pilihan peran diuji di desktop. Versi biasa menampilkan login tanpa galeri. Google Fonts tidak terjangkau sehingga uji memakai font cadangan.
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`
