# S28 · Materi dan diskusi Sample

[Draf #29](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29) · [Kartu](sesi/C-belajar-admin.md#s28) · [Alur 2](PRODUK.md) · [Kontrak](PETA-API.md#s28) · [CI](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29/checks)

## Tindak lanjut tinjauan Dot putaran 1

For You sebelumnya mengurutkan hanya 20 tulisan yang sudah dipilih berdasarkan waktu. PostgreSQL kini mengurutkan seluruh hasil aktif yang cocok dengan pencarian sebelum mengambil halaman. Profil memakai materi yang dapat dilihat dan modul terbit. [Regresi HTTP](../tests/content.mjs) memeriksa skor 5 pada tulisan sehari lebih lama daripada 21 tulisan baru dengan waktu sama, dua halaman tanpa irisan, tulisan tersembunyi, materi arsip tanpa pratinjau atau skor dan urutan Latest. [CI revisi](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29/checks).

## Verifikasi akhir

[Kode yang diuji](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/ddef0466ce3a04723cc8d40da82817ef43891684) · [CI server lulus](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53277056949/job/164990875021) · [CI demo lulus](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53277056948/job/164990875753). Draf menunggu tinjauan independen Dot. Hasil di bawah menggantikan daftar pemeriksaan tertunda saat penghentian pertama.

| Pemeriksaan lokal | Hasil |
|---|---|
| `TZ=Asia/Jakarta bun test --isolate` | 48/48, 6.248 pemeriksaan dalam 113,00 s. Dua proses 19.270,01 ms dari batas 30.000 ms. Startup produksi tetap dibatasi 5 s. |
| Waktu dua proses (ms) | Siap 6.361, batas 2.269, audit 993, jawaban 3.839 bersama skor 2.174, bonus 2.930 bersama penyuntingan 4.419, alur 1.238, penutupan 80. Tick CPU terukur per worker sebelum penutupan 963 dan 1.026. |
| Migrasi dan HTTP | 12 jalur, sidik jari dan riwayat, seed ulang, 90 operasi dan 640 pemeriksaan termasuk HEAD, peran karyawan, supervisor, Academy dan admin sistem, rollback, SIGTERM dan redaksi lulus. |
| [Konten](../tests/content.mjs) dan [modul](../tests/authoring.mjs) | 1.000 baris, 50 halaman, halaman kosong, urutan seri, filter dan pencarian literal, draf, hak, URL, izin mati dan aktif, edisi kedaluwarsa, materi lama, akses langsung dan pendaftaran. Dua permintaan sembunyikan serta dua penyelesaian bersamaan masing-masing menghasilkan 200 dan 400. Laporan ganda 201 dan 409. Target, penulis dan pelaku diaudit. Baris tulisan ditarik tetap ada. Tidak ada transaksi XP dari alur konten mandiri. |
| `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` | 39 lulus, 0 gagal, 0 dilewati. |
| `bun run lint`, `bun src/demo/check.ts`, `bun run build`, `bun run build --mode demo --base=/lead-lms/ --outDir=/tmp/s28/demo` | Lulus, 80 materi. JS masuk gzip biasa 169,01 kB dan demo 155,48 kB. Peringatan ukuran chunk tetap ada. |
| `node tests/production.mjs` dan `NODE_ENV=production bun --no-env-file run dev:local` | 235 modul dan 30 aset diperiksa. Perintah lokal menolak mode produksi dengan kode 1 sebelum login. |

**Chromium dengan database Sample.** Restart dev:local menerapkan 0 migrasi. Setelah masuk lagi, Saved membuka Sample team workbook, Academy melihat catatan Action Taken. Pencarian offline pulih lewat Try again. Respons pencarian lama ditahan lalu dilepas sesudah pencarian baru selesai. Pada katalog 23 materi, pencarian desk menghasilkan dua halaman. Next mati di halaman terakhir. Kembali ke halaman pertama, tahan respons Next lalu cari workbook. Hasil workbook dan Page 1 tetap terlihat setelah respons lama dilepas. Karyawan kedua membuka Sample desk trial 16 tanpa Save. Judul muncul di Recently viewed in Knowledge Hub dan tidak ada di Saved.

**Matriks browser.** Pada setiap lebar di bawah, Academy membuat E-book dan mengisi delapan pemeriksaan. Karyawan mencari, menekan Enter untuk membuka, membaca, menyimpan, menekan Esc, kembali ke tombol yang sama, memeriksa Saved, membuat tulisan dan mengirim laporan. Academy memeriksa tulisan dan mencatat keputusan. Tidak ada luapan horizontal halaman di titik ukur.

| Lebar CSS | Unduhan dan moderasi |
|---|---|
| 320, 768, 1440 | Izin awal mati, diaktifkan Academy, unduhan .txt berhasil. Hide Content dan Mark Action Taken. Tautan lama 404 saat dimuat ulang. |
| 390, 1280, 640 × 425 pada skala perangkat 2 | Izin tetap mati, tombol Download tidak tampil. Dismiss lalu pemilik menarik tulisan. |

Simulasi 200% memakai ruang CSS setengah dari 1280 × 850, belum menguji zoom browser asli. Pengujian balas, suka, simpan tulisan, edit, putus jaringan dan restart dilakukan terpisah di desktop. Build demo di /lead-lms/ dengan jaringan luar diblokir menampilkan hasil kosong dan “Demo report recorded” serta “No report was sent.” Hanya aplikasi lokal terhubung database yang menampilkan “Report received by Academy”.

## Cara mencoba

1. Ikuti [lingkungan lokal](PORTABILITAS.md#s27--percobaan-di-satu-komputer). Jalankan `bun --no-env-file run dev:local` di checkout khusus. Buka http://127.0.0.1:3270. Gunakan akun Sample dari terminal dan isi rekaan saja. Di percobaan pertama karyawan mengganti sandi awal, keluar dan masuk lagi.
2. Masuk sebagai Academy. Pilih Learning Content Management → Create Resource → E-book. Isi judul Sample team workbook, ringkasan, sumber, teks Sample, pemilik dan hak penggunaan. Periksa delapan butir. Pilih Allow Download hanya bila diizinkan. Save & Publish menerbitkan revisi yang baru disimpan. Save Changes menyimpan draf terpisah.
3. Sebagai employee1, pilih Knowledge Hub, cari team, buka dengan Enter, baca teks, pilih Save. Esc kembali ke tombol pembuka. Periksa My Learning → Saved dan Home. Membaca tanpa menyimpan dapat menambah riwayat tanpa menambah Saved. Unduhan hanya teks Sample, tanpa mengambil alamat luar. Pengguna tetap bisa menyalin yang sudah dilihat.
4. Di Learning Community, tulis diskusi rekaan. Buka lewat Reply, ubah lewat Edit or delete post. Sebagai employee2, balas, suka, simpan dan laporkan. Di Community Moderation, Academy memeriksa target, memilih Hide Content dengan alasan lalu Mark Action Taken dengan catatan. Dismiss mencatat keputusan tanpa menyembunyikan tulisan. Muat ulang tautan lama sebagai karyawan. Demo S16 hanya memberi tanda terima sementara, tanpa antrean bersama.
5. Hentikan aplikasi lalu buka lagi dari direktori sama. Masuk kembali dan periksa Saved serta Action Taken. Jangan membuang kontainer untuk mengulang uji.

## Dasar pemeriksaan

- [PostgreSQL 16 LIMIT](https://www.postgresql.org/docs/16/queries-limit.html) dan [penguncian baris](https://www.postgresql.org/docs/16/explicit-locking.html) mendasari urutan dengan ID pemecah seri dan transaksi laporan. [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) mendasari pemeriksaan objek per permintaan.
- [Router](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan registri pada pin yang sama. engineering-debug utama, secure-release dan web-quality pendamping, masing-masing 1.0.0, baca saja. Tidak menjalankan hook atau memasang paket Toolbox.
- [Pemetaan S19](UJI-S19.md) dan komponen proyek untuk ST48–50 editor dan review, ST55 terbaru, ST56 panel, ST58 Community. Pemeriksaan periksa-tampilan S9. Belum membandingkan piksel ke gambar sumber.
- 103 kebutuhan tetap wajib. Kartu ini hanya mencakup materi mandiri, hak materi modul dan Community. Tidak ada keputusan retensi, distribusi laporan, unggah, aktivasi penyedia, data lama atau rilis.

## Bukti lokal

Linux, Bun 1.5.0, Node 24.22.3, Docker PostgreSQL 16. `bun install --frozen-lockfile --ignore-scripts` memulihkan 405 paket. Migrasi 0014 menambahkan tiga kolom dan tiga indeks. Tidak ada pengubahan SQL sebelumnya. Migrator memeriksa katalog dan checksum lama. Uji db:push lama melepaskan hanya tambahan 0014 di fixture kosong sebelum menguji sidik jari asli.

Chromium lokal dengan gerak berkurang. Learning Content Management dan form, Hub dan panel, Community dan antrean laporan tidak meluap pada 320, 390, 768, 1280, 1440 dan 640 × 425 CSS piksel. Lebar 640 menyimulasikan ruang 1280 pada 200%. Academy menerbitkan Sample team workbook. Karyawan mencari kata tanpa hasil lalu team, membuka dengan Enter, mendapat kegagalan jaringan yang disengaja pada pratinjau lalu berhasil lewat Try again. Unduhan sample-team-workbook.txt, fokus kembali setelah Esc, Saved (1), Home dan 0 XP terlihat. Karyawan kedua membalas, menyukai, menyimpan dan melaporkan tulisan hasil edit. Academy menyembunyikan dan menyelesaikan laporan dengan alasan. Tautan langsung yang dimuat ulang menampilkan Discussion unavailable.

Percobaan awal tanpa build biasa gagal saat startup. Skema kosong dari db:push terbaru juga mencakup kolom baru dalam fixture lama sehingga sidik jari tidak cocok dan penyiapan database berikutnya terputus. Uji dua proses melampaui 30 detik ketika pekerjaan lain bersamaan. Pada CI, uji tambahan terkena 429 sesudah matriks peran. Awal skenario konten kini memakai jendela waktu baru di database uji setelah pemeriksaan batas. Batas aplikasi dan startup 5 detik tidak berubah.

Belum diuji pada perangkat fisik, pembaca layar, akun baru serah terima atau lingkungan PO. Pengambilan berkas sebenarnya menunggu keputusan M4.

## Riwayat penghentian sebelum izin diagnosis

- `bun run lint`, `git diff --check` dan `bun run build` lulus. JS masuk 169,01 kB gzip, sama dengan S27. Peringatan chunk di atas 500 kB tetap ada.
- `TZ=Asia/Jakarta bun test --isolate` kedua selesai dengan **47 lulus, 1 gagal**, 6.069 pemeriksaan dalam 153,37 detik. Dua belas jalur migrasi, startup produksi dan SIGTERM, 90 operasi dan 640 pemeriksaan HTTP termasuk HEAD lulus. [Skenario konten](../tests/content.mjs) lulus termasuk 1.000 materi, 50 halaman dan halaman kosong, filter gabungan, kueri literal, unduhan Knowledge per revisi, aksi ganda, laporan, audit dan nol transaksi XP.
- [Uji dua proses](../tests/limits.mjs) dua kali kehabisan waktu, 30.001,00 dan 30.004,91 ms. Log terakhir keduanya menunjukkan 60 penolakan tanpa token dan 60 dengan token tidak valid. Tahap persis yang lambat belum diketahui. Jangan anggap pemeriksaan modul di tests/authoring.mjs, rollback atau alur belajar dua proses selesai. Putaran kedua dilakukan sesudah build biasa, tanpa uji browser bersamaan. Tidak mengubah batas atau menjalankan putaran ketiga.
- Sebelum penilaian berikutnya perlu diagnosis waktu per tahap pada lingkungan terisolasi dengan izin PO. Belum menjalankan Node per berkas, demo build, pemeriksaan 80 materi, tests/production.mjs, EXPLAIN, simulasi pencarian tertunda dan offline menyeluruh serta pembuktian ulang sesudah restart berisi tulisan. Restart pertama sebelum pembuatan konten memakai 0 migrasi. Belum menguji setiap alur pada setiap lebar atau zoom browser asli. Verifikasi kembali hak URL lama pada katalog modul, urutan visual rak lintas jenis, draf dan izin per versi, penghapusan melalui UI, race moderasi dan tampilan teks Sample. Belum siap digabung.

## Diagnosis lanjutan atas persetujuan PO

Dua log gabungan stdout dan stderr ditemukan pada komputer tugas dalam berkas privat mode 0600. Waktu WIB dari metadata berkas, 2 Januari. Perintah keduanya `TZ=Asia/Jakarta bun test --isolate`. Log tidak merekam SHA atau waktu tiap fase. Checkout sedang disunting sehingga SHA berikut mengidentifikasi dasar, bukan jaminan seluruh isi saat proses berjalan.

| Bukti | Hasil |
|---|---|
| test28, 11.32.16–11.33.59, dasar [82d1031](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/82d103111a8eab0f2c0bc00eabcda0c38eb1bd78), SHA256 log 7df36eecf6678791b77126ee4cc11437711def234dbf7f216c4eca40efd30bf7 | 44/48, 1.584 pemeriksaan, 103 s. Sidik jari, koneksi produksi ditolak, akses dan dua proses 30.001 ms. |
| test28b, 11.36.52–11.39.25, dasar [c88cebd](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/c88cebd3ba91950e113cf288d0c7db9c506501a6), SHA256 log 4b9100a9a9a09777fdeafd106b29049d210f03866fd14c2cdac79c0416dec4e9 | 47/48, 6.069 pemeriksaan, 153,37 s. Hanya dua proses 30.004,91 ms. Hasil tersimpan di [345d5cf](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/345d5cf1118279e158fa7df78da02093b78a9dc7). |

Keduanya mencatat 60 penolakan tanpa token dan 60 dengan token tidak sah, lalu Bun menghentikan dua proses pada batas 30.000 ms. Keluaran kedua worker ditampung oleh tes. Log lama tidak membuktikan operasi yang sedang berjalan saat batas terlewati.

**Pengukuran terarah** memakai checkLimits lengkap, dua Node nyata, basis Sample PostgreSQL 16.16 baru hasil migrasi dan seed, Bun 1.5.0, Node 24.22.3, batas CPU lokal dua inti. Pengamatan pg_stat_activity setiap sekitar 100 ms di koneksi terpisah. Ini pengukuran diagnostik, kelulusan resmi tetap melalui server.test.mjs.

| Tahap | Awal (ms) | Setelah perubahan tes (ms) |
|---|---:|---:|
| Dua worker hingga siap | 7.393 | 4.613 |
| Pembatasan dan audit | 1.860 + 1.111 | 1.542 + 1.356 |
| Jawaban dan skor | 3.913 + 2.082 | 4.904 bersama |
| Bonus dan penyuntingan | 3.344 + 6.419 | 4.722 bersama |
| Alur peserta | 3.761 | 1.386 |
| Total sebelum penutupan | 29.882 | 18.523 |

**Penyebab terukur.** Pada urutan lama, pembukaan worker dan lima skenario berurutan menyisakan hanya 118 ms. CPU gabungan worker saat siap 11,91 detik CPU pada dua inti. Pengukuran impor terpisah dengan tsx menunjukkan 3.623 ms saat memuat db/index dan 1.046 ms untuk firebase-admin. Waktu startup bervariasi. Percobaan menunda impor Firebase dan menjalankan pasangan tes bersamaan mencatat 19.988 ms. Percobaan berikutnya 18.523 ms tanpa perubahan Firebase sehingga perubahan itu tidak dipakai. Selisih total juga dipengaruhi variasi mesin dan cache yang tidak dikontrol.

**Perbaikan terbatas pada tes.** Jalankan jawaban bersama skor, kemudian bonus bersama penyuntingan. Masing-masing memakai koneksi pemeriksaan, akun dan ID modul sendiri serta urutan worker berlawanan. Tunggu kedua hasil, teruskan kegagalan. Pemeriksaan global tanpa bonus selesai sebelum skenario bonus. Batas permintaan, pemicu rollback per modul, seluruh assertion dan alur akhir tetap. Penutupan dua worker kini ditunggu dalam batas yang sama, terukur 64 ms.

Pengamatan setelah perubahan menghitung 581 permintaan. Semua 30 respons 429 ada di fase pengujian batas. Dari 222 sampel backend menunggu Lock, 212 ada di fase batas. Ada 24 sampel IO, 20 LWLock, 125 Client, 40 berjalan. Jumlah backend bukan durasi. Nol deadlock, nol byte sementara, 183.010 hit dan 84 baca blok database. Tidak ada OOM pada penghitung cgroup. Puncak memori historis dan pengaruh cache dingin belum terukur. Tidak ada bukti penantian tanpa akhir. EXPLAIN ANALYZE baca saja di fixture 1.002 baris, kueri ringkas halaman judul memakai idx_knowledge_title (0,369 ms). Pencarian literal deskripsi memakai idx_knowledge_page terbalik dan menyaring 1.000 baris (1,813 ms). Indeks urutan tidak menjamin pencarian substring cepat.

**Pembanding dari log CI yang ditinjau Dot.** Ubuntu Node 24.24.0, Bun 1.5.0 dan PostgreSQL 16.16. [S27](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53247550903/job/164897031233) 3.560,95 ms dan [S28](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53249396175/job/164902933432) 3.603,29 ms untuk dua proses, selisih 1,19%. CI S28 9/9 dalam 36,49 s untuk berkas server saja. [Kegagalan terdahulu](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53248350181/job/164899617413) pada skema terpisah dari timeout lokal. Tidak cukup bukti untuk mengaitkan timeout dengan satu kueri S28.
