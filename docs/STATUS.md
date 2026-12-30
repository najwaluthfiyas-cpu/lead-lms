# Status proyek

## Sekarang
- **Terakhir selesai** — PR [#1](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/1) sudah digabung ke `main` (`9f4f9b5`). T0, T1 dan token warna T2 selesai. Tahap A, hanya tampilan dengan data contoh.
- **Serah terima** — Codex di `serah-terima`. Sudah ditulis — [T2 · Komponen](tugas/T2-komponen.md) · [T3 · Isi contoh](tugas/T3-isi-contoh.md) · [T4 · Navigasi](tugas/T4-navigasi.md) · [Panduan](PANDUAN-CODER.md).
- **Kartu berikutnya** — Setelah serah terima masuk ke `main`, ambil [T2 · Komponen](tugas/T2-komponen.md) di `t2-komponen`. Sisa T2 mencakup huruf, komponen dan pajangan khusus demo. Lanjut berurutan ke T3 (perlu web), lalu T4. Satu kartu per PR.
- **Jika berganti akun** — Cek PR dan status di cabang yang belum digabung. Teruskan dari langkah terakhir yang sudah di-push jika pekerjaan terputus. Jika tinggal diperiksa, tunggu penggabungan. Jangan mengulang sesi 1 atau bekerja paralel sebelum T4 selesai.
- **Masih bermasalah** — Detail modul dan materi, diskusi, kotak notifikasi dan data admin masih membalas 501 di demo. FAQ dan tautan luar belum ada. Bookmark hilang saat muat ulang. Navigasi demo biasa kembali ke Home saat dimuat ulang.
- **Pemeriksaan terakhir** — Panduan dan tiga kartu siap. Berikutnya uji pembacaan dari percakapan baru sebelum PR.
## Papan tugas
| Tugas | Isi | Status | Pengerja | Pull request |
|---|---|---|---|---|
| T0 | Menjalankan proyek dan mencatat kondisi awal | Selesai | Codex | #1 |
| T1 | Mode contoh tanpa login | Selesai | Codex | #1 |
| T2 | Token selesai, huruf dan komponen menunggu giliran | Belum | | #1 (token) |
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

## Menjalankan contoh
Dari folder yang berisi `package.json`, jalankan `bun install --frozen-lockfile --ignore-scripts` lalu `bun run demo`. Buka alamat Local dari Vite di lingkungan yang sama. Tidak perlu .env, server API atau login. Gunakan pilihan peran di kanan bawah.

Home, Explore Learning (6 modul) dan Knowledge Hub (7 materi) sudah terisi. Cocokkan [peta API](PETA-API.md) dengan pemanggil dan `src/demo/` bila berbeda. Lihat [Fakta](FAKTA.md) untuk masalah server dan database tahap B.

## Catatan serah terima
- 30 Des 2026 | Codex | Linux cloud, Bun 1.5.0, Node v24.24.0. Instalasi di atas berhasil (405 paket). Lint dan build lulus, peringatan bundel 784,95 kB. Chromium di 127.0.0.1 membuka Home pada 390, 768 dan 1.440 px tanpa login, permintaan /api atau luapan horizontal. Tidak ada perubahan aplikasi.
- uji akun baru belum dilakukan

## Riwayat
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`
