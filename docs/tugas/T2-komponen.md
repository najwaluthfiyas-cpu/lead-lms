# S2 · T2 — Coba komponen dasar di mode contoh

- **Status:** menunggu pemeriksaan
- **Ukuran:** sedang
- **Bergantung pada:** T1 dan token T2, sudah masuk lewat PR #1
- **Cabang:** `t2-komponen`

## Hasil
Pilih **Mode contoh → Komponen** untuk mencoba tombol, kartu, lencana, tab, progres dan empat keadaan tampilan. Tutup dengan **Kembali** untuk melihat halaman semula. Tampilan biasa tidak punya pintu ke pajangan ini.

## Baca dulu
- `docs/DESAIN.md` bagian Token, empat keadaan dan Tulisan di layar.
- `docs/GAYA-KODE.md` bagian Aturan.
- `src/index.css` bagian `@theme inline`, `:root` dan `@layer base`.
- `src/App.tsx` bagian `App`, blok `isDemo` di dekat `AppShell`.
- `src/components/ui/feedback.tsx` bagian `LoadingState` dan `EmptyState`.

## Ubah
| Berkas | Perubahan |
|---|---|
| `src/index.css` | Lengkapi skala huruf dan aturan gerak. Pertahankan token warna. |
| `src/components/ui/button.tsx`, `src/components/ui/card.tsx`, `src/components/ui/badge.tsx` | Sesuaikan varian yang ada, garis, ukuran, fokus dan warna. |
| `src/components/ui/tabs.tsx`, `src/components/ui/progress.tsx`, `src/components/ui/feedback.tsx` | Sesuaikan tab, progres dan tiga keadaan selain isi. |
| `src/App.tsx` | Tambah pemicu terpisah di samping pilihan peran, khusus mode contoh. |
| `src/components/views/ComponentGalleryView.tsx` (buat di T2) | Pajangan interaktif, dimuat hanya saat demo. |
| `docs/STATUS.md` dan kartu ini | Catat langkah terakhir, hasil uji dan cara membuka pajangan. |

## Langkah
1. Cek font melalui gaya terhitung. `index.html` sudah meminta Plus Jakarta Sans dan DM Sans. Pakai `font-display` untuk judul dan `font-sans` untuk isi, pertahankan `system-ui` bila jaringan mati. Tampilkan contoh 28/22/18/16/14/12 px. Paragraf bacaan 16 px, tinggi baris 1,6 dan lebar maksimal 72ch.
2. Sesuaikan `buttonVariants` dari `rounded-lg` ke `rounded-md` (10 px) dan `cardVariants` dari `rounded-xl` ke `rounded-lg` (14 px). Kartu biasa cukup bergaris. Pastikan tombol, tombol ikon dan `TabsTrigger` punya sasaran minimal 44 × 44 px, termasuk varian kecil. Sesuaikan juga tinggi `TabsList`. Gunakan token untuk warna termasuk hover dan fokus. Pertahankan nama varian lama, termasuk `orange` yang sudah dipetakan ke biru.
3. Pertahankan `Progress` dengan batas 0–100 dan nilai aksesibel. Tampilkan angka di sampingnya. Gunakan biru untuk progres dan hijau dengan teks “Selesai” untuk selesai. Gerak 150–200 ms, matikan transisi, putaran dan denyut saat pengguna mengurangi gerak.
4. Pakai `LoadingState` dengan kerangka dan label “Memuat materi…”, `EmptyState` dengan “Belum ada materi” dan aksi “Lihat contoh”. Tambah keadaan gagal di berkas yang sama dengan “Materi gagal dimuat” dan tombol “Coba lagi” yang menerima fungsi untuk mengulang.
5. Di `App`, pisahkan tombol “Komponen” dari elemen label pemilih peran. Pakai kondisi `import.meta.env.MODE === 'demo'` dan impor dinamis. Buka pajangan sebagai dialog layar penuh memakai `DialogContent` dan `DialogTitle` dari `src/components/ui/dialog.tsx`. Jangan menambah rute umum. Kembali atau Esc menutup dialog dan mengembalikan fokus.
6. Buat tab “Isi”, “Memuat”, “Kosong”, “Gagal”. Isi menampilkan satu kartu “Contoh Membaca Grafik”, lencana, progres 50%, tombol utama “Lanjutkan” yang mengubahnya menjadi 100% dan tombol “Atur ulang” ke 50%. Kedua aksi pada langkah 4 kembali ke Isi. Sediakan contoh tombol nonaktif. Tidak perlu data jaringan.
7. Periksa ulang Home, Explore Learning, Knowledge Hub dan ganti peran. Ukur kontras pasangan teks dan latar aktual termasuk hover. Catat rasio terendah dan pasangan warnanya. Commit dan push tiap bagian yang lulus bersama bagian Sekarang di status.

## Tiru contoh ini
`src/components/ui/button.tsx` → `Button` menggabungkan varian dengan `cn`. `src/components/ui/feedback.tsx` → `EmptyState` menerima aksi dari pemanggil. `src/App.tsx` → `App` sudah membatasi pemilih peran ke demo.

## Jangan
- Jangan mengulang penggantian palet PR #1, menyapu seluruh halaman lama atau mengubah kontrak komponen. Pemanggil lama harus tetap jalan.
- Jangan membuat menu T4, memasang paket, mengubah login atau menyimpan perubahan pajangan ke data belajar.

## Lulus bila
- [x] Delapan unsur terlihat dan bisa dicoba. Empat tab, kedua aksi pemulihan, progres 50 → 100 → 50 dan Kembali berfungsi.
- [x] Demo dan pemilih peran tetap jalan. Versi biasa tidak menampilkan pemicu atau memuat pajangan.
- [x] Huruf, radius dan sasaran sentuh sesuai langkah di atas. Kontras teks minimal 4,5:1, tak ada oranye sebagai warna utama. Gerak berkurang sesuai pengaturan.
- [x] Tab, panah, Enter dan Esc berfungsi, fokus terlihat, konsol tanpa galat baru. Tiga halaman awal tetap bisa dibuka.
- [x] `bun run lint` dan `bun run build` berhasil.
- [x] Rapi pada lebar 390, 768, dan 1.440 px tanpa teks terpotong atau geser horizontal.
- [x] Catat bukti di PR dan `docs/STATUS.md`, tunjuk S3 (T4) sesuai [antrean](../ANTREAN.md) dan berhenti setelah membuka PR.

## Catatan pengerja
Lulus di Chromium pada tiga lebar. Kontras terendah 5,29:1. Font cadangan diuji karena Google Fonts tidak terjangkau. Tambahan di vite.config.ts memasukkan Radix Tabs yang sudah terpasang ke optimizeDeps agar Vite tidak memuat ulang halaman saat galeri pertama dibuka. Tidak ada paket baru.
