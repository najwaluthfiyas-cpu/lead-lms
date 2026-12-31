# S15 · My Learning, pencapaian dan Profile

[PR #16](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/16) · Kode `5443334` dibandingkan dengan `498f14d`. [My Learning 390](s15/my-390.png) · [Lencana 390](s15/lencana-390.png) · [Profile 768](s15/profile-768.png) · [My Learning 1.440](s15/my-1440.png).

## Cara mencoba

Jalankan `bun install --frozen-lockfile --ignore-scripts` dan `bun run demo`. Dari Home pilih Karyawan dan ganti Peserta. Masuk lewat My Learning dan Menu profil → Profile. Bandingkan angka di ketiga halaman.

| Peserta awal | XP dan level | Belum mulai / berjalan / selesai | Pekan aktif berturut-turut |
|---|---|---|---|
| Baru | 0 · New Learner | 12 / 0 / 0 | 0 |
| Sedang belajar | 100 · Explorer | 10 / 1 / 1 | 1 |
| Semua modul selesai | 1.250 · Dedicated Learner | 0 / 0 / 12 | 1 |

To Be Learned memakai katalog yang belum dimulai. Tidak ada daftar penugasan di kontrak ini. Lencana tampilan mengikuti satu modul, dua modul dan dua pekan berurutan. Tidak memberi XP tambahan. Di demo `achievements` menjumlahkan XP dari modul selesai sekali per entri katalog dan menentukan level. Di kedua mode [dashboardFor](../src/components/learning/data.ts) membaca total dan level dari Home. Level 1.750 tetap sementara (P-03). Streak demo memakai tahap unik selesai tiap pekan ISO UTC, termasuk pekan sebelumnya bila pekan ini masih kosong. Semua tahap awal rekaan diberi waktu sesi ini.

## Pemeriksaan

1. **Angka dan akses.** Di Chromium 768 px pilih Baru → My Learning → To Be Learned. Selesaikan M01 dan M02 sesuai [urutan S13](UJI-S13.md#cara-mengulang). Tiap modul menghasilkan 60%, 80%, lalu 100%. Kembali ke Completed. Nilai terakhir 100%, total berturut-turut 100 dan 200 XP di ketiga halaman. Tes otomatis mencakup akses tahap terkunci, pengiriman ulang, gagal setelah lulus, status, XP, batas enam level, pekan 53 dan jeda. Masuk contoh, membuka dan menyimpan materi serta mengubah minat tidak menambah XP.
2. **Alur dan pemulihan.** Tunda pembacaan JSON My Learning 800 ms. Kerangka memuat muncul. Pada 390 px ganti userId balasan My Learning, gagalkan pembacaan minat dan balasan simpan secara terpisah. Data yang salah tidak tampil, Coba lagi memulihkan tiap alur. Simulasi kegagalan balasan tidak membuktikan kegagalan penulisan server. Uji pilihan minat kosong dan level terakhir 2.500 tanpa target lanjutan. Peran admin saja lewat respons auth/me sintetis tidak memperoleh kontrol minat. Tidak ada input departemen atau jabatan. Ubah Soft Skills dengan Spasi, simpan, buka ulang dan ganti profil. Pilihan tetap terpisah. Di Knowledge Hub simpan satu materi, cocokkan judul Saved, buka, Esc, hapus dari Saved dan kembali. Daftar kosong. Tes otomatis juga membandingkan katalog, detail dan daftar pribadi lintas peserta.
3. **Tampilan.** Perbaiki luapan kartu 12 px pada 320 px di zoom CSS 200% dan pulihkan fokus tab asal sesudah Esc. Uji ulang Chromium 156 Linux dengan Playwright yang sudah tersedia pada 320, 390, 768, 1.280 dan 1.440 px. Tiga profil, Enter, panah kanan, End, fokus terlihat dan zoom CSS 200% di Saved kosong serta Profile lulus tanpa luapan horizontal atau galat halaman JavaScript. Pada preview demo 390 px, perhitungan warna teks terhadap latar dari gaya terhitung memberi minimum 5,29:1 di My Learning dan 5,40:1 di Profile. Transisi tombol 0 detik saat gerak dibatasi. Layar baru memakai ikon dan teks tanpa gambar. Font luar diblokir.

## Perintah dan batas

Bun 1.5.0 sementara di luar repo, Node 24.22.3. Tidak ada perubahan paket. `bun run lint`, `bun src/demo/check.ts` (80 materi, 12 modul), `node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` (14/14), `bun run build` dan `bun run build --mode demo --base=/lead-lms/` lulus. Bandingkan keluaran gzip Vite sebelum dan sesudah dengan dependensi sama. JS awal biasa 216,21 → 213,67 kB dan demo (index + demo) 223,23 → 221,40 kB. Peringatan bundel >500 kB tetap ada. Gambar diambil lewat `bun run preview --host 127.0.0.1 --base=/lead-lms/` pada jalur tersebut.

- Data hanya contoh, hilang saat muat ulang. Minat demo hanya kategori. Topik server, login nyata, akun baru, izin server, pembaca layar, HP fisik dan performa lapangan belum diuji. Jangan anggap pembatasan layar sebagai otorisasi. Profile hanya menyimpan minat. Formulir lama untuk nama dan kolom kerja dinonaktifkan karena PATCH juga dapat mengubah atau mengosongkan kolom kerja. Tindak lanjut S22 bersama admin. Verifikasi perhitungan server di S25.
- Ikuti [portabilitas](PORTABILITAS.md). Stitch S19, Pages dan Firebase milik PO serta pengulangan instalasi, autentikasi dan basis data belum terbukti. Pemetaan 103 persyaratan S33 dan evaluasi setelah S34 sebelum S35 tetap sesuai rencana. Tanpa perubahan infrastruktur, data asli atau transfer. Untuk membatalkan sebelum merge, tutup PR tanpa menggabungkan.
- Panduan yang dipakai ialah periksa-tampilan S9 serta engineering-debug, visual-product-design dan web-quality (masing-masing v1.0.0, ai-toolbox `961f0a07fa202d45357a98336066b88064fd9e6b`, baca saja).
