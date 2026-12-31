# S16 · Status dibaca per peserta demo

- **Premis** — Membaca notifikasi tidak boleh memengaruhi peserta lain atau menambah XP.
- **Riset** — [Demo](../src/demo/community.ts) memasok Notifications dan [Home](../src/demo/index.ts). Panel lonceng mengambil ringkasan Home saat dibuka.
- **Kritik** — Filter membuat daftar baru tetapi setiap pesan masih objek bersama. Tes awal gagal pada peserta Baru dengan 0 pesan belum dibaca, seharusnya 1.
- **Prompt operasional** — Pisahkan pesan per peserta selama sesi, uji baca satu dan semua dua kali, ID tersembunyi dan asing, lalu kembali lewat Home.
- **Eksekusi** — Salin pesan saat kotak masuk profil pertama kali diminta. Data tetap rekaan dan kembali ke awal saat muat ulang. AI Toolbox `961f0a07fa202d45357a98336066b88064fd9e6b` baca-saja, engineering-debug dan web-quality v1.0.0. visual-product-design v1.0.0 ditunda sampai pengerjaan UI.
- **Evaluasi** — [Tes regresi](../src/demo/notifications.test.mjs) lulus. Kedua ID ditolak dengan 404. XP Baru, Sedang belajar dan Semua modul selesai tetap 0, 100 dan 1.250.

## Cara mengulang

Node 24.22.3 dan Bun 1.5.0 sementara di cloud. Jalankan dari akar repo.

1. `bun install --frozen-lockfile --ignore-scripts`, `bun src/demo/check.ts`, `bun run lint` dan `node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` lulus, 15/15 tes.
2. `bun run build` dan `bun run build --mode demo --base=/lead-lms/` lulus. Peringatan bundel di atas 500 kB tetap ada. JS utama demo 202,72 kB gzip.
3. `bun run preview --host 127.0.0.1 --base=/lead-lms/` lalu buka /lead-lms/. Dari Home pilih Notifications melalui menu utama atau Menu profil. Tekan Enter pada Mark read. Unread berubah dari 1 ke 0. Kembali ke Home, buka lonceng dan cek Belum dibaca 0. Esc mengembalikan fokus ke lonceng.
4. Ganti Peserta di Home ke Baru, Semua modul selesai, lalu Sedang belajar. Buka lonceng dan halaman Notifications setiap kali. Keduanya menunjukkan 1, 1, 0. Lulus di Chromium 156 dengan gerakan dikurangi pada 390, 768 dan 1.440 px.

Belum diuji untuk seluruh S16 termasuk empat keadaan, akses server, login, HP fisik, pembaca layar dan akun baru. Belum ada tinjauan PR. [Portabilitas](PORTABILITAS.md) tetap terbuka.
