# S22 · Registri karyawan dan akses uji

[Draf #23](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/23) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/23/checks) · [API](PETA-API.md#s22--karyawan) · [Keputusan M3](KEPUTUSAN.md#ringkasan-m3).

## Cara mencoba

Jalankan `bun run demo`. Dari Home pilih **Demo role → Learning Academy → Employee Registry → Import CSV → Use sample CSV → Preview rows**. Pilih baris valid dan impor. Cari EX-21, buka Edit record dan View progress. Tanpa memuat ulang, pilih **System Admin → Review user access**. Cari EX-21, pilih Provision account dan konfirmasi Employee. Supervisor access mengatur anggota, Clear all lalu Confirm mencabut izin. Coba Deactivate lalu Reactivate. Muat ulang untuk mengembalikan simulasi awal. Demo statis tidak membuat akun login.

Untuk pengujian server gunakan checkout dengan lockfile tanpa .env, Node 24.22.3, Bun 1.5.0 dan layanan PostgreSQL 16 terisolasi di loopback sesuai [prosedur S20](UJI-S20.md#mengulang-dari-checkout-bersih). Jalankan dari akar proyek. Jangan gunakan basis data lain.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build
bun test tests/server.test.mjs
```

Revisi aplikasi [b30268f](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/b30268fe58ff305473e5b1f55936a69c3d79dce1). Lint, 80 materi, 35/35 regresi Node, 4/4 tes Bun dengan 594 pemeriksaan, dua build dan `git diff --check origin/main` lulus. [Server regression](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53081623811) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53081623808) hijau. Entri gzip biasa 168,05 → 168,12 kB dan demo 154,60 → 154,69 kB. Peringatan Vite tetap untuk entri biasa 534,36 kB. Uji browser lokal memisahkan direktori hasil kedua build.

## Bukti HTTP dan data

Sebelum perbaikan, tes sel rumus memperoleh Valid, tes penyuntingan identitas memperoleh 200 dan GET registri yang belum tersedia memperoleh 404. [Tes akses](../tests/access.mjs) dan [matriks S22](../tests/people.mjs) menjalankan Express dengan dua instans pada PostgreSQL yang sama. Kata sandi uji dibuat acak per akun dan hanya dipakai dalam memori. Tidak ada kolom kata sandi, saklar autentikasi baru, pengiriman atau nilai rahasia di bukti uji.

| Uji | Hasil |
|---|---|
| Employee atau System Admin membuka atau menulis registri | 403 untuk daftar, tambah, ubah, pratinjau dan impor |
| Employee atau Academy mengelola akun | 403 untuk daftar, pemberian akun, perubahan peran, status dan tim |
| Academy menambah atau memperbarui | Email menjadi huruf kecil. Peran tambahan ditolak, duplikat termasuk email akun lama ditolak. Belum ada baris users. ID tetap, email terkunci setelah ditautkan. |
| CSV rekaan | Baris 2 valid, 3 kutip rusak, 4–5 duplikat, 6–9 rumus. Semua punya nomor baris dan alasan. Pilihan campuran, kosong, berulang atau hilang ditolak tanpa menyimpan. |
| Impor dua permintaan bersamaan | Satu 200, satu 400, pengulangan 400. Satu rekaman tambahan. CSV tepat 500 rekaman dan 1.000.000 byte tersimpan bersama. Lebih dari batas atau header dengan role ditolak. |
| System Admin menyiapkan akun | Tanpa adaptor atau saat adaptor menolak, 503 tanpa akun baru. Saat berhasil ID dikembalikan, pengulangan 409. Dua akun mendapat kata sandi awal berbeda. |
| Masuk dengan penyedia uji | Home 403 PASSWORD_CHANGE_REQUIRED. Ganti, kata sandi lama ditolak, sesi lama 403 SIGN_IN_AGAIN. Masuk ulang mendapat Home 200. |
| Nonaktif dan aktif kembali | Sesi terbuka langsung mendapat 403 ACCOUNT_INACTIVE pada permintaan berikut. Seluruh baris progres sama. Setelah akses dipulihkan Home 200. |
| Persaingan admin | Admin tidak bisa memutus akses atau mengganti peran sendiri. Dua admin saling mengganti peran, lalu saling menonaktifkan. Setiap lomba menghasilkan 200 dan 403, satu admin aktif tersisa. CLI menolak pencabutan peran admin aktif terakhir meski masih ada admin nonaktif. |
| Supervisor | Hanya Employee aktif dapat dipilih. Tidak ada peran baru. Parameter anggota lain tidak memperluas hasil. Ringkasan admin ditolak. Setelah izin dicabut, daftar tim 403. |
| PATCH profil | 403 untuk permintaan yang mencoba mengubah nama, ID, email, departemen, jabatan, peran dan target. Snapshot pengguna, peran dan progres identik. Minat tetap terpisah. |

[CSV](../src/lib/registry.ts) memakai format contoh [S18](UJI-S18.md). Satu baris fisik per rekaman UTF-8. Kolom `employee_id,full_name,email` dipetakan ke `employeeCode,fullName,email`. Mendukung BOM, CRLF, koma dalam kutip dan kutip ganda. Awalan rumus termasuk varian lebar penuh dan karakter kontrol ditolak. Batas teknis sampel ialah 120 karakter untuk kode dan nama, 254 untuk alamat. Batas file dihitung dalam byte. Ini kontrak uji sementara. Server memeriksa ulang pilihan terhadap berkas dan database saat menyimpan.

[0009](../drizzle/0009_employee_registry.sql) hanya menambah employee_registry dan supervisor_members. Tidak ada pengisian massal atau perubahan SQL 0000–0008. [Tes migrasi](../tests/server.test.mjs) membandingkan katalog PostgreSQL 16.16 dengan skema Drizzle, termasuk 38 tabel aplikasi, 344 kolom, 110 kunci, 39 CHECK dan 105 indeks. Tabel pencatat terpisah mempunyai 10 entri.

| Awal | Berkas diterapkan | Pengulangan |
|---|---:|---:|
| Kosong | 10 | 0 |
| db:push S20, S21 atau S22 tanpa pencatat | 10 masing-masing | 0 |
| Pencatat S20 | 2 | 0 |
| Pencatat S21 | 1 | 0 |

Baris rekaan dan pencatat lama dipertahankan, termasuk penanda kata sandi S21. Seed dua kali tetap menghasilkan tiga peran dan XP 50/100/150. Skema menyimpang ditolak. [Kunci bersama](../src/db/people-lock.ts) mengurutkan perubahan dengan bootstrap. Pemeriksaan ulang pelaku di dalam transaksi mencegah penulisan oleh admin yang baru kehilangan akses. Kunci tabel ini dapat menunda permintaan saat impor. Beban produksi belum diukur.

## Browser

[Pratinjau CSV setelah digulir](bukti-s22/preview390.png) · [Permintaan berikutnya setelah nonaktif](bukti-s22/inactive390.png).

- Chromium 156, lebar 320, 390, 768, 1.280 dan 1.440 px. Simulasi 200% memakai 720 × 470 CSS px dan skala perangkat 2. Sentuh, gerak terbatas, Tab, Shift+Tab, Enter, Esc dan Kembali. Esc mengembalikan fokus ke Import CSV. Pencarian kosong lalu EX-21 menunjukkan hasil terbaru. Tidak ada luapan dokumen pada titik yang diperiksa atau galat JavaScript tak tertangani. Demo dapat menyiapkan akun, menetapkan tim dan menonaktifkan akses secara lokal.
- Build biasa dilayani melalui Express di loopback. Permintaan masuk dan pencarian akun SDK dicegat sebelum keluar dan dijawab dari memori. Identitas uji dan kedua adaptor disuntikkan ke `createApp`. Tidak ada sambungan ke penyedia asli. Alat browser lokal sementara tidak disertakan di repo. Bukti HTTP dapat diulang di CI.
- Di tiap lebar, masuk melalui formulir Learning Academy → Employee Registry → pratinjau baris benar dan baris rumus → impor pilihan → cari → ubah nama. Masuk sebagai System Admin → User Management → siapkan akses → tetapkan tim. Employee baru masuk, mengganti kata sandi, keluar, masuk lagi, mendapat Home 200 dan melihat Assigned team di Profile. Setelah admin menonaktifkan akun, My Learning langsung menampilkan Account inactive. Di 390 px, tunda GET registri lalu 503 → Try again → daftar kosong → Refresh berhasil.
- Dengan `NODE_ENV=production PORT=31622 bun run start` tanpa adaptor, halaman utama dan health 200. Tanpa token, profil sesi, registri, akun dan tim 401. Metode masuk Sample tetap false. Tidak ada uji akun asli.

## Rujukan dan batas

- [Penguncian PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html), [otorisasi OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [injeksi CSV](https://owasp.org/www-community/attacks/CSV_Injection), [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180), [pengelolaan pengguna](https://firebase.google.com/docs/auth/admin/manage-users) dan [verifikasi token Firebase](https://firebase.google.com/docs/auth/admin/verify-id-tokens). Format uji S18 hanya menerima satu rekaman per baris.
- [PostgreSQL License](https://www.postgresql.org/about/licence/) untuk 16.16. Dari manifest dependensi terkunci, pg 8.23.1, Express 4.22.3, Zod 4.6.7, React 19.3.1 dan Vite 8.4.5 berlisensi MIT. Drizzle ORM 0.45.4, Firebase 13.5.1 dan Firebase Admin 14.7.0 memakai Apache-2.0. Tidak ada dependensi baru.
- [Smart Skill Router](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan registri pin yang sama dibaca saja. secure-release utama, engineering-debug dan web-quality pendamping v1.0.0. Tidak memasang, menjalankan atau menyalin kode Toolbox. [Periksa tampilan](../.agents/skills/periksa-tampilan/SKILL.md) untuk alur UI.
- Belum diuji pada perangkat fisik, pembaca layar, konfigurasi atau akun baru PO. Belum ada pengukuran kontras ulang seluruh tampilan. Basis data asli tidak diketahui dan tidak diakses. [S34 dan M4](PORTABILITAS.md#s22--akun-uji) tetap memerlukan uji checkout bersih, pemulihan, verifikasi penyedia dan penanganan kegagalan parsial. Tidak ada aktivasi, distribusi kata sandi atau kebijakan pemulihan. AI eksternal mati. Seluruh 103 kebutuhan tetap wajib sebelum demo fungsional. Draf menunggu pemeriksaan Dot.
