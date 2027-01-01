# S25 · Nilai, XP, level dan minggu belajar

[Draf #26](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/26) · [kartu](sesi/C-belajar-admin.md#s25) · [keputusan PO](KEPUTUSAN.md#s25--keputusan-produk-1-jan-2027-2342-wib) · [API](PETA-API.md#s25--nilai-dan-xp) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/26/checks).

Kode aplikasi [92abe2605d90b0a284c2acf69eeb1d48c78c0eeb](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/92abe2605d90b0a284c2acf69eeb1d48c78c0eeb) dari `3987fb3`. [Server regression](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53210686573) dan [Demo GitHub Pages](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53210686539) lulus. Seluruh angka contoh di bawah berasal dari data Sample terisolasi.

## Premis, riset dan kritik

- Peserta harus bisa mencoba lagi tanpa kehilangan nilai terbaik atau menerima Base XP dua kali. Tujuan mingguan harus berganti tepat pada Senin WIB. Sebelum perbaikan, tes Sample menghitung satu kegiatan Minggu pada minggu baru, nilai terbaik setelah pengulangan kosong dan seed server belum mengisi enam level. Penanda lama juga dapat menyebut evaluasi gagal sebagai kegiatan yang memenuhi syarat.
- Rujukan teknis mencakup [minggu dan tahun ISO](https://www.postgresql.org/docs/16/functions-datetime.html), [penguncian baris PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html#LOCKING-ROWS) dan [bagian tanggal lokal di JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts). [SMART](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan [registri](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SKILL-REGISTRY.json) dibaca saja. Utama `engineering-debug`, pendamping `secure-release` dan `web-quality`, semuanya v1.0.0.
- Menjumlahkan semua tahap selesai lalu membaginya dengan jumlah tahap wajib dapat menampilkan 10/1. Home dan My Learning sekarang hanya menghitung kunci wajib yang selesai. Tes memeriksa 0/1 setelah kegiatan opsional dan 1/1 sesudah tahap wajib selesai.
- Rumusan uji diperjelas dengan memisahkan usaha dari kelulusan, transaksi baru dari saldo, serta kegiatan yang dihitung untuk streak dari kegiatan yang mendapat bonus. Pertahankan kunci baris progres S24 dan buktikan hasil dua proses, termasuk bila transaksi gagal.

## Eksekusi

Linux dengan Node 24.22.3, Bun 1.5.0 dan PostgreSQL 16.16. Gunakan [prosedur S20](UJI-S20.md#mengulang-dari-checkout-bersih) di lingkungan uji sekali pakai, host 127.0.0.1, identitas rekaan dan pemeriksa token khusus proses uji. Hindari layanan atau berkas lingkungan asli. Jalankan berurutan dari akar repo.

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

### Diagnosis startup dan perbaikan

PO menyetujui diagnosis lanjutan pada 2 Januari 2027, 05.35 WIB dengan batas waktu dan pemeriksaan keamanan tetap. Sebelumnya pemeriksaan startup lokal dua kali mendapat status null. Putaran terakhir sebelum perbaikan menghasilkan 45/46 tes lulus. CI hijau saat itu tidak cukup untuk menjelaskan kegagalan lokal.

**Penyebab yang terbukti.** [Server semula](https://github.com/najwaluthfiyas-cpu/lead-lms/blob/c8f653ee21ab752082a1301929dc167c80425484/server.ts#L2097) baru memvalidasi konfigurasi dalam `startServer()`. Saat fungsi ini berjalan, Node sudah memuat seluruh dependensi rute termasuk database dan SDK autentikasi. Batas 5.000 ms pada `spawnSync` mencakup semua pekerjaan itu. Dengan konfigurasi kosong, proses induk menghentikan perintah sebelum server sempat menolak konfigurasi. Status null bukan persetujuan terhadap konfigurasi yang salah.

| Probe terpisah, `bun run start` lokal | Sebelum (ms) | Sesudah (ms) | Hasil sesudah |
|---|---:|---:|---|
| Nilai wajib kosong | 5.042 | 790 | Kode 1, tanpa sinyal |
| Port dan ID proyek tidak sah | 2.695 | 535 | Kode 1, tanpa sinyal |
| Emulator autentikasi terpasang | 1.772 | 380 | Kode 1, tanpa sinyal |

Probe memakai tiga kasus [tes startup](../tests/start.mjs), nilai rekaan dan batas 5.000 ms yang sama. Waktu diukur di sekitar satu pemanggilan per kasus. Sebelum perbaikan, kasus pertama melaporkan `ETIMEDOUT`, sinyal `SIGTERM`, stdout kosong, stderr 50 karakter tanpa nama variabel yang diharapkan. Setelah perbaikan stdout tetap kosong. Stderr secara berurutan 266, 203 dan 195 karakter mencantumkan nama variabel yang salah. Tidak ada nilai penanda, kata sandi atau kunci uji yang terdeteksi. Angka ini hasil pengamatan lokal, bukan jaminan waktu.

- Dalam pengukuran terpisah, kait `registerHooks` Node 24 menghitung permintaan resolusi modul sampai pesan validasi pertama. S24 pada `3987fb3` mencapai validasi pada 3.750 ms setelah 1.732 permintaan, S25 pada `c8f653e` 3.860 ms setelah 1.745 permintaan. Keduanya sudah meminta pg, Drizzle dan Firebase Admin. Sesudah perubahan, 562 ms dan 130 permintaan tanpa ketiganya. Pengukuran dengan kait hanya untuk memeriksa urutan.
- Saat reproduksi tidak ada Chromium yang sedang berjalan. Proses Chromium berstatus Z telah berakhir dan menunggu proses induk mengambil statusnya. Grup proses memiliki kuota dua CPU. Dalam jendela 5.042 ms, pemakaian CPU seluruh grup bertambah 7.030 ms dan waktu pembatasan CPU bertambah 473 ms. Tidak tercatat penghentian akibat kehabisan memori atau batas jumlah proses. Beban dan cache bisa memengaruhi waktu. Bukti ini tidak menentukan pemicu perlambatan persis pada kedua kejadian terdahulu.
- [Perbaikan](../server.ts) mempertahankan syarat masuk produksi, validasi dan kode keluar 1. Impor untuk menjalankan aplikasi dimulai setelah validasi berhasil pada jalur masuk produksi. Mengimpor `createApp` untuk pengujian tetap tidak membuka port sendiri. Tidak ada perubahan pada rute, aturan XP, paket atau skema.
- [Probe regresi tambahan](../tests/early-config.mjs) menghentikan proses dengan kode 2 jika database atau SDK autentikasi diminta sebelum penolakan. Sebelum perbaikan, probe mendeteksi impor itu. Setelahnya hasilnya kode 1 dan nama variabel salah. Ketiga pemeriksaan semula tetap tanpa kait. Tes juga memeriksa sinyal dan galat proses, redaksi, penolakan akses, permintaan yang masih berjalan saat SIGTERM, kode keluar 0 saat berhenti normal dan penutupan port.

### Hasil pengulangan setelah perbaikan

- Pada `92abe26`, lint, 80 materi, 37/37 Node, dua build dan 46/46 tes Bun terisolasi lulus dengan 5.010 pemeriksaan dalam 107,93 detik. Tes startup memerlukan 10,03 detik untuk seluruh rangkaian proses. Setiap penolakan tetap dibatasi 5 detik. Tes ini juga lulus di CI yang menjalankan `bun test tests/server.test.mjs` dengan PostgreSQL 16.
- Entri JS gzip biasa tetap 168,11 kB dibanding S24, demo 154,72 → 154,74 kB. Entri biasa 534,42 kB. Nama berkas hasil build kedua entri sama dengan sebelum perbaikan startup.
- Dua belas jalur migrasi lulus termasuk dari S24, dengan dan tanpa pencatatan migrasi. Katalog tetap 41 tabel ditambah pencatat migrasi, 357 kolom, 116 kunci, 42 pemeriksaan dan 109 indeks. Migrasi 0000–0011 tetap utuh. Tidak diperlukan migrasi tambahan.
- Seluruh 615 pemeriksaan HTTP untuk 85 operasi lulus, termasuk akses menurut peran dan kepemilikan. Jalur dua proses menguji batas permintaan, privasi log, transaksi dan pengulangan.

## Evaluasi angka

| Skenario | Hasil yang diperiksa |
|---|---|
| [Batas lulus dan pengulangan](../tests/gamification.mjs) | Batas modul 75. Usaha 50, 75, 75, 100, 25 semuanya tersimpan. Usaha kedua dan ketiga berjalan serentak melalui dua proses Node. Hanya tiga usaha lulus dihitung untuk streak. Terakhir 25, terbaik 100, status tetap lulus. Satu penyelesaian dan satu Base XP per peserta dan modul. |
| Tiga tier | Light 50, Standard 100 dan Extended 150 menghasilkan total 300. Satu dari dua kiriman serentak mendapat nol XP baru. Penyelesaian historis tetap terbaca. Kegagalan paksa saat mencatat XP membatalkan usaha, perubahan progres, peristiwa dan penyelesaian. Percobaan berikutnya berhasil. |
| [Bonus](../tests/bonus.mjs) | Contoh uji Light mendapat 7 untuk aktivitas dan 11 untuk worksheet opsional lalu 50 untuk tahap wajib terakhir. Tiga transaksi terpisah dengan referensi aturan dan peristiwa. Home dan ringkasan peserta serta Academy cocok pada 68 XP. Dua proses, kiriman ulang, kegagalan paksa dan pemulihan diuji pada kedua jenis bonus. Kunci memakai peserta, modul dan aktivitas stabil. Worksheet memakai satu identitas per modul sesuai S24. Peserta atau modul lain dapat menerima bonus sendiri. |
| Tanpa bonus | Aturan hilang, nonaktif, tidak eligible, bernilai nol, konfigurasi kosong, kriteria salah, jawaban salah, draf dan pekerjaan wajib memberi nol bonus. Worksheet yang tidak tersedia ditolak. Peserta tidak bisa mengaktifkan bonus melalui permintaan. Aktivitas selesai tanpa bonus tetap dapat dihitung untuk streak. Tidak ada nominal uji di seed. |
| [Level](../src/shared/levels.ts) | Seed berulang menghasilkan New Learner 0, Explorer 100, Active Learner 500, Dedicated Learner 1.000, Learning Enthusiast 1.750, Lifelong Learner 2.500. Uji 0, 99/100, 499/500, 999/1.000, 1.749/1.750 dan 2.499/2.500. Server membaca jumlah semua transaksi. Posisi berikutnya kosong pada level tertinggi. |
| [Sample](../src/demo/learning.test.mjs) dan [PostgreSQL](../tests/gamification.mjs) | Jam dibekukan pada `2027-01-03T17:01:00Z` atau Senin 00.01 WIB. Dengan hanya kegiatan `2027-01-03T16:59:00Z` atau Minggu 23.59 WIB, tujuan minggu ini 0/1. Tambahkan kegiatan Senin dan hasilnya 1/1. 2026-W53 dan 2027-W01 masing-masing satu kegiatan. Streak kini dan terpanjang dua minggu. Pada `2027-01-17T17:00:00Z` setelah jeda, kini nol, terpanjang dua, total dua minggu aktif. |
| Riwayat | [Kalender bersama](../src/shared/streak.ts) menggunakan Asia/Jakarta di satu tempat. Rangkaian minggu lalu masih bisa dilanjutkan selama minggu berjalan. [Pembacaan server](../src/db/metrics.ts) mengecualikan evaluasi gagal walau penanda lama benar. Baris asli tetap utuh. Login, klik, penelusuran, kegiatan sosial, AI dan notifikasi tidak memberi XP atau streak. Tidak ada notifikasi ambang streak baru. |

## Alur layar

Bukti awal pada `bbf36e4`. Perubahan sesudahnya hanya menyentuh startup, tes dan dokumentasi.

[Periksa tampilan S9](../.agents/skills/periksa-tampilan/SKILL.md) dan [batas bukti S19](UJI-S19.md#batas-bukti-desain-dan-fungsi). Pemeriksaan terarah ST11–13, ST57 dan ST61 memakai komponen, susunan kartu dan pola status yang ada. Tidak ada perbandingan piksel dengan desain asli.

1. Buka Sample dengan `bun run demo`. Pada peserta yang sedang belajar, periksa Home, My Learning, lalu Profile dari menu profil. Explorer menunjukkan 100 XP. Dari enam tonggak, New Learner sudah dicapai, Explorer aktif dan empat lainnya terkunci. Tiga contoh lencana kegiatan ada di bagian terpisah. Ubah peran ke Learning Academy. Periksa Gamification Configuration dan progres peserta Sample yang sama di Employee Registry. Jumlahnya 100 XP. Muat ulang untuk mengatur ulang data Sample.
2. Untuk jalur server, Chromium masuk lewat Sign in lokal. Permintaan identitas ditangani simulasi di browser dan pemeriksa identitas yang disuntikkan di proses uji. API pembelajaran memakai aplikasi Express dan PostgreSQL 16. Mulai di Home dengan tujuan 0/1. Buka modul Sample Standard dengan satu tahap wajib, yaitu evaluasi empat soal dengan batas 75. Pada salinan uji saja, aktivitas refleksi dan worksheet opsional memakai dua aturan seperti [fixture](../tests/bonus.mjs). Kirim refleksi, simpan draf worksheet, lalu kirim worksheet. Tambahan berturut-turut 7, 0 dan 11. Base XP masih nol.
3. Kerjakan evaluasi dengan dua, tiga, empat lalu satu jawaban benar. Setelah gagal, nilai terbaik 50. Tepat di batas lulus, modul selesai. Setelah dua pengulangan, buka My Learning → Completed. Terlihat 1/1 tahap wajib, terbaik 100%, lulus dan 118 XP dari 100 Base XP dan 18 Bonus XP. Periksa enam tonggak di My Learning dan Profile. Kembali ke Home untuk Explorer, 118 XP dan tujuan 1/1. Academy melihat 118 XP untuk peserta itu dan enam ambang di halaman referensi.
4. Chromium 156 Linux dengan gerak dibatasi. Kedua alur dan tampilan Academy diuji pada 320, 390, 768, 1.280 dan 1.440 px serta pembesaran 200% pada lebar 1.280 px (640 CSS px). Lebar dokumen tidak melebihi layar. Tidak ada galat konsol pada alur berhasil. Enter membuka menu, Esc menutup dan mengembalikan fokus. Satu tonggak memiliki `aria-current`. Kontras teks nama dan status tonggak terhadap latar terukur 15,17 dan 5,40 banding 1.
5. Pada 390 px, perlambat permintaan My Learning untuk melihat status memuat. Buka In Progress yang kosong lalu Completed → Review module. Tombol Kembali mengembalikan pilihan dan fokus ke Completed. Simulasi 503 pada permintaan dashboard di My Learning pada 1.440 px menampilkan pesan gagal. Pulihkan koneksi lalu pilih Try again. Hasil 118 XP kembali tanpa mengirim jawaban ulang. Komponen tonggak memakai ikon lokal tanpa gambar jaringan atau pencarian.

[Hasil peserta dan rincian XP di 1.440 px](bukti-s25/hasil-1440.png) · [Enam tonggak di 390 px](bukti-s25/level-390.png). Keduanya tangkapan bagian layar aplikasi dengan data rekaan. Angka 100 pada tonggak Explorer adalah batas masuk level itu.

### Pemeriksaan layar sesudah perbaikan

1. Pada `92abe26`, sesudah Bun selesai, jalankan `bun run start` di loopback dengan pengaturan Sample yang valid. Proses menyatakan siap dalam 3.941 ms. Di Chromium 156, buka halaman masuk pada 320, 390, 768, 1.280 dan 1.440 px serta 200%. Kiriman identitas rekaan memperoleh pesan penolakan, `samplePassword` tetap false dan fokus keyboard bisa mencapai tombol Google. Tidak ada luapan horizontal. Permintaan eksternal diblokir dan tombol Google tidak diaktifkan. Proses produksi menerima SIGTERM, melaporkan penutupan dan keluar dengan kode 0.
2. Lewat proses uji terpisah dengan pemeriksa identitas yang disuntikkan ke `createApp`, masuk kembali pada 390 px. Periksa data Sample tersimpan dari pengujian sebelumnya di PostgreSQL lokal. Home menampilkan Explorer 118 XP dan tujuan 1/1, My Learning menampilkan nilai terbaik 100% serta rincian 100 + 18. My Learning dan Profile menampilkan enam tonggak. Progres di Employee Registry milik Academy juga 118 XP. Proses uji terpisah dihentikan sesudah pemeriksaan. Tidak ada Chromium atau proses aplikasi uji yang masih berjalan.

## Batas bukti

- [Keputusan pengembangan](KEPUTUSAN.md#s25--keputusan-produk-1-jan-2027-2342-wib) belum berarti pengesahan operasional. Hanya mesin pemberian Bonus XP yang diuji dengan konfigurasi rekaan. Bonus mati secara bawaan. UI Academy untuk konfigurasi dan publikasi menunggu S26–27. Sample berjalan dalam memori dan tidak membuktikan penyimpanan atau konfigurasi bonus server.
- P-02 tetap wajib. Kendala lama masih mengharuskan `feedbackIsMandatory` bernilai false. Di S26–27, buktikan Base XP menunggu feedback wajib dan tidak tertahan oleh feedback opsional. Laporan menyeluruh tetap S29. Lencana berbasis peristiwa dan riwayatnya tetap S30. Penghargaan bersyarat, notifikasi ambang streak, papan peringkat dan AI eksternal tidak diaktifkan.
- Belum diuji pada perangkat fisik, pembaca layar, akun Google atau penyedia asli, serta [pemulihan lintas lingkungan PO](PORTABILITAS.md#s25--nilai-dan-xp). Tidak ada data asli, perubahan paket, biaya atau penerapan ke layanan publik. Peringatan ukuran build biasa dan advisori esbuild khusus pengembangan dari S23 masih ada. Seluruh 103 kebutuhan tetap wajib. M4, M5 dan M6 tetap berlaku.
