# S20 · Database dari nol dan tes otomatis

[PR #21](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/21) · [Pemeriksaan untuk revisi terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/21/checks) · [Keputusan M3](KEPUTUSAN.md#ringkasan-m3).

## Mengulang dari checkout bersih

Gunakan salinan Git dengan histori, SHA yang ditinjau di PR, `bun.lock` asli, tanpa `.env`, kredensial atau akses produksi. Lingkungan uji lokal Linux memakai Node 24.22.3, Bun 1.5.0, Docker 29.9.2, PostgreSQL 16.16, Drizzle Kit 0.31.11, pg 8.23.1, Express 4.22.3. Gunakan komputer uji tanpa layanan lain di port 5432. Konfigurasi lama `db:push` memakai port bawaan. Hanya pengujian skema lama yang memerlukan perintah itu.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build

export SQL_HOST=127.0.0.1 SQL_PORT=5432 SQL_DB_NAME=s20_test SQL_ADMIN_USER=s20_runner
export SQL_ADMIN_PASSWORD="$(openssl rand -hex 24)"
export POSTGRES_PASSWORD="$SQL_ADMIN_PASSWORD"
docker run -d --name s20-local -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD \
  -e POSTGRES_USER=s20_runner -e POSTGRES_DB=s20_test postgres:16-alpine
docker exec s20-local pg_isready -U s20_runner -d s20_test
# Tunggu "accepting connections" sebelum menjalankan tes.
bun test tests/server.test.mjs
```

[Tes](../tests/server.test.mjs) membuat dua database baru dengan akhiran acak di layanan tersebut. Hanya role uji yang membutuhkan izin membuat database. Di GitHub, [server-tests](../.github/workflows/server-tests.yml) memakai layanan sementara pada loopback runner. Nilai akses hanya berlaku untuk job itu. [Pemeriksaan demo](../.github/workflows/pages.yml) tetap terpisah. Penerbitan demo tidak dijalankan pada PR.

Untuk mencoba sendiri dengan database uji tambahan, dari shell yang sama dan setelah build biasa, jalankan perintah berikut. [Templat](../.env.example) menggunakan parameter SQL terpisah. Jangan isi AI, email admin awal atau konfigurasi akun asli. Pemakaian satu role lokal untuk semua perintah terbatas pada kontainer uji ini.

```bash
docker exec s20-local createdb -U s20_runner s20_cli
export SQL_DB_NAME=s20_cli SQL_USER=s20_runner SQL_PASSWORD="$SQL_ADMIN_PASSWORD"
bun run db:migrate
bun run db:migrate
bun run db:seed
NODE_ENV=production PORT=31227 bun run start
```

Dari terminal kedua coba `curl -i http://127.0.0.1:31227/api/health`, lalu `/` dan `/api/auth/me` tanpa token. Hentikan server dengan Ctrl+C dan layanan uji dengan `docker stop s20-local`. Tutup shell uji. Gunakan mesin uji terisolasi karena server lama mendengarkan di semua antarmuka.

## Bukti sebelum dan sesudah

- Pada `50840380`, SQL 0001–0006 dalam satu transaksi uji berhenti di 0002 karena `learning_modules` belum ada. Tes Bun awal gagal karena skrip `db:migrate` dan fungsi `createApp` belum tersedia. Impor server saat itu membuka port.
- 0000 membuat 17 tabel sesuai ketergantungan. Tujuh kolom modul menunggu 0002, kolom topics menunggu 0006. 0001–0006 tetap. Hasil `db:push` dari [schema.ts](../src/db/schema.ts) disimpan **sebelum** runner menyentuh skema itu.
- [Katalog](../src/db/catalog.ts) membandingkan daftar terurut, termasuk nama tabel dan kolom, tipe, NULL, nilai bawaan, definisi PK dan FK beserta aksi, CHECK tervalidasi, definisi indeks termasuk keunikan, urutan kolom, kondisi parsial dan nama eksplisit idx_/uq_. Nama otomatis, urutan fisik kolom dan penulisan UNIQUE sebagai constraint atau indeks unik dinormalkan. Tiga pasangan unik bookmark, reaksi dan simpan memakai constraint pada SQL lama dan indeks unik pada Drizzle. Keduanya menegakkan pasangan yang sama. Identitas objek fisik tidak dibandingkan.

| Katalog public | db:push sebelum | 0000–0006 | Kosong → 0007 | db:push → 0007 |
|---|---:|---:|---:|---:|
| Tabel aplikasi | 35 | 35 | 35 | 35 |
| Kolom | 335 | 335 | 335 | 335 |
| PK + FK | 35 + 68 | 35 + 68 | 35 + 68 | 35 + 68 |
| CHECK | 36 | 27 | 36 | 36 |
| Indeks, termasuk PK | 100 | 97 | 100 | 100 |

[0007](../drizzle/0007_learning_constraints.sql) melengkapi sembilan CHECK pada lima tabel dan tiga indeks untuk kompetensi, urutan tahap dan percobaan evaluasi. Hasil akhir memiliki 35 indeks PK, 27 unik lain dan 38 biasa. Selisih definisi setelah normalisasi kosong di kedua jalur. Di luar hitungan aplikasi ada satu tabel `schema_migrations` dengan delapan baris.

| Data uji | Sebelum | Pertama | Kedua | Setelah dua seed |
|---|---:|---:|---:|---:|
| Jalur kosong, seluruh baris contoh | tanpa tabel | 0 | 0 | 0 |
| Jalur lama, pengguna termasuk admin rekaan | 2 | 2 | 2 | 2 |
| Penugasan peran | 1 | 1 | 1 | 1 |
| Modul | 1 | 1 | 1 | 1 |
| Progres 40% | 1 | 1 | 1 | 1 |

Semua kolom baris contoh dibandingkan. Pengulangan migrasi menghasilkan nol penerapan dan pencatat identik termasuk waktu. Seed referensi menghasilkan 3 peran, 9 peristiwa notifikasi, 2 kategori, 7 jenis materi dan 3 aturan Base XP 50/100/150 pada kedua jalur. Admin rekaan hanya fixture tes. Seed tidak menyediakan akun login. Uji seed memeriksa isi utama dan jumlah, bukan kesamaan waktu pembaruan atau nilai sequence.

[Runner](../src/db/migrate.ts) mengunci sesi, memeriksa urutan dan checksum berkas, lalu menjalankan SQL dan mencatat hasil dalam transaksi tiap berkas. Sidik SHA-256 katalog PostgreSQL 16 setelah setiap langkah dibandingkan sebelum pencatatan. Angka acuan diperoleh dengan menjalankan SQL terurut di database uji kosong, menghitung SHA-256 dari `JSON.stringify(await catalog(client))` tiap langkah dan membandingkan hasil akhir dengan db:push. Untuk migrasi baru, ulangi pengukuran dan tinjau selisih sebelum menambah acuan. Jangan mengganti acuan untuk meloloskan skema tak dikenal.

- Jalur lama hanya diterima bila katalog awal cocok penuh dengan 0007. Pengujian mengubah default aktif menjadi false pada database rekaan. Runner menolak dan membatalkan tabel pencatat. Setelah default dikembalikan ke true, migrasi lulus. Bila SQL gagal, transaksi berkas terkait dibatalkan. Hentikan dan teliti penyebab sebelum mengulang. Jangan menandai manual.
- Dua proses `bun run db:migrate` serentak di database kosong tambahan menerapkan 8 dan 0 berkas. `bun run start` memberi 200 untuk health dengan koneksi aktif, 200 untuk halaman utama dan 401 untuk profil tanpa token. Tes HTTP melalui `createApp` juga memeriksa 401 untuk token rusak dan 403 untuk email belum terverifikasi dari pemeriksa rekaan per instans. Tidak ada saklar lingkungan untuk melewati autentikasi.
- Lint, 80 materi, 34/34 tes regresi tanpa lewati, dua build dan 2/2 tes server (40 pemeriksaan) lulus lokal. Peringatan Vite entri biasa 522,80 kB tetap, gzip 165,03 kB. Tidak ada perubahan layar, pemeriksaan visual baru tidak berlaku untuk kartu server.

## Batas bukti

Hanya database uji PostgreSQL 16. Skema tidak dikenal atau perbedaan representasi katalog lintas versi dapat ditolak. Status database asli belum diketahui, jangan diakses. Login Google asli, provisioning, kebijakan akses S21, privasi produksi, akun PO, 103 persyaratan fungsional dan uji pemulihan belum dibuktikan. AI eksternal tidak digunakan. Aturan lama yang membatasi umpan balik dipertahankan sesuai schema.ts sampai kartu terkait.

Pada S34 siapkan cadangan terkontrol, pulihkan ke database uji terpisah lalu cocokkan katalog, pencatat dan isi data sebelum mempertimbangkan perubahan apa pun. Uji dulu dengan data rekaan. S34 sebelum S35 hanya kandidat penilaian. [Serah terima](PORTABILITAS.md) membutuhkan checkout bersih pada lingkungan PO tanpa ketergantungan wajib pada akun pengembang. Rp0, pilot maksimal 30 orang dan data rekaan sampai izin M5. Semua 103 syarat tetap wajib sebelum demo fungsional.

## Rujukan

- PostgreSQL 16 menjelaskan [batas IF NOT EXISTS](https://www.postgresql.org/docs/16/sql-createtable.html), [pembacaan definisi katalog](https://www.postgresql.org/docs/16/functions-info.html) dan [kunci sesi](https://www.postgresql.org/docs/16/explicit-locking.html).
- [Drizzle Kit push](https://orm.drizzle.team/docs/drizzle-kit-push) menjadi pembanding skema. [Bun test](https://bun.com/docs/test), [Express 4](https://expressjs.com/en/4x/api/) dan [layanan PostgreSQL GitHub Actions](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers) menjadi rujukan pengujian.
- Smart Skill Router v1 pada pin `961f0a07fa202d45357a98336066b88064fd9e6b` dipakai baca saja. Panduan utama engineering-debug, pendamping secure-release dan web-quality, masing-masing v1.0.0.
