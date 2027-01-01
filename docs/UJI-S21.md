# S21 · Akses karyawan terdaftar

[Draf #22](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/22) · [CI revisi terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/22/checks) · [Pagar M3](KEPUTUSAN.md#ringkasan-m3) · [API](PETA-API.md#s21--akses).

## Cara memeriksa

Gunakan checkout bersih tanpa .env. Siapkan layanan PostgreSQL 16 terisolasi dan variabel SQL uji sementara sesuai [langkah S20](UJI-S20.md#mengulang-dari-checkout-bersih). Tes membuat empat database baru bernama acak dan menolak tujuan di luar konfigurasi layanan uji itu. Jangan gunakan database lain atau akun sungguhan.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build
bun test tests/server.test.mjs
```

Lokal Linux, Node 24.22.3, Bun 1.5.0, PostgreSQL 16.16 dan Chromium 156. Lint, 80 materi, 34/34 tes regresi, dua build dan 4/4 tes Bun dengan 412 pemeriksaan lulus. Entri biasa 534,15 kB, gzip 168,05 kB dibanding 165,03 kB pada S20 (+1,83%). Peringatan Vite di atas 500 kB tetap. Entri demo 154,60 kB gzip sebelum pemuatan modul dinamis. Direktori hasil demo lokal dipisahkan dari build biasa saat uji browser.

## Bukti Express dan PostgreSQL

Sebelum perubahan di `8be3f07`, tes pertama untuk email luar gagal. GET `/api/auth/me` menjawab 200 dan jumlah pengguna naik dari 0 menjadi 1. Kode lama juga mengisi peran kosong dan memperbarui profil saat pemeriksaan akses. Sekarang [middleware](../src/middleware/auth.ts) dan [transaksi akses](../src/db/access.ts) memeriksa setiap permintaan terlindungi. Tidak ada peran bawaan untuk pengguna tanpa penugasan.

[Tes HTTP](../tests/access.mjs) berjalan melalui port loopback dan aplikasi Express dengan pemeriksa token serta adaptor penggantian rekaan per instans. Pemeriksa menolak dua jenis token rusak. Kasus kedaluwarsa menyimulasikan penolakan SDK. Tidak ada saklar lingkungan untuk meluluskan autentikasi. Setiap penolakan tunggal dalam matriks menghitung pengguna sebelum dan sesudah serta memeriksa audit. Dua lomba memeriksa hasil per permintaan dan perubahan total bersama.

| Kasus | Hasil | Jumlah users |
|---|---|---|
| Email luar | 403 NOT_INVITED | 0 → 0 |
| Token palsu atau kedaluwarsa | 401 INVALID_TOKEN | 0 → 0 |
| Email belum terverifikasi, UID atau email hilang, konflik pasangan, UID cadangan, tanpa peran, penyedia lain | 403 NOT_INVITED | 6 → 6 |
| Nonaktif, termasuk undangan lama | 403 ACCOUNT_INACTIVE | 6 → 6 |
| Google lama, email cocok tanpa membedakan kapital | 200 profil dan Home, 403 untuk rute admin | 6 → 6 |
| Kata sandi awal, termasuk permintaan langsung baca dan tulis, klaim palsu dari klien | 403 PASSWORD_CHANGE_REQUIRED | 6 → 6 |
| Penyedia tidak terpasang, kata sandi awal salah atau pengganti sama | 403 PASSWORD_CHANGE_FAILED | 6 → 6 |
| Dua UID memperebutkan undangan | 200 dan 403 NOT_INVITED, satu pengikatan, ID lama tetap | 6 → 6 |
| Sesi sebelum perubahan atau pengulangan permintaan | 403 SIGN_IN_AGAIN | 6 → 6 atau 7 → 7 |
| Dua calon admin pada dua aplikasi, admin lama nonaktif | 200 dan 403 NOT_INVITED, tepat satu admin aktif | 6 → 7 |
| Calon lain setelah admin aktif | 403 NOT_INVITED | 7 → 7 |
| Masuk ulang memakai kata sandi baru | 200 untuk profil dan rute sesuai peran | 7 → 7 |
| Akun lama dinonaktifkan ketika sesi terbuka | 403 ACCOUNT_INACTIVE, progres tetap | 7 → 7 |

- Tes membuat kata sandi awal acak yang berbeda per akun. Nilai hanya ada di memori uji. Pengguna tidak dapat mendaftar sendiri. Adaptor menguji kata sandi awal untuk UID terverifikasi. Hanya hasil positif dan kata sandi berbeda yang membuka langkah berikutnya. Memuat ulang, mengirim klaim sendiri atau memperbarui token sesi lama tidak menggantikan masuk ulang.
- Email untuk audit penolakan selalu `***@***`. Tidak ada nama, UID, alamat jaringan, user agent, isi permintaan, token atau kata sandi. Balasan tidak mengungkap alamat. Uji memeriksa isi audit serta membandingkan seluruh kolom pengguna Google lama, peran dan progres.
- Google lama berarti UID sudah terikat, email cocok dan tidak ada penanda akses kata sandi. Jalur ini dipertahankan sesuai M3. Undangan `pending:` dan admin awal melalui jalur kata sandi saja. Google tidak dapat dipakai untuk melewati gerbang itu. Akun lama tidak ditautkan ulang atau diubah menjadi akun kata sandi. Asumsi ini perlu dicocokkan dengan inventaris yang disetujui sebelum aktivasi.
- Undangan membutuhkan peran yang sudah diberikan. Verifikasi email dan penggantian harus berhasil sebelum UID diikat. Baris dikunci selama pengikatan. Hanya kandidat `INITIAL_ADMIN_EMAIL` dengan domain uji yang dapat membuat admin pertama setelah seed. Pemeriksaan admin aktif dan pembuatan berada dalam satu transaksi dengan kunci tabel pengguna dan penugasan. Akun yang sudah ada tidak dinaikkan perannya.

## Migrasi dan riwayat

[0008](../drizzle/0008_password_access.sql) menambah satu tabel dengan ID pengguna dan waktu penggantian, tanpa pengisian massal. NULL menunjukkan kata sandi awal. [Katalog Drizzle sekarang](../src/db/drizzle.config.ts) menggabungkan skema S20 dan [penanda akses](../src/db/password-schema.ts). [Konfigurasi pembanding](../tests/s20.config.ts) tetap membaca 35 tabel lama. SQL 0000–0007 dan sidik katalog lamanya tidak berubah.

| Kondisi awal | Berkas diterapkan | Ulang | Hasil |
|---|---:|---:|---|
| Kosong | 9 | 0 | 36 tabel aplikasi + pencatat |
| db:push S20 tanpa pencatat | 9 | 0 | Pengguna, peran, modul dan progres tetap |
| Pencatat S20 lengkap | 1 | 0 | Delapan entri awal dan semua data uji identik |
| db:push S21 tanpa pencatat | 9 | 0 | Dua pengguna termasuk admin, peran, modul dan progres tetap |

[Pengujian katalog](../tests/server.test.mjs) membandingkan empat hasil lengkap, 337 kolom, 105 kunci, 36 CHECK, 101 indeks, sembilan entri pencatat. Sidik baru diperoleh dari SQL terurut pada database uji kosong lalu dicocokkan dengan db:push. Default yang menyimpang tetap ditolak. Runner memeriksa checksum serta katalog tiap tahap. Pada db:push tanpa pencatat, pengulangan awalan yang sudah ada dicatat atomik sampai versi yang cocok. Migrasi berikutnya masing-masing dalam transaksi sendiri. Tidak ada penghapusan data. Seed dua kali tetap diuji pada jalur kosong dan skema saat ini.

## Tampilan dan batas bukti

- Jalur biasa `NODE_ENV=production PORT=31229 bun run start` setelah migrasi dan seed terisolasi. Halaman awal dan health 200, profil tanpa token 401. `/api/auth/methods` menutup login kata sandi. Pengiriman formulir Sample tidak membuat POST ke luar. Google lama tetap tersedia. Jangan mencoba akun asli.
- Uji lokal Chromium memakai build biasa, Express dan PostgreSQL terisolasi. Peramban mencegat permintaan SDK masuk dan pencarian akun sebelum keluar, menjawab dari penyedia sementara di loopback. Pemeriksa dan pengganti kata sandi dipasang melalui parameter `createApp`. Tidak ada komunikasi dengan proyek Firebase. Alat browser sementara tidak disertakan di repo. Matriks HTTP di atas dapat diulang di CI.
- Lebar 320, 390, 768, 1.280 dan 1.440 px, serta simulasi 200% dengan 720 × 470 CSS px dan skala perangkat 2. Uji Tab, fokus, Enter, gerak terbatas, gambar gagal, pesan penolakan en-US, Sign out, konfirmasi tidak cocok, muat ulang dengan penanda lokal palsu, ganti, tolak kata sandi lama, masuk ulang dan buka Home. Tidak ada luapan horizontal atau galat JavaScript tak tertangani pada alur akhir. Demo ketiga peran membuka ruang kerja masing-masing tanpa API server.
- Temuan yang diperbaiki dan diuji ulang meliputi pesan sukses yang tertinggal sesudah keluar serta My Learning yang menampilkan kesalahan umum saat akses dicabut. Uji tambahan pada 390 px mengubah status akun rekaan setelah Home terbuka. Permintaan berikutnya menampilkan Account inactive dan Sign out kembali ke formulir.
- Belum diuji pada perangkat fisik, pembaca layar, proyek PO, sesi Firebase sungguhan atau data asli. Tidak ada aktivasi penyedia. Server biasa tidak memiliki adaptor penggantian. Implementasi uji tidak menyelesaikan sinkronisasi kegagalan antara penyedia jarak jauh dan transaksi lokal. Sebelum aktivasi perlu persetujuan dan bukti verifikasi ulang identitas, konfirmasi perubahan dari penyedia, penolakan sesi lama serta penanganan kegagalan parsial. Jangan mengandalkan klaim browser. Distribusi, pemulihan, masa berlaku, kebijakan kata sandi, pemberian akun S22 dan transfer tetap di luar S21. AI eksternal mati. 103 syarat tetap wajib.

## Acuan asli

[Verifikasi token Admin SDK](https://firebase.google.com/docs/auth/admin/verify-id-tokens) dan [sesi Firebase](https://firebase.google.com/docs/auth/admin/manage-sessions) membedakan pemeriksaan token dari pencabutan. [auth_time](https://firebase.google.com/docs/reference/admin/node/firebase-admin.auth.decodedidtoken) merujuk ke awal sesi. Sesi dalam detik yang sama dengan perubahan ditolak sampai masuk ulang. [Login email](https://firebase.google.com/docs/auth/web/password-auth), [perubahan kata sandi dan autentikasi ulang](https://firebase.google.com/docs/auth/web/manage-users), [REST Auth](https://firebase.google.com/docs/reference/rest/auth) dan [kunci PostgreSQL](https://www.postgresql.org/docs/16/explicit-locking.html) menjadi rujukan teknis.

[Smart Skill Router](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan registri pada pin yang sama dibaca saja. secure-release utama, engineering-debug dan web-quality pendamping, masing-masing v1.0.0. [Periksa tampilan](../.agents/skills/periksa-tampilan/SKILL.md) untuk layar yang berubah. Tanpa pemasangan atau eksekusi Toolbox.
