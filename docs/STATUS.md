# Status proyek

Berkas ini adalah ingatan bersama untuk semua akun AI. Perbarui di setiap pull request. Simpan singkat: pindahkan catatan lama ke bagian "Riwayat".

## Sekarang
- **Tahap:** A, front end dengan data contoh.
- **Tugas aktif:** Sesi 1 (L0–L5) menunggu pemeriksaan di PR #1, cabang `sesi-1-fondasi` menuju `main`.
- **Sesudahnya:** sisa T2, lalu T3. T3 perlu akses web.
- **Dikerjakan oleh:** Codex di najwaluthfiyas-cpu/lead-lms, cabang `sesi-1-fondasi`

## Papan tugas
| Tugas | Isi | Status | Pengerja | Pull request |
|---|---|---|---|---|
| T0 | Menjalankan proyek dan mencatat kondisi awal | Menunggu diperiksa | Codex | #1 |
| T1 | Mode contoh tanpa login | Menunggu diperiksa | Codex | #1 |
| T2 | Warna, huruf, komponen dasar (sesi 1 hanya token warna) | Dikerjakan | Codex | #1 |
| T3 | Isi contoh dan thumbnail | Belum | | |
| T4 | Kerangka menu | Belum | | |
| T5 | Home | Belum | | |
| T6 | Explore Learning dan detail modul | Belum | | |
| T7 | Ruang belajar | Belum | | |
| T8 | Knowledge Hub | Belum | | |
| T9 | My Learning dan pencapaian | Belum | | |
| T10 | Learning Community dan notifikasi | Belum | | |
| T11 | AI Learning Companion | Belum | | |
| T12 | Halaman admin dan pemeriksaan akhir | Belum | | |

Status yang dipakai: Belum, Dikerjakan, Menunggu diperiksa, Selesai.

## Yang sudah ada sebelum rencana ini
- Kode awal dari Google AI Studio: menu karyawan dan admin, API Express, dan skema database.
- Employee Home sudah pernah didesain ulang sebagai percontohan.
- Pemeriksaan tipe dan build berhasil pada 30 Desember 2026. Aplikasinya sendiri **belum pernah dijalankan** dalam pemeriksaan itu.

## Menjalankan contoh
Di cabang PR, jalankan `bun install --frozen-lockfile --ignore-scripts` sekali, lalu `bun run demo`. Buka alamat Local dari Vite. Tidak perlu .env, server API, atau login. Gunakan pilihan peran di kanan bawah.

- Home, Explore Learning (6 modul), dan Knowledge Hub (7 materi) tersedia. Semua judul rekaan tanpa tautan luar. FAQ belum dibuat. Bookmark hilang saat muat ulang.
- Detail modul, detail materi, data admin, dan alamat lain yang belum ditiru membalas 501. Lihat [peta API](PETA-API.md).
- Berikutnya setelah pemeriksaan pemilik, lanjutkan sisa T2 (huruf dan komponen dasar). T3 belum dimulai.
- Warna lama pada tampilan sudah diganti. Pencarian peka kapital `f97316|brand-orange` kosong. Kode warna kapital masih ada di `src/db/learning-repository.ts` yang di luar lingkup.

## Masalah yang diketahui
Lihat `docs/FAKTA.md`. Masalah server dan database dikerjakan di tahap B, bukan sekarang.

## Catatan serah terima
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`

## Riwayat
(kosong)
