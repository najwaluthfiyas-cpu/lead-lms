# S23 · Pengamanan server lokal

[Draf #24](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/24) · [84 operasi dan peran](API-S23.md) · [CI revisi terkini](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/24/checks) · [Batas M3](KEPUTUSAN.md#ringkasan-m3).

## Dari checkout bersih

Kode aplikasi [9c63c6f95b05dae56977c41c7ebef417569ef8ff](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/9c63c6f95b05dae56977c41c7ebef417569ef8ff) diuji di worktree baru tanpa .env. Linux, Node 24.22.3, Bun 1.5.0, PostgreSQL 16.16 di kontainer uji, Chromium 156. Siapkan layanan sekali pakai dan ekspor variabel uji sesuai [S20](UJI-S20.md#mengulang-dari-checkout-bersih). Jangan gunakan alamat, akun, kunci atau data sungguhan. Jalankan dari akar salinan yang bersih.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build
bun test tests/server.test.mjs
TZ=Asia/Jakarta bun test --isolate
bun audit
bun why esbuild
```

Urutan build penting. Server menyajikan hasil build biasa di dist. [Tes startup](../tests/start.mjs) menjalankan `bun run start` sendiri pada port lokal dengan konfigurasi rekaan, termasuk kasus gagal. Untuk membuka gerbang secara manual, gunakan database tambahan yang baru dibuat pada layanan uji, migrasi dan seed sesuai S20. Isi hanya variabel di tabel dengan konfigurasi uji sementara, lalu `bun run start`. Buka loopback pada PORT yang dipilih, tanpa menghubungkan penyedia asli. Untuk tampilan bebas login gunakan `bun run demo`.

| Nama | Pemakaian |
|---|---|
| SQL_HOST, SQL_PORT, SQL_DB_NAME, SQL_USER, SQL_PASSWORD | Wajib untuk start. Proses tes memakai database acak di loopback dari runner S20. |
| FIREBASE_PROJECT_ID, FIREBASE_WEB_API_KEY | Wajib untuk start. Konfigurasi web publik per proyek. Hanya dua kolom ini masuk metadata HTML. ID yang sama dipakai pemeriksa server dan domain autentikasi bawaan Firebase. Jangan isi dengan kunci admin. |
| PORT | Opsional. Nomor port yang diisi harus valid, termasuk SQL_PORT. |
| SQL_ADMIN_USER, SQL_ADMIN_PASSWORD | Khusus migrasi dan runner uji. Tidak diperlukan proses start. |
| NODE_ENV, DISABLE_HMR | Start menetapkan produksi. Hanya perintah dev meminta Vite secara eksplisit. |
| FIREBASE_AUTH_EMULATOR_HOST | Ditolak saat start. Tidak ada saklar lingkungan untuk membuka API uji atau meloloskan token. |
| INITIAL_ADMIN_EMAIL, GEMINI_API_KEY, APP_URL | Tidak diperlukan start. Bootstrap hanya lewat opsi kode uji. Gerbang AI eksternal tetap tertutup meski ada konfigurasi lama. |

Berkas contoh lama Firebase tidak lagi diimpor oleh klien atau server. Templat .env lama belum menjadi panduan produksi. Jangan masukkan kredensial ke repo. [Portabilitas](PORTABILITAS.md#s23--konfigurasi-lokal) tetap memerlukan penilaian PO.

## Bukti dan kritik

| Pemeriksaan | Hasil |
|---|---|
| Sebelum, a87c791 | Tanpa konfigurasi SQL proses tetap mendengarkan. System Admin mendapat 200 untuk API uji, modul dan laporan komunitas. Tanpa CSP atau ID permintaan. Penulisan ke-61 masih mencapai penolakan profil biasa. |
| Startup | Variabel kosong, port salah, ID proyek salah atau konfigurasi emulator menghentikan proses dengan kode 1 dan hanya nama pengaturan. Tanpa NODE_ENV dari pemanggil, build biasa terbuka, health 200, metode Sample tertutup, profil 401. Tidak ada Vite, URL halaman uji dan API uji 404. Tidak ditemukan komponen halaman uji tersendiri di S22. Penanganan semua URL sebagai halaman utama sebelumnya menyamarkan alamat tak dikenal. |
| SIGTERM | Satu badan PATCH masih terbuka saat sinyal dikirim ke `bun run start`. Proses berhenti menerima koneksi, menyelesaikan respons 401, menutup pool, keluar 0 dan tidak lagi menerima permintaan di port itu. Batas darurat 30 detik. |
| Akses | [Matriks](../tests/policy.mjs) menemukan 25 perbedaan sebelum perbaikan, termasuk HEAD. Kini 84 operasi + 38 HEAD, masing-masing tanpa token, Employee tanpa tim, Employee dengan tim, Academy dan System Admin. Seluruh 610 status cocok. Lima operasi uji lama ditolak untuk kelima kondisi. GET dengan data dan penolakan sebelum validasi diuji terpisah dari keberhasilan alur bisnis. |
| Pemisahan | Academy menangani registri, materi, moderasi dan ringkasan belajar. System Admin mengelola akun, peran, status, penugasan dan sistem. Hapus paparan progres dari daftar akun dan tombolnya di area sistem. View progress tetap ada di registri Academy. Untuk dua peran staf lama, prioritas System Admin berlaku. Akses Employee lama yang diberikan eksplisit tetap ada. |
| [Pemilik A/B](../tests/ownership.mjs) | Employee lain dan Supervisor yang ditugaskan tidak dapat membaca, menulis atau menghapus percakapan B, menandai pesan B, mengambil minat atau mengubah akun B. Mengganti userId saat mendaftar hanya membuat progres sendiri 0%, baris B tetap 40%. Minat, simpan, bookmark, reaksi dan notifikasi B dibandingkan sebelum dan sesudah. Supervisor hanya mendapat nama, kode dan ID anggota yang ditugaskan. |
| Community | Post aktif memang dibagikan. Tidak ada rute Employee untuk mengubah atau menghapus post orang lain. Sebelumnya pembatalan reaksi mengungkap jumlah pada post tersembunyi dan laporan komentar di bawahnya diterima. Sekarang 404, termasuk pembatalan simpan. Moderasi Academy berhasil dan detail langsung tertutup. |
| [Dua proses Node](../tests/limits.mjs) | Sebelum pembatasan, 62 dari 62 mencapai handler. Sekarang masing-masing kelompok 62 permintaan bersamaan mendapat 60 respons dasar dan dua 429 dengan Retry-After dalam detik. Pengulangan pada kedua proses tetap 429. Identitas lain dan baca biasa tetap berjalan. Setelah jendela kedaluwarsa, akses diproses kembali. |
| Galat dan log | ID acak dari server unik dan dikembalikan di X-Request-ID. Log HTTP hanya ID dan status. Tidak ada echo header, token, email, alamat, isi jawaban atau diagnostik SQL. JSON rusak dan parameter rusak 400, badan terlalu besar 413, lintas situs dengan Sec-Fetch-Site 403, tanpa izin CORS. Audit internal menyimpan ID relasional dan keadaan terbatas, tanpa teks bebas. Respons audit menyembunyikan nama, email dan snapshot lama. Uji CLI daftar tiga akun tanpa email. |

Batas teknis lokal adalah 60 per 60 detik dari permintaan pertama. [Penghitung](../src/middleware/limits.ts) memakai satu UPSERT atomik per kunci, waktu PostgreSQL dan kunci hash terpisah untuk UID terverifikasi atau IP soket. Kunci dipakai ulang saat kedaluwarsa. Tidak ada penghapusan atau kebijakan retensi baru. Semua operasi tulis termasuk penggantian kata sandi dan pembacaan Knowledge Hub yang mencatat akses masuk hitungan UID. Pemeriksaan metode, sesi dan kata sandi di /api/auth memakai batas IP sebelum parsing. Token Bearer tidak valid di rute lain juga dikenai batas. Header penerusan tidak dipercaya. Pembatas ini hanya berlaku di LMS. Topologi proksi, IP bersama, skala penghitung dan perlindungan pada penyedia perlu ditinjau sebelum aktivasi.

## Migrasi dan regresi

[0010](../drizzle/0010_request_windows.sql) hanya menambah request_windows. SQL 0000–0009 dan lockfile tidak berubah. Sidik katalog diperoleh dari SQL pada PostgreSQL 16 dan dicocokkan dengan db:push. Selisih hanya satu tabel, tiga kolom, satu PK dan indeksnya. Hasil akhir 39 tabel aplikasi, 347 kolom, 111 kunci, 39 CHECK, 106 indeks dan pencatat terpisah.

| Awal | Diterapkan | Ulang |
|---|---:|---:|
| Kosong | 11 | 0 |
| db:push S20, S21, S22 atau S23 tanpa pencatat | 11 masing-masing | 0 |
| Pencatat S20 | 3 | 0 |
| Pencatat S21 | 2 | 0 |
| Pencatat S22 | 1 | 0 |

Riwayat lama dan baris Sample tetap, termasuk registri S22, penanda ganti kata sandi dan progres. Skema menyimpang ditolak. Dua seed menghasilkan tiga peran dan XP 50/100/150. Bila perlu mundur, hentikan proses lokal, gunakan kembali checkout dan kontainer uji baru pada SHA acuan sebelumnya. Jangan menurunkan skema atau menghapus catatan lama. Pemulihan cadangan belum diuji.

- Lint, 80 materi, 35/35 regresi Node, dua build, 7/7 tes server dengan 4.257 pemeriksaan dan 42/42 tes Bun terisolasi lulus. JS awal gzip biasa 168,12 → 168,10 kB, demo 154,69 → 154,73 kB. Peringatan ukuran biasa tetap 534,43 kB. [Server regression](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53109962727) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53109962660) pada revisi aplikasi.
- Percobaan tambahan `bun test` tanpa isolasi memberi 37/42. Lima tes demo berbagi peran atau progres dari berkas sebelumnya. [Isolasi berkas Bun](https://bun.com/docs/test) menjalankan kesepuluh berkas dengan keadaan baru. Tidak ada asersi yang dilewati. CI tetap menjalankan Node per berkas dan Bun untuk server. Jalankan rangkaian server lengkap karena tes berikutnya memakai hasil migrasi di awal.

## Browser, CSP dan batas uji

[Video Sample 390 px](bukti-s23/video390.png) · [Panduan pemeriksaan](../.agents/skills/periksa-tampilan/SKILL.md). Chromium lokal menjalankan lima alur di 320, 390, 768, 1.280, 1.440 px dan simulasi 200% pada 720 × 470 CSS px dengan skala perangkat dua. Gerak terbatas, sentuh di lebar kecil. Hasil 30/30 tanpa luapan dokumen, pelanggaran CSP atau galat JavaScript tak tertangani.

1. Build biasa lewat `bun run start`. Isi formulir Sample dengan Tab dan Enter. Pesan penggunaan akun uji muncul dan tidak ada permintaan ke penyedia.
2. Build biasa di Express uji dengan pemeriksa per instans dan sesi Sample. Masuk Employee dari formulir → Home 200 → alamat System Settings kembali ke Home → Knowledge Hub → Play practice video dengan Enter → waktu video bertambah → Esc.
3. System Admin mencoba Module Management, kembali ke dashboard dan membuka User Management dengan respons daftar akun 200.
4. Learning Academy mencoba User Management, kembali ke dashboard dan membuka Employee Registry dengan respons daftar 200.
5. Build demo di /lead-lms/ dengan header yang sama → #/knowledge-hub/2 → Play practice video → waktu bertambah → Esc.

Uji browser memakai alat lingkungan sementara di luar repo. Disiapkan akun rekaan aktif tiap peran dengan penanda penggantian lebih lama dari waktu masuk. Permintaan SDK masuk dan lookup dijawab dari memori browser, font memakai cadangan, jaringan lain di luar loopback dicegat. Detail materi Sample biasa diberi referensi latihan ke WebM lokal milik repo di respons uji. Video demo memakai berkas aslinya. Tidak ada jalur masuk tiruan di server produksi. Kebijakan mengizinkan media lokal, frame YouTube tanpa cookie dan domain Firebase sesuai proyek. Style inline masih diperlukan oleh komponen. Skrip inline dan eval tidak diizinkan. Login Google asli, pemutaran eksternal, HP fisik, pembaca layar, kontras seluruh halaman dan konfigurasi PO belum diuji.

## Audit dan tindak lanjut

- [Advisori GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99) terbuka. Bun audit melaporkan satu sedang, nol tinggi atau kritis. Bun why menelusuri esbuild 0.18.20 lewat drizzle-kit → @esbuild-kit/esm-loader → @esbuild-kit/core-utils. Dampaknya menyangkut server pengembangan esbuild. Start hanya melayani build biasa lewat Express. Jangan menjalankan layanan esbuild tersebut. Tidak menjalankan audit fix atau mengubah paket. [Keputusan PO diperlukan](KEPUTUSAN.md#usulan) sebelum perubahan dependensi.
- Pencarian pola pada berkas teks terlacak memakai nama berkas saja. Pola mencakup kunci privat, token GitHub, AWS, Google, sk-, Bearer, JWT, URL PostgreSQL berkredensial dan penetapan kata sandi atau kunci literal. Tiga kandidat ditinjau, yaitu perintah uji S20, placeholder Firebase lama dan atribut formulir. Tidak ada rahasia terkonfirmasi. Ini tidak mencakup semua pola, seluruh histori atau layanan luar.
- Perbaikan dan uji ulang mencakup pemisahan akses, moderasi post tersembunyi dan pengurangan data audit. Tidak ada temuan berat atau kritis yang diketahui masih terbuka dalam lingkup uji. Dot perlu memeriksa ulang sebelum merge. Tidak ada aktivasi, deployment, perubahan biaya, data asli atau keputusan kebijakan. AI eksternal tetap mati, seluruh 103 kebutuhan tetap wajib. Pengujian akses tidak menyelesaikan alur sesi berikutnya.

## Rujukan

[PostgreSQL 16 ON CONFLICT](https://www.postgresql.org/docs/16/sql-insert.html) · [Express dan proksi](https://expressjs.com/en/guide/behind-proxies/) · [SIGTERM](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/) · [OWASP logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) · [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) · [Google Sign-In](https://firebase.google.com/docs/auth/web/google-signin) · [Firebase Emulator](https://firebase.google.com/docs/emulator-suite/connect_auth).

[Smart Skill Router](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan registri pada pin yang sama dibaca saja. secure-release utama, engineering-debug dan web-quality pendamping, masing-masing v1.0.0. Tidak ada instalasi, eksekusi atau salinan kode Toolbox.
