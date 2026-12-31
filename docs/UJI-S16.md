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

## Potongan kedua · Kirim dan balas di demo

- **Premis dan riset** — Formulir lama mengosongkan draf setelah sukses. Kedua POST semula menjawab 501. [Tes baru](../src/demo/community.test.mjs) gagal sebelum perubahan.
- **Kritik** — Menonaktifkan tombol saja tidak menangani respons hilang sesudah tulisan tersimpan. Membandingkan teks saja akan menolak dua tulisan sama yang sengaja dibuat.
- **Prompt operasional** — Pertahankan draf saat gagal, gunakan kembali kunci selama tujuan dan isi tetap, lalu uji kirim ulang dan akses per profil.
- **Eksekusi** — Formulir mengirim `Idempotency-Key` hanya di demo. [Penjawab demo](../src/demo/community.ts) menyimpan hasil per peserta sampai muat ulang. Isi berbeda dengan kunci yang sama mendapat 409. Hanya diskusi, pertanyaan dan balasan teks. Berbagi materi dan modul belum tersedia di demo. Server belum menjamin idempotensi. Versi dan skill sama dengan potongan pertama.
- **Evaluasi** — Perintah data, lint, tes dan kedua build di atas lulus. 18/18 tes termasuk profil nonaktif dan tanpa peran karyawan (403), tujuan tak tersedia (404), validasi, pengulangan dan XP tetap. JS awal demo 203,01 kB gzip, peringatan bundel tetap ada.

Chromium 156, 390/768/1.440 px, gerakan dikurangi, `bun run demo --host 127.0.0.1`. Dari Home pilih Community → New Post, isi teks rekaan dan tekan Enter pada Publish Post. Buka tulisan dan ulangi dengan Post Comment. Dalam uji lokal Playwright, intersep modul klien `src/lib/firebase.ts` di browser saja. Untuk POST pertama yang berhasil pada tiap URL Community, jalankan `demoFetch` lalu lempar galat sebelum hasil sampai ke formulir. Periksa nilai textarea tetap utuh sebelum menekan Enter lagi. Satu tulisan dan satu balasan muncul, termasuk setelah kembali ke daftar dan membuka ulang diskusi. Ketiga lebar lulus. Ini uji gangguan lokal, belum menguji jaringan server atau ketahanan draf setelah menutup formulir.

## Potongan ketiga · Suka dan simpan

- **Premis dan riset** — Tombol di daftar dan detail sudah mengirim metode yang menentukan keadaan akhir. Tes awal menerima 501 pada PUT reaction.
- **Kritik dan prompt operasional** — Membalik status setiap permintaan akan membatalkan aksi saat diulang. Terapkan status tujuan per peserta, tanpa XP, dan pastikan Saved Posts mengikuti perubahan di detail.
- **Eksekusi** — [Demo](../src/demo/community.ts) menyesuaikan jumlah suka hanya sebesar perubahan status peserta. Kedua tombol menyatakan status lewat `aria-pressed`. Versi dan skill sama dengan potongan pertama.
- **Evaluasi** — Perintah di atas lulus untuk data, lint, 19/19 tes dan kedua build. JS utama demo 203,02 kB gzip, peringatan bundel tetap ada. [Tes](../src/demo/community.test.mjs) mengulang keempat aksi dua kali, memeriksa XP tetap, profil terpisah, akses ditolak (403) dan ID tak ditemukan (404).

Chromium 156 dengan gerakan dikurangi, 390/768/1.440 px lulus. Di pratinjau lokal /lead-lms/ buka Home → Community. Tekan Enter pada Like (0) lalu Save di diskusi Memilih grafik. Periksa Like (1) dan Saved aktif. Buka Saved Posts, masuk ke diskusi, batalkan kedua aksi dengan Enter. Jumlah kembali 0 dan Saved Posts kosong setelah kembali. Pembaca layar dan server belum diuji.

## Potongan keempat · Pilihan alasan laporan

