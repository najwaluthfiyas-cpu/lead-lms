# S18 · Admin demo dalam pengerjaan

**Premis.** Dari [kartu S18](sesi/A-tampilan.md#s18), staf perlu mengetahui apa yang perlu ditangani hari ini. Employee tidak boleh masuk lewat alamat.

**Riset.** [Profil awal](https://github.com/najwaluthfiyas-cpu/lead-lms/blob/d6fee31e6900db6df3f0b853a393f0e89c2efbaa/src/demo/index.ts) merangkap System Admin. [App](https://github.com/najwaluthfiyas-cpu/lead-lms/blob/d6fee31e6900db6df3f0b853a393f0e89c2efbaa/src/App.tsx) membatasi User Management dan System Settings ke System Admin. Acuan [grafik dan tabel WAI](https://www.w3.org/WAI/tutorials/images/complex/) dan [dialog APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Smart Skill Router, AI Toolbox `961f0a07fa202d45357a98336066b88064fd9e6b`, baca saja. engineering-debug utama, web-quality dan visual-product-design pendamping v1.0.0.

**Kritik.** Pindah ruang kerja saja masih membawa hak admin. Membuka User Management kepada Academy juga akan membuka pengaturan peran. Pembuatan, penonaktifan dan impor CSV registri harus menunggu pemisahan yang disetujui di Checkpoint B. Tidak menambah izin atau layar. Provisioning dan peran milik System Admin.

**Prompt operasional.** Pakai pemilih demo untuk tiga peran terpisah. Tampilkan prioritas lalu ringkasan. Turunkan grafik dan tabel dari baris yang sama. Uji pengulangan aksi dan pemulihan dari gagal, termasuk lewat keyboard. Hanya data rekaan di memori. Antarmuka S18 en-US.

**Eksekusi awal.** Bun 1.5.0 sementara, Node 24.22.3. `bun install --frozen-lockfile --ignore-scripts` memasang 405 paket, tiga postinstall diblokir. `bun run lint` pada dasar lulus.

**Dashboard dan laporan · `db45f57`.** `bun run lint` dan `node --import tsx --test src/demo/admin.test.mjs` 2/2. Lewat `bun run demo --host 127.0.0.1`, Chromium mengembalikan Employee ke Home dari 11 hash admin. Academy ditolak di dua alamat sistem, System Admin ditolak di modul. Kembali setelah menjadi Employee tetap di Home. Review scores → October 2026 menghasilkan 8/14 (57%), 7/9 (78%) dan 0/0 (N/A).

**Moderasi · `1053aec`.** Lint dan tes admin 3/3. Di Chromium 320 px, Learning Academy → Review reports → Hide Content dengan Enter lalu Esc memulihkan fokus. Confirm Hide → Mark Action Taken dan Dismiss pada komentar menghasilkan antrean kosong. View all reports menampilkan dua hasil, lebar dokumen 320 px. Antrean ini terpisah dari Community S16.

**Data modul · `371d01e`.** Lint dan tes admin 4/4. Publikasi dua kali tetap satu modul tanpa XP tambahan. Kode ganda, opsi jawaban kembar dan evaluasi wajib tanpa soal ditolak. Data ini terpisah dari katalog peserta.

**Editor · `27de1b1`.** Lint dan Chromium 320 px. Learning Academy → Module Management → Create Module. Formulir tanpa kode lalu evaluasi Required tanpa soal memunculkan dua pesan yang sesuai. Tambah soal dan tiga jawaban. Move stage up dengan Enter, Preview module memperlihatkan urutan baru. Esc kembali ke pemicu. Save draft → Publish menghasilkan Published untuk ABC. Lebar dokumen 320 px. Pemilih tes memakai peran combobox untuk Evaluation karena teks label membungkus opsi.

**Konten dan aturan · `4ba58f5`.** Lint pertama menangkap tipe materi yang bisa kosong. Setelah memberi label cadangan, lint lulus, tes admin 5/5 dan `bun src/demo/check.ts` menghasilkan 8 × 10 materi dan XP 0, 1.250 dan 100. Nama lama dari katalog dipertahankan. Tampilan inventaris dan pratinjau notifikasi hanya baca.

**Pengguna · `f94e8b2`.** Lint dan tes admin 6/6. Hanya System Admin melihat data empat akun rekaan, perubahan peran ditolak. Tidak ada kata sandi. Normal tanpa koneksi laporan memberi pesan dan jalan ke dashboard. Belum ada bukti login, registri, atau penegakan hak server.

**Tinjauan putaran 1.** Dari menu, simulasi respons tertunda → 500 → Try again → kosong → Refresh memulihkan dashboard. Gagal simpan sebelumnya hanya memunculkan pesan singkat. Pesan sekarang tetap dekat Preview module. Intersepsi di browser uji mempertahankan isian setelah 500, pengulangan berhasil. Locator bidang yang sudah terisi diperiksa menurut peran textbox. Perbaikan lain mencakup pemulihan fokus filter dan penolakan permintaan data peserta dari profil staf. Lint dan tes admin 6/6. [CI sebelum perbaikan](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53009390036).

## Evaluasi putaran 2

Kode `9831353418c5f73e4f029c7385e8e1c4ffbe2933` · [CI lint dan build demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53009848164). [Draf #19](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/19) tetap terbuka.

- `bun run lint`, `bun src/demo/check.ts`, `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` dan `git diff --check origin/main` berhasil. 31/31 termasuk enam [tes admin](../src/demo/admin.test.mjs) dan regresi nilai, XP, streak, katalog, diskusi, notifikasi dan tutor.
- `bun run build --outDir /tmp/regular-final` dan `bun run build --mode demo --base=/lead-lms/` berhasil. JavaScript awal gzip [S17](UJI-S17.md) → S18 biasa 210,03 → 209,87 kB. Demo 220,52 → 223,24 kB (+1,23%, index + demo + sampleModule). Editor dan tampilan laporan dimuat terpisah. Peringatan bundel >500 kB tetap ada.
- Build biasa dilayani sebagai berkas statis lokal terpisah. `#/admin-dashboard` memperlihatkan gerbang Google tanpa pemilih demo. Tidak memasukkan kredensial. Demo melalui `bun run preview --host 127.0.0.1 --base=/lead-lms/` di Chromium 156.0.8078.79, sentuh dan gerak terbatas, font cadangan. Pada 320, 390, 768, 1280 dan 1440 px, buka dari sidebar atau Open admin menu. Tidak ada luapan dokumen, galat konsol atau permintaan API. Koneksi luar diblokir, stylesheet font diganti kosong. Zoom CSS 200% pada System Settings di 1440 px tidak meluap.
- Awali dari Employee. Buka dan muat ulang masing-masing dari 11 alamat pada [daftar admin](../src/shared/types.ts#L151) dengan awalan `#/`. Selalu kembali ke Home. Ulangi tanpa muat ulang untuk tiga pilihan **Demo role**, 33/33 sesuai. Learning Academy bisa membuka dashboard dan delapan menu belajar. System Admin hanya dashboard, User Management dan System Settings dalam simulasi ini. Kembali lewat riwayat sebagai Employee tetap di Home. Peralihan ini tidak mengubah izin server.
- Learning Academy → Learning Evaluation, Learning Activity Monitoring, Learning Analytics. Ganti November ke October 2026. Cocokkan periode, pembilang, penyebut dan persentase untuk tiga modul pada setiap laporan di lima lebar. Semua 90 pasangan cocok. Evaluasi menghitung peserta yang dinilai, dua laporan lain memakai peserta terdaftar per modul. Untuk November, 62 pendaftaran, 45 mulai, 29 selesai, 17 belum mulai, 6 hasil di bawah ambang.
- Pada tiap lebar, buka Learning Content Management → cari tanpa hasil → Clear filters → FAQ (10/80). Periksa 1,750 XP, pratinjau pesan, antrean dan Edit → Move stage down → Preview module → Esc. System Admin → Review user access → ketik dua kata berurutan → Clear search mengembalikan fokus. Cari EX-11, View progress memperlihatkan 150 XP. Esc kembali ke pemicu. Ulangi juga membuat dan menerbitkan modul serta menutup dua laporan pada 320 px. Uji gangguan lokal putaran pertama diulang melalui server demo pengembangan.
- Rasio token pada pasangan yang diperiksa berkisar 4,79:1 (hijau pada hijau muda) hingga 16,29:1 (navy pada putih). Teks pendukung pada kanvas 5,40:1. Tidak ada gambar konten baru di UI admin.

[Prioritas 390](bukti-s18/home390.png) · [Evaluasi 320](bukti-s18/evaluation320.png) · [Pemantauan 768](bukti-s18/activity768.png) · [Analitik 1280](bukti-s18/analytics1280.png) · [Editor 1440](bukti-s18/editor1440.png) · [Akun 390](bukti-s18/users390.png)

## Batas pada draf awal sebelum keputusan B

**Riwayat draf d7284cd.** Tambah, nonaktifkan dan impor registri karyawan berikut pratinjau galat CSV dan uji keyboard-nya menunggu Checkpoint B. Jangan membuka jalur System Admin kepada Academy. Penyediaan akun dan perubahan peran tidak disimulasikan. [Peta API](PETA-API.md) membedakan sampel dengan rencana. Tidak membuat layar tambahan atau mengubah sistem desain.

Belum diuji pada HP fisik, pembaca layar, akun baru, akun nyata, otorisasi server, basis data atau metrik lapangan. Simulasi peran dapat diganti oleh siapa pun yang membuka demo. Muat ulang mengembalikan profil awal dan membuang perubahan lokal. Tidak ada penerbitan situs. [Kendala portabilitas](PORTABILITAS.md) tetap terbuka. Untuk kembali ke dasar S17, gunakan main sebelum penggabungan draf ini.

## Checkpoint C · lanjutan S18

PO menyetujui Final Checkpoint B pada 1 Jan 2027 pukul 00.39 WIB (ST01–63, G01–17, B-AN01–18, en-US, 103 acuan). Berlaku hanya untuk bagian kartu ini. ST43 A1, acuan 3.3.1!K4:L4 hingga K9:L9 dan ST44 A2, B-AN01–04. Registri Academy dan siklus akun System Admin dipisahkan. Rujukan mengikuti arahan PO, tanpa menyalin berkas dasar privat. Tetap di PR #19.

**Data.** Lint dan `node --import tsx --test src/demo/registry.test.mjs` 2/2. Duplikasi ID dan email, kutip, baris cacat, kolom ekstra, larangan lintas peran dan riwayat setelah nonaktif lalu aktif kembali. Tidak ada kata sandi dibuat atau dikirim.

**ST43.** Lint dan 8/8 tes admin dan registri. Chromium 320 px lewat menu Employee Registry → Import CSV → Use sample CSV → Preview rows dengan Enter. Muncul 1 valid, 1 duplikat dan 1 invalid. Hanya baris valid masuk setelah konfirmasi. Lebar isi dan dialog sama 286 px. Form kosong dan email ganda ditolak. Setelah dikoreksi, jumlah rekaman 4 → 5 → 6. Alamat contoh memakai `@example.invalid`. Ini batas data demonstrasi, bukan kebijakan produksi.

**ST44 dan ST63.** Lint dan 8/8 tes terkait. Chromium 320 px dari registrasi ke System Admin → Review user access → cari EX-22 → Provision account → Confirm. Tepat tiga pilihan. Ubah Employee ke Learning Academy lalu nonaktifkan EX-11 dan periksa 150 XP masih ada sebelum mengaktifkan kembali. Kontrol penyediaan akun tidak muncul di Academy. Status sistem tidak diketahui, pemantauan belum dikonfigurasi, pemulihan dan konfigurasi dikunci.

**ST48–54 B1–7 dalam kartu.** Kategori dari katalog, nama resmi empat level kompleksitas dan tiga navigasi diterapkan di editor. Lint dan tes admin 6/6. Chromium 320 px dari menu, setelah Save draft harus melalui Review draft. Publish tidak aktif sebelum konfirmasi dengan Space. Simulasi menolak status terbit tanpa tinjauan, termasuk setelah revisi. Ulang terbit tidak mengubah XP. Tanda tinjauan hanya untuk data lokal, tanpa klaim penegakan server.

**ST60–63 D1–4.** Lint dan 8/8 tes terkait. [Sembilan kategori](../src/db/repository.ts#L102-L172) dibaca dari definisi awal proyek. Isi pesan rekaan. Pengiriman email terpisah dari status sudah dibaca di aplikasi. Tidak ada pengiriman maupun pelacakan. Hanya Academy menerima agregat belajar. XP tetap dari sumber Home. Tidak ada peringkat atau penetapan nominal bonus.

**Tinjauan visual.** Layar 390 px menunjukkan teks impor terpotong meski dialog tidak meluap. Batas ukuran tombol tutup ikut mengenai aksi dialog. Selektor dibatasi ke tombol absolut di dialog S18. Lint, 33 tes, dua build, serta pemeriksaan langsung lebar teks Import valid rows, Save draft dan Publish di 320 dan 390 px lulus. Tombol Close tetap 44 px.
