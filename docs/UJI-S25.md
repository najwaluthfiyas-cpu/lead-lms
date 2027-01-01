# S25 · Nilai, XP, level dan minggu belajar

[Draf #26](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/26) · [kartu](sesi/C-belajar-admin.md#s25) · [keputusan PO](KEPUTUSAN.md#s25--keputusan-produk-1-jan-2027-2342-wib) · [API](PETA-API.md#s25--nilai-dan-xp) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/26/checks).

Kode aplikasi [bbf36e49611e288a1f0e3882e7768ccf23b9e565](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/bbf36e49611e288a1f0e3882e7768ccf23b9e565) dari `3987fb3`. [Server regression](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53175687388) dan [Demo GitHub Pages](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53175687382) lulus. Seluruh angka contoh di bawah berasal dari data Sample terisolasi.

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

### Hasil dan alasan berhenti

**Tahan draf.** Pada kode aplikasi `bbf36e4`, CI server dan demo lulus, termasuk lint, data, Node per berkas, kedua build dan `bun test tests/server.test.mjs`. Uji lokal terakhir `TZ=Asia/Jakarta bun test --isolate` menghasilkan 45 lulus dan satu gagal dari 46 tes (4.947 pemeriksaan). [Tes startup](../tests/start.mjs#L26) memperoleh status null ketika mengharapkan proses berhenti dengan kode 1 untuk konfigurasi tidak sah. Proses dibatasi 5.000 ms. Uji terakhir gagal setelah 5.059,81 ms.

Kejadian serupa muncul saat tes server lokal sebelum penerapan bonus. Di antaranya dua putaran lokal terisolasi lulus, termasuk 46/46 dengan 4.995 pemeriksaan pada `0354cc7`. Kegagalan terbaru terjadi sesudah alur Chromium selesai. Penyebab belum terbukti. Sesuai [aturan berhenti](OTOMASI.md), tidak ada percobaan ketiga untuk mengatasi kegagalan ini, perubahan waktu tunggu atau pelonggaran tes. Perlu tinjauan Dot sebelum melanjutkan. Jangan gabungkan.

- Pada putaran lokal `0354cc7`, lint, 80 materi, 37/37 Node dan dua build lulus. Entri JS gzip biasa tetap 168,11 kB dibanding S24, demo 154,72 → 154,74 kB. Entri biasa 534,42 kB. Lint lokal juga lulus pada `bbf36e4`. Rangkaian pengulangan lokal setelah Bun berhenti sebelum mengulang Node dan build.
- Pada `bbf36e4`, 12 jalur migrasi lulus termasuk dari S24, dengan dan tanpa pencatatan migrasi. Katalog tetap 41 tabel ditambah pencatat migrasi, 357 kolom, 116 kunci, 42 pemeriksaan dan 109 indeks. Migrasi 0000–0011 tetap utuh. Tidak diperlukan migrasi tambahan.
- Seluruh 615 pemeriksaan HTTP untuk 85 operasi lulus, termasuk akses menurut peran dan kepemilikan. Jalur dua proses menguji batas permintaan, privasi log, transaksi dan pengulangan. Kegagalan startup menghalangi pembuktian lengkap bagian penghentian layanan dalam putaran lokal terakhir.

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

[Periksa tampilan S9](../.agents/skills/periksa-tampilan/SKILL.md) dan [batas bukti S19](UJI-S19.md#batas-bukti-desain-dan-fungsi). Pemeriksaan terarah ST11–13, ST57 dan ST61 memakai komponen, susunan kartu dan pola status yang ada. Tidak ada perbandingan piksel dengan desain asli.

1. Buka Sample dengan `bun run demo`. Pada peserta yang sedang belajar, periksa Home, My Learning, lalu Profile dari menu profil. Explorer menunjukkan 100 XP. Dari enam tonggak, New Learner sudah dicapai, Explorer aktif dan empat lainnya terkunci. Tiga contoh lencana kegiatan ada di bagian terpisah. Ubah peran ke Learning Academy. Periksa Gamification Configuration dan progres peserta Sample yang sama di Employee Registry. Jumlahnya 100 XP. Muat ulang untuk mengatur ulang data Sample.
2. Untuk jalur server, Chromium masuk lewat Sign in lokal. Permintaan identitas ditangani simulasi di browser dan pemeriksa identitas yang disuntikkan di proses uji. API pembelajaran memakai aplikasi Express dan PostgreSQL 16. Mulai di Home dengan tujuan 0/1. Buka modul Sample Standard dengan satu tahap wajib, yaitu evaluasi empat soal dengan batas 75. Pada salinan uji saja, aktivitas refleksi dan worksheet opsional memakai dua aturan seperti [fixture](../tests/bonus.mjs). Kirim refleksi, simpan draf worksheet, lalu kirim worksheet. Tambahan berturut-turut 7, 0 dan 11. Base XP masih nol.
3. Kerjakan evaluasi dengan dua, tiga, empat lalu satu jawaban benar. Setelah gagal, nilai terbaik 50. Tepat di batas lulus, modul selesai. Setelah dua pengulangan, buka My Learning → Completed. Terlihat 1/1 tahap wajib, terbaik 100%, lulus dan 118 XP dari 100 Base XP dan 18 Bonus XP. Periksa enam tonggak di My Learning dan Profile. Kembali ke Home untuk Explorer, 118 XP dan tujuan 1/1. Academy melihat 118 XP untuk peserta itu dan enam ambang di halaman referensi.
4. Chromium 156 Linux dengan gerak dibatasi. Kedua alur dan tampilan Academy diuji pada 320, 390, 768, 1.280 dan 1.440 px serta pembesaran 200% pada lebar 1.280 px (640 CSS px). Lebar dokumen tidak melebihi layar. Tidak ada galat konsol pada alur berhasil. Enter membuka menu, Esc menutup dan mengembalikan fokus. Satu tonggak memiliki `aria-current`. Kontras teks nama dan status tonggak terhadap latar terukur 15,17 dan 5,40 banding 1.
5. Pada 390 px, perlambat permintaan My Learning untuk melihat status memuat. Buka In Progress yang kosong lalu Completed → Review module. Tombol Kembali mengembalikan pilihan dan fokus ke Completed. Simulasi 503 pada permintaan dashboard di My Learning pada 1.440 px menampilkan pesan gagal. Pulihkan koneksi lalu pilih Try again. Hasil 118 XP kembali tanpa mengirim jawaban ulang. Komponen tonggak memakai ikon lokal tanpa gambar jaringan atau pencarian.

[Hasil peserta dan rincian XP di 1.440 px](bukti-s25/hasil-1440.png) · [Enam tonggak di 390 px](bukti-s25/level-390.png). Keduanya tangkapan bagian layar aplikasi dengan data rekaan. Angka 100 pada tonggak Explorer adalah batas masuk level itu.

## Batas bukti

- [Keputusan pengembangan](KEPUTUSAN.md#s25--keputusan-produk-1-jan-2027-2342-wib) belum berarti pengesahan operasional. Hanya mesin pemberian Bonus XP yang diuji dengan konfigurasi rekaan. Bonus mati secara bawaan. UI Academy untuk konfigurasi dan publikasi menunggu S26–27. Sample berjalan dalam memori dan tidak membuktikan penyimpanan atau konfigurasi bonus server.
- P-02 tetap wajib. Kendala lama masih mengharuskan `feedbackIsMandatory` bernilai false. Di S26–27, buktikan Base XP menunggu feedback wajib dan tidak tertahan oleh feedback opsional. Laporan menyeluruh tetap S29. Lencana berbasis peristiwa dan riwayatnya tetap S30. Penghargaan bersyarat, notifikasi ambang streak, papan peringkat dan AI eksternal tidak diaktifkan.
- Belum diuji pada perangkat fisik, pembaca layar, akun Google atau penyedia asli, serta [pemulihan lintas lingkungan PO](PORTABILITAS.md#s25--nilai-dan-xp). Tidak ada data asli, perubahan paket, biaya atau penerapan ke layanan publik. Peringatan ukuran build biasa dan advisori esbuild khusus pengembangan dari S23 masih ada. Seluruh 103 kebutuhan tetap wajib. M4, M5 dan M6 tetap berlaku.