Alasan pertama sebelumnya terpilih otomatis. Wajibkan pilihan sadar di daftar dan detail, lalu kosongkan alasan serta catatan saat dialog ditutup agar tidak terbawa ke laporan berikutnya. Skill dan versi sama dengan potongan pertama.

Lint dan kedua build lulus, JS utama demo 203,05 kB gzip, peringatan bundel tetap ada. Chromium 156 pada 390/768/1.440 px lulus lewat Home → Community → Report. Enter pada Submit Report tanpa alasan mengembalikan fokus ke pilihan wajib. Memilih alasan membuat isian valid. Isi catatan rekaan, tekan Esc, buka Memilih grafik → Report dan periksa kedua isian kosong. Ulangi validasi di detail. Hanya validasi formulir diuji. POST laporan demo masih 501, belum ada pengiriman atau moderasi.

## Potongan kelima · Laporan diskusi dan balasan

Pengujian ini menggantikan batas 501 di atas. Satu dialog untuk daftar dan detail. POST menyimpan bukti hanya dalam memori profil contoh hingga muat ulang. Tidak ada pengiriman ke moderator. Kunci yang sama mengembalikan laporan yang sama. Data berbeda dengan kunci lama ditolak.

Lint dan lima tes Community lulus, termasuk sasaran balasan, alasan tidak dikenal, batas keterangan, 403, 404, 409, profil terpisah dan XP tetap. Chromium 156 pada 390/768/1.440 px dari Home → Community → Laporkan. Enter tanpa alasan mengarahkan fokus ke pilihan wajib. Pilih alasan dan isi catatan contoh, kirim, periksa pesan “Laporan contoh tercatat”, ulangi dari detail dengan formulir kosong. Lulus. Skill engineering-debug, web-quality dan visual-product-design v1.0.0 dari revisi di atas, serta periksa-tampilan S9.

## Potongan keenam · Latest dan For You

Skor tetap sebelumnya mengutamakan satu kategori untuk semua orang. For You kini membaca minat Profile, mendahulukan kategori yang cocok lalu mempertahankan urutan terbaru. Tanpa minat hasilnya sama dengan Latest. Respons lama diabaikan. Pilihan berbagi tautan, modul dan materi yang belum dilayani demo tetap tersedia di mode biasa saja.

Lint dan enam tes Community lulus. Uji kategori kedua, profil lain, minat kosong, Latest dan XP. Chromium 156 pada 390/768/1.440 px lewat Home → Community → For You menampilkan empat diskusi sesuai minat tanpa luapan horizontal. Ulangi gangguan respons potongan kedua melalui Tulis kiriman → Kirim lalu Kirim balasan. Draf tetap utuh, satu kiriman muncul di Latest dan satu balasan setelah kembali. Lulus di tiga lebar.

## Potongan ketujuh · Notifications

Dari Home buka lonceng → Lihat semua notifikasi. Hari ini dihitung sejak tengah malam lokal, Minggu ini sejak Senin tanpa hari ini, Lebih lama untuk sisanya. Kelompok kosong tidak ditampilkan, termasuk Minggu ini pada hari Senin. Tautan dan status dibaca tetap terpisah agar membuka tujuan tidak otomatis mengubah status.

Lint, build demo dan tiga tes notifikasi dengan TZ=Asia/Jakarta lulus, termasuk batas tahun dan kecocokan judul. Chromium 156, 390/768/1.440 px, Enter dan Esc. Belum dibaca 1 → 0 setelah Tandai dibaca. Fokus kembali ke filter. Kembali ke Home, lonceng menunjukkan 0. Peserta Baru melihat 1 lalu 0 setelah Tandai semua dibaca. Lulus. Di 1.440 px sepuluh tombol membuka alamat yang tepat dan kembali ke Notifications dengan tombol browser. Modul 2/1/3, diskusi 4, materi 22/2/45/44/10, Explore. Konsol mencatat galat sertifikat eksternal yang perlu diperiksa saat review.

