# S24 · Menyimpan jawaban dan melanjutkan belajar

[Draf #25](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/25) · [kartu S24](sesi/C-belajar-admin.md#s24) · [kontrak API](PETA-API.md#s24--jawaban-dan-posisi) · [CI terkini](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/25/checks). Aplikasi [762a792ded195ca8f72b93a68c54ad65c80a1453](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/762a792ded195ca8f72b93a68c54ad65c80a1453) dari `c1c3b87`, [server](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53140991344) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53140991313) lulus. Semua bukti berikut memakai data Sample lokal.

## Premis, riset dan kritik

- Sebelum perbaikan, permintaan untuk menyelesaikan aktivitas tanpa jawaban mendapat 200. Isinya tidak disimpan. Tes tambahan membuktikan evaluasi kosong dan feedback pada tahap terkunci juga mendapat 200. Tes migrasi mengharapkan 12 dan mendapatkan 11. Kontrak demo lama belum memiliki tanda terima baru.
- [S13](UJI-S13.md) memakai StudyRoom dalam memori. Pemutar biasa memakai ModulePlayerView. [Batas S19](UJI-S19.md#batas-bukti-desain-dan-fungsi) masih berlaku. Untuk sasaran ST07, ST12, ST52 dan ST57, gunakan tahapan, laci, latihan, formulir dan status yang sudah tersedia. Tidak ada layar baru atau umpan balik buatan.
- [Penguncian PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html#LOCKING-ROWS), [tipe JSON](https://www.postgresql.org/docs/16/datatype-json.html), [otorisasi OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) dan [kontrol tanpa menyeret W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) menjadi rujukan. [SMART](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan registri dibaca pada pin yang sama. engineering-debug utama, secure-release dan web-quality pendamping, semuanya v1.0.0, baca saja. [Pemeriksaan tampilan S9](../.agents/skills/periksa-tampilan/SKILL.md).
- Kunci unik XP saja belum mencegah dua tab menimpa daftar tahap. Membandingkan isi saja juga keliru saat peserta sengaja menjawab sama. Rumusan uji diperjelas menjadi satu nomor per percobaan, satu posisi per progres, kegagalan sebelum commit, dan hilangnya balasan sesudah commit.

## Eksekusi dan pengulangan

Linux, Node 24.22.3, Bun 1.5.0, PostgreSQL 16.16. Siapkan layanan uji loopback sekali pakai serta variabel S20 sesuai [panduan](UJI-S20.md#mengulang-dari-checkout-bersih). Pastikan SQL_USER dan SQL_PASSWORD uji mengacu ke runner yang sama bila menjalankan seed secara manual. Database asli tidak diketahui dan tidak diakses. Dari akar repo tanpa berkas lingkungan privat jalankan berurutan.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build
TZ=Asia/Jakarta bun test --isolate
git diff --check origin/main
```

Lulus lokal pada kode aplikasi. 80 materi, 35/35 Node, 43/43 Bun terisolasi, 4.718 pemeriksaan Bun. CI menjalankan Node per berkas dan `bun test tests/server.test.mjs` dengan layanan PostgreSQL 16. Pertahankan [isolasi S23](UJI-S23.md#mengapa-bun-perlu-isolasi-per-berkas). JS entri gzip biasa 168,10 → 168,11 kB, demo 154,73 → 154,72 kB. Peringatan entri biasa 534,42 kB tetap.

[Skema](../src/db/response-schema.ts) dan [0011](../drizzle/0011_activity_responses.sql) menambah dua tabel. Kunci tahap tekstual dipertahankan karena editor lama dapat mengganti baris tahap. [Tes](../tests/server.test.mjs) membandingkan dari kosong, db:push saat ini serta db:push dan pencatat S20, S21, S22, S23. Sepuluh jalur cocok dengan 41 tabel aplikasi selain pencatat, 357 kolom, 116 kunci, 42 CHECK dan 109 indeks. Riwayat dan data lama tetap. Ulang migrasi menerapkan nol berkas. Seed referensi dua kali tetap sama. Berkas 0000–0010, dependensi dan workflow tidak diubah.

## Evaluasi HTTP dan database

[Validasi](../tests/activity.mjs) · [dua proses Node](../tests/limits.mjs) · [skenario peserta](../tests/responses.mjs) · [implementasi](../src/db/learning-repository.ts). Fixture dibuat dalam database acak. Kode tes menyuntikkan identitas lokal, tanpa saklar produksi.

| Pemeriksaan | Hasil |
|---|---|
| Jenis dan kunci | Delapan nama aktivitas produk dan tipe lama memakai isian yang dikonfigurasi. Pertanyaan, pasangan dan urutan dinilai server. Indeks ganda pada pasangan, pilihan kurang, indeks di luar batas, kunci rusak, skor klien, jawaban kosong dan jenis salah ditolak. Respons peserta tidak memuat correctIndex. |
| Ukuran | Objek JSON berisi karakter multibyte sebesar 20.000 byte diterima, 20.001 ditolak tanpa percobaan. CHECK kedua ada di PostgreSQL. |
| Syarat dan akses | 403 sebelum pendaftaran. 409 tahap terkunci, termasuk akses langsung ke worksheet, posisi, evaluasi dan feedback. 400 jika worksheet atau evaluasi dilewatkan lewat penyelesaian biasa. Peserta lain tidak mendapat jawaban, draf, atau posisi dengan mengganti ID. |
| Percobaan | Jawaban salah disimpan dengan nilai 0. Dua usaha sah dengan isi sama mendapat nomor berbeda. Dua kiriman benar bernomor sama menambah satu jawaban dengan nilai 100. Nomor melompat atau bentrok ditolak. Mengirim ulang percobaan lama tidak memundurkan posisi. |
| Worksheet | None menyembunyikan tahap dan menolak kiriman. Optional bisa selesai dengan draf, kiriman kemudian tidak menggandakan XP. Required masih mengunci tahap berikut selama draf. Draf kedaluwarsa ditolak. Dua kiriman menghasilkan satu peristiwa, dan draf lama tidak menimpa kiriman. |
| Transaksi | Pendaftaran serentak, dua tahap berbeda pada Guided Flexible, dua penyelesaian terakhir dan satu XP diuji. Pemicu khusus database uji menggagalkan pencatatan XP pertama. Balasan 500 umum, seluruh detail sama dan hanya peristiwa pendaftaran tersisa. Pengulangan di dua proses menghasilkan satu jawaban, satu penyelesaian dan satu transaksi 50 XP sesuai aturan Light yang ada. |
| Regresi S23 | [85 operasi](API-S23.md) termasuk PUT posisi, 615 pemeriksaan dengan HEAD, kepemilikan, status akun, CSP, 429 lintas proses, log tanpa isi jawaban, startup tertutup dan SIGTERM ketika sibuk lulus. |

Pada iterasi lokal satu startup melewati batas 5 detik ketika proses lain berjalan. Pengujian berikutnya mendapat koneksi ditolak saat dist diganti. Pengulangan dengan build stabil dan tanpa Chromium lulus tanpa perubahan batas. Penambahan kasus mencapai 429 sesuai pembatas bersama. Kasus rollback yang independen memakai akun uji kedua, tanpa mengubah pembatas atau tes penolakan.

## Chromium 156

Build biasa memakai Express dan PostgreSQL di loopback. Peramban mencegat SDK email dan pencarian akun, memblokir jaringan luar dan memakai identitas Sample dari adaptor lokal melalui parameter kode createApp. Pengujian manual berbantuan Playwright lingkungan, terpisah dari CI. Tidak ada konfigurasi atau pintu masuk Sample yang ditambahkan ke start.

1. Masuk sebagai Employee rekaan. Buka Home → Start learning → Start Learning pada Sample decisions, modul Sequential Light berisi bacaan, knowledge check, matching, sequencing, refleksi dan worksheet Required. Tandai bacaan selesai. Salah satu kali, lalu jawab benar.
2. Pasangkan dua istilah dengan pilihan, pindahkan satu langkah menggunakan tombol, kirim refleksi dan simpan draf berisi respons serta rencana. Pilih kembali tahap kedua. Keluar lewat Profile menu → Sign out.
3. Buat konteks browser baru dengan ukuran lain, masuk kembali dan pilih Continue learning. Tahap kedua tetap aktif meskipun sudah selesai, jawaban benar tersimpan sebagai percobaan kedua. Refleksi, draf dan rencana masih ada. Progres 83%. Submit Worksheet mengubahnya ke 100% dan menonaktifkan Save Draft.
4. Ulangi pada 320, 390, 768, 1.280, 1.440 px dan simulasi 200% di 720 × 470 CSS px dengan skala 2. Periksa Enter, Esc dan kembalinya fokus laci, gerak terbatas, serta luapan. Pada 390, 1.280 dan simulasi 200%, putuskan balasan sesudah server memproses jawaban benar, draf dan kiriman. Ulangi melalui kontrol yang sama. Isian tetap ada dan tidak ada duplikasi.
5. Keenam alur lulus. Setiap akun tercatat lima jawaban, satu penyelesaian dan satu transaksi XP. Tidak ada luapan horizontal atau galat halaman tak tertangani. Dua tab pada sesi yang sama menahan permintaan sampai keduanya siap lalu mengirim bersamaan. Kedua tab membuka matching dengan satu jawaban tersimpan dan dua tahap selesai. Demo terpisah pada /lead-lms/ lulus Continue learning → Submit answer → Try again → Back di 390, 768 dan 1.440 px tanpa permintaan API server.

[Jawaban salah 390](bukti-s24/wrong390.png) · [Pasangan 768](bukti-s24/match768.png) · [Urutan 320](bukti-s24/steps320.png) · [Draf 390](bukti-s24/draft390.png) · [Sesi baru 1.440](bukti-s24/restored1440.png) · [Terkirim 390](bukti-s24/completed390.png). Contoh berasal dari beberapa akun rekaan. Uji lebar dilakukan sebelum perapian transaksi pendaftaran dan penjagaan feedback. Uji ulang 390 → 1.440 dan dua tab memakai kode aplikasi akhir.

## Batas

Uji mencakup input dan penilaian berdasarkan konfigurasi yang tersedia. Video interaktif, praktik terpandu, studi kasus dan simulasi diuji pada validator isian, tanpa membangun pemutar media atau penyunting baru. Tidak ada rubrik atau umpan balik worksheet baru. Konfigurasi akhir modul, penyunting, alur menyeluruh dan hak materi tetap pada kartu terkait. Kunci soal demo lokal tidak termasuk build biasa. Draf yang belum disimpan tidak dijamin setelah keluar. Tidak ada pemulihan jawaban lama yang sudah dibuang.

Belum diuji pada perangkat fisik, pembaca layar, penyedia asli, data asli atau [lingkungan PO](PORTABILITAS.md#s24--jawaban-dan-posisi). Satu advisori sedang esbuild pengembangan S23 tetap menunggu PO. AI eksternal tetap mati. Seluruh 103 kebutuhan tetap wajib sebelum demo fungsional. Tidak ada perubahan kebijakan XP, bonus, level atau streak, aktivasi, deployment atau persetujuan transfer.
