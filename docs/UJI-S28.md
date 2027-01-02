# S28 · Materi dan diskusi Sample

[Draf #29](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29) · [Kartu](sesi/C-belajar-admin.md#s28) · [Alur 2](PRODUK.md) · [Kontrak](PETA-API.md#s28) · [CI](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29/checks)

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

## Berhenti sesuai pagar PO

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