## Tinjauan 1 dan 2

1. Esc menutup dialog tetapi fokus hilang. Inisial avatar menampilkan tanda kurung dari penanda Contoh. Balasan yang terlambat juga perlu diperiksa agar tidak masuk ke diskusi lain. Ketiga masalah diperbaiki.
2. Fokus kembali ke pemicu Laporkan dan Tulis kiriman setelah Esc. Inisial mengabaikan penanda contoh. Kedua dialog menampilkan galat di formulir agar tetap terbaca. Uji Chromium 156 pada 320, 390, 768 dan 1.440 px serta 1.280 px dengan zoom CSS 200% tanpa luapan horizontal pada kedua halaman dan dialog. Google Fonts gagal dimuat karena sertifikat di lingkungan uji. Huruf cadangan tetap terbaca. Tidak ada galat JavaScript halaman.

Simulasi lokal pada 390 px melalui intersep modul klien seperti potongan kedua. Tahan GET halaman sampai indikator memuat terlihat, jawab 503, pilih Coba lagi, kembalikan daftar kosong lalu Muat ulang memakai jawaban normal. Keempat keadaan lulus pada Community dan Notifications. Tahan respons For You sampai Latest selesai, periksa tidak ada label Sesuai minat di Latest. Putus respons laporan sesudah tersimpan, periksa keterangan tetap ada, kirim lagi sampai berhasil. Tidak ada intersep atau alat uji tambahan di aplikasi.

| Halaman | 390 px | 768 px | 1.440 px |
|---|---|---|---|
| Community | [Ponsel](s16/community-390.png) | [Tablet](s16/community-768.png) | [Desktop](s16/community-1440.png) |
| Notifications | [Ponsel](s16/notifications-390.png) | [Tablet](s16/notifications-768.png) | [Desktop](s16/notifications-1440.png) |

## Tinjauan 3 dan hasil akhir

- Pemeriksaan akses demo Community belum mencakup Notifications. Tambahkan syarat profil aktif dan peran employee pada ketiga jalur kotak masuk. Uji penolakan GET, POST satu dan semua untuk profil nonaktif serta admin tanpa peran karyawan. Semuanya 403. Ini simulasi antarmuka, bukan bukti keamanan server.
- Chromium 156 pada 390 px dari Home → Community → Suka → Simpan → Tersimpan → Balas → Laporkan balasan → pilih alasan → Kirim laporan. Satu balasan, dialog tertutup, laporan contoh tercatat. Minimum kontras dari warna teks dan latar terhitung di area utama 5,15:1 pada Notifications dan 5,29:1 pada Community. Transisi tombol 0 detik saat gerakan dikurangi.
- Node 24.22.3, Bun 1.5.0. `bun src/demo/check.ts`, `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` (24/24), `bun run lint`, `bun run build`, `bun run build --mode demo --base=/lead-lms/` dan `git diff --check origin/main` lulus. Dibanding [S15](UJI-S15.md), JS awal gzip biasa 213,67 → 214,47 kB (+0,37%), demo 221,40 → 223,47 kB (+0,93%, index + demo). Peringatan bundel di atas 500 kB masih ada.
- Tidak ada temuan berat atau sedang tersisa dalam alur demo yang diuji. Login, hak akses dan idempotensi server, uji akun baru, HP fisik, pembaca layar dan kinerja lapangan belum diuji. Data dan bukti laporan hilang saat muat ulang. Tidak mengirim laporan ke layanan mana pun. Bukti perubahan antarmuka terbatas pada data rekaan.
- [Portabilitas](PORTABILITAS.md) tetap terbuka. Stitch S19, skema, migrasi, seed dan autentikasi S20–S21, 103 persyaratan S33, paket kode dan histori S34/M4 serta uji checkout bersih PO sebelum transfer tetap mengikuti rencana. Tidak ada perubahan paket, server, biaya, konfigurasi atau infrastruktur. Untuk membatalkan sebelum penggabungan, tutup PR tanpa merge.
