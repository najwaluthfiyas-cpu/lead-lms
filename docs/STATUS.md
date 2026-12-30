# Status proyek

## Sekarang
- **S2 sedang dikerjakan** — Codex di `t2-komponen`, dari PR #2 yang sudah digabung. Galeri di Mode contoh → Komponen lulus uji tiga lebar. Berikutnya catat hasil dan siapkan PR.
- **Terakhir selesai** — PR [#1](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/1) sudah digabung ke `main` (`9f4f9b5`). T0, T1 dan token warna T2 selesai. Tahap A, hanya tampilan dengan data contoh.
- **Serah terima** — Codex di `serah-terima`. [Panduan](PANDUAN-CODER.md) dan tiga kartu siap. Urutan mengikuti [antrean](ANTREAN.md) di `main` (`10c0b79`).
- **Kartu berikutnya** — Sedang dikerjakan — [S2 · T2 Komponen](tugas/T2-komponen.md) di `t2-komponen`. Sisa T2 mencakup huruf, komponen dan pajangan khusus demo. Sesudahnya [S3 · T4 Navigasi](tugas/T4-navigasi.md) → persetujuan tampilan → [S4 · Pratinjau](tugas/S4-pratinjau.md). T3 baru di S10. Satu kartu per PR.
- **Jika berganti akun** — Cek PR dan status di cabang yang belum digabung. Teruskan dari langkah terakhir yang sudah di-push jika pekerjaan terputus. Jika tinggal diperiksa, tunggu penggabungan. Jangan mengulang sesi 1 atau bekerja paralel sebelum T4 selesai.
- **Masih bermasalah** — Detail modul dan materi, diskusi, kotak notifikasi dan data admin masih membalas 501 di demo. FAQ dan tautan luar belum ada. Bookmark hilang saat muat ulang. Navigasi demo biasa kembali ke Home saat dimuat ulang.
- **Pemeriksaan terakhir** — Uji percakapan baru mengenali T2. Urutan setelahnya diselaraskan dengan perubahan di main.

## Papan tugas
| Tugas | Isi | Status | Pengerja | Pull request |
|---|---|---|---|---|
| T0 | Menjalankan proyek dan mencatat kondisi awal | Selesai | Codex | #1 |
| T1 | Mode contoh tanpa login | Selesai | Codex | #1 |
| T2 | Huruf dan komponen | Dikerjakan | Codex | #1 (token) |
| T4 (S3) | Kerangka menu | Belum | | |
| S4 | Pratinjau GitHub Pages | Belum | | |
| S5–S9 | Riset dan galeri sesuai antrean | Belum | | |
| T3 (S10) | Isi contoh dan thumbnail | Belum | | |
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
- Uji percakapan baru tanpa riwayat, baca saja — lulus untuk prompt “Melanjutkan dari akun ChatGPT lain”. S2, cabang, berkas, delapan unsur, empat keadaan, ukuran dan pemeriksaan disebut tanpa pertanyaan teknis. Akses GitHub akun Salwa sendiri belum diuji.
- Build demo lokal dengan basis `/lead-lms/` berhasil. Gambar utama Home tampil pada tiga lebar. S4 belum dikerjakan dan situs belum diterbitkan oleh sesi ini.

## Riwayat
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`
