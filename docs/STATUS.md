# Status proyek

## Sekarang
- **S29 dalam pengerjaan** · `s29-laporan` · [Kartu](sesi/C-belajar-admin.md#s29). [Draf #30](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/30). Lint dan dua [tes hitung tangan](../src/lib/reports.test.mjs) lulus. Lint API dan UI lulus. Uji HTTP serta browser sedang disiapkan. Distribusi berkala menunggu keputusan PO, belum ada pengiriman.
- **S28 digabung** · `7dacb7b767b8e1a4431dc46e2fa9d554ca09219c` · [#29](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/29) · [Bukti](UJI-S28.md#verifikasi-akhir).
- **S27 digabung** · `cb5fe2c3aa6fd6d5f123a5c474b7fb6cb3421182` · [#28](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/28) · [Bukti](UJI-S27.md).
- **Hasil S27** · Dua modul terbit lewat Academy, 60% → 80%, 18 XP sebelum feedback wajib, lalu 118 dan 168 XP setelah modul kedua dengan feedback opsional yang dilewati. Dua tab, restart, pemulihan 401, jaringan putus dan pergantian akun teruji. Lint, dua build, 39 tes Node, 48 tes Bun, 12 jalur migrasi, 615 pemeriksaan HTTP serta pemisahan produksi lulus.
- **Batas S27** · Isian yang belum disimpan hanya bertahan dalam tab aktif. Linux, Docker dan Sample di loopback. Belum diuji pada perangkat fisik, pembaca layar atau lingkungan PO. Uji akun baru untuk serah terima belum dilakukan. Peringatan ukuran build dan esbuild S23 tetap. AI eksternal mati, 103 kebutuhan tetap wajib.
- **S26 digabung di 26f40237a57445b78a3e978ef45dc56f2c463a08** · [#27](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/27) · [Bukti](UJI-S26.md).
- **Hasil S26** · Lima tahap, lima soal, tinjauan dan hak per versi. Lint, 80 materi, 37 tes Node, dua build, 46 tes Bun, 12 jalur migrasi, 615 pemeriksaan HTTP, dua proses, dua tab, rollback dan Chromium lima lebar serta simulasi 200% lulus. Perubahan draf tidak menyentuh bonus aktif atau riwayat.
- **Batas S26** · Hanya Sample lokal. Kartu media tanpa pemutaran. Penyatuan revisi konflik manual. S27 untuk alur peserta lengkap, S28 untuk akses dan unduhan, M4 untuk unggahan. [Portabilitas PO](PORTABILITAS.md) belum diuji.
- **S25 digabung di 34206e7** · [#26](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/26) · [Bukti](UJI-S25.md).
- **Diagnosis disetujui PO 2 Jan 2027 pukul 05.35 WIB** · [Validasi produksi](UJI-S25.md#diagnosis-startup-dan-perbaikan) kini mendahului pemuatan database dan SDK. Tiga konfigurasi tidak sah keluar dengan kode 1 dalam 380–790 ms di uji lokal. Batas lima detik tetap. Lint, 80 materi, 37 tes Node, dua build dan 46 tes Bun terisolasi (5.010 pemeriksaan) lulus termasuk SIGTERM, 12 jalur migrasi, 615 pemeriksaan HTTP, dua proses dan rollback.
- **Batas S25** · Hanya Sample dan PostgreSQL 16 lokal. Bonus mati tanpa konfigurasi sah. Pengaturan Academy, publikasi dan bukti Base XP menunggu feedback wajib tetap S26–27. Lencana peristiwa S30, hadiah dan AI eksternal nonaktif. Advisori esbuild S23 tetap. [Portabilitas](PORTABILITAS.md#s25--nilai-dan-xp) belum dibuktikan.
- **S24 sudah digabung di 3987fb3** · [Draf #25](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/25) · `s24-jawaban` dari `c1c3b87`. Jawaban, posisi dan worksheet pulih setelah keluar dan masuk lagi di sesi uji lain. [Cara mencoba dan bukti](UJI-S24.md) · [API](PETA-API.md#s24--jawaban-dan-posisi) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/25/checks).
- **Hasil S24** · Aplikasi `762a792`, [server-tests](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53140991344) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53140991313) hijau. Lint, 80 materi, 35 tes Node, 43 tes Bun terisolasi, dua build, 10 jalur migrasi, 615 pemeriksaan HTTP atas 85 operasi, rollback, dua proses, dua tab dan Chromium lima lebar serta 200% lulus.
- **Batas S24** · PostgreSQL 16 dan identitas Sample di loopback. Belum menguji akun atau perangkat asli. AI eksternal mati, 103 kebutuhan tetap wajib. Peringatan ukuran build dan advisori esbuild S23 tetap. [Portabilitas PO](PORTABILITAS.md#s24--jawaban-dan-posisi) belum terbukti.
- **S23 sudah digabung di c1c3b87** · [Draf #24](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/24) · `s23-aman` dari `a87c791`. [Bukti, konfigurasi dan batas](UJI-S23.md) · [84 operasi](API-S23.md) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/24/checks). Produksi lokal menjadi bawaan start. API uji dilepas. Tidak ada komponen halaman uji tersendiri di S22. Akses materi dan moderasi dipisahkan dari pengelolaan akun.
- **Hasil S23** · Checkout bersih `0d024e4`, [server-tests](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53110937684) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53110937679) hijau. [Perbaikan audit](UJI-S23.md#tinjauan-dot-putaran-1) membatasi penolakan tanpa token dan token tidak valid sebelum menulis riwayat. Delapan jalur migrasi, 610 pemeriksaan rute termasuk HEAD, A/B, 429 dua proses dan SIGTERM lulus. Lint, dua build, 80 materi, 35 regresi Node, 42 tes Bun terisolasi dan 30 alur Chromium lulus.
- **Batas S23** · Satu advisori sedang esbuild menunggu PO, nol tinggi atau kritis terdeteksi. [Lima tes demo](UJI-S23.md#mengapa-bun-perlu-isolasi-per-berkas) berbagi keadaan tanpa isolasi sejak S22. Penyedia dan proksi asli belum diuji. Peringatan ukuran build biasa tetap. Hanya data rekaan dan loopback. AI eksternal mati, 103 kebutuhan tetap wajib. [S34/M4](PORTABILITAS.md#s23--konfigurasi-lokal) belum terbukti.
- **S22 sudah digabung** di `a87c791` · [Draf #23](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/23) · `s22-karyawan` dari `c23a121`. [Cara mencoba, bukti layar dan batas](UJI-S22.md) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/23/checks). Learning Academy mendaftarkan dan mengimpor. System Admin menyiapkan akun, mengatur peran, status dan tim. Employee baru berhasil masuk dengan penyedia uji. Nonaktif langsung menolak permintaan berikutnya tanpa mengubah progres.
- **Hasil S22** · Pada `b30268f` kedua pekerjaan CI hijau. Enam jalur migrasi, 38 tabel aplikasi dan pencatat, 594 pemeriksaan Bun, 35 regresi Node, lint, 80 materi, dua build dan Chromium lima lebar lulus. Peringatan ukuran bundel biasa tetap.
- **Batas S22** · PostgreSQL dan akun rekaan saja. AI eksternal mati, 103 kebutuhan tetap wajib. Aktivasi Firebase, uji akun baru PO, pemulihan dan [portabilitas S34/M4](PORTABILITAS.md#s22--akun-uji) belum dilakukan.
- **S21 sudah digabung** di `c23a121` · [PR #22](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/22) · `s21-akses` dari `8be3f07`. [Bukti S21 dan batasnya](UJI-S21.md) · [CI revisi terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/22/checks). Sebelumnya email luar mendapat 200 dan membuat satu Employee. Sekarang 403 tanpa baris pengguna baru. Ganti kata sandi awal dan masuk ulang wajib untuk akun Sample. Google lama tetap terikat tanpa perubahan.
- **Batas S21** · Penyedia dan identitas rekaan, PostgreSQL 16 terisolasi. Server biasa menutup login kata sandi Sample. Firebase asli, konfigurasi PO, transfer dan pemulihan belum diuji. Jangan anggap bukti ini sebagai persetujuan aktivasi. AI eksternal mati, 103 kebutuhan tetap wajib. Dot memeriksa pagar sebelum penggabungan.
- **S20 sudah digabung** di `8be3f07` · [PR #21](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/21) · `s20-database` dari `50840380c635d7409f369cfaf74703c991575caa` sesudah #20. [M3 disetujui](KEPUTUSAN.md#ringkasan-m3) 1 Jan 2027 pukul 09.35 WIB dan ditegaskan 09.38 WIB. [Panduan dan bukti](UJI-S20.md).
- **Hasil S20** · SQL lama berhenti di 0002. Tambahan 17 tabel, 9 CHECK dan 3 indeks membuat hasil dari kosong dan db:push cocok. 35 tabel + pencatat, nol migrasi tambahan, data rekaan utuh, health 200. Lint, 80 materi, 34 regresi, 2 tes Bun dan dua build lulus. Pada `f0924e9` [server-tests](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53077724367) dan [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53077724309) hijau. [CI revisi akhir](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/21/checks).
- **Batas S20** · PostgreSQL 16 terisolasi. Database asli belum diketahui, akun lama dilindungi, AI eksternal mati. Peringatan ukuran bundel biasa tetap. Login asli, uji portabilitas PO dan pemulihan S34 belum dilakukan.
- **S19 sudah digabung** di [PR #20](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/20) · `s19-periksa` dari `9cf448f`. [Uji dan bukti layar](UJI-S19.md) pada `d095881` · [CI kode lulus](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53050893040) · [CI terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/20/checks). Lint, 80 materi, 34 tes, dua build dan tiga alur demo lulus 24/24 di lima lebar, termasuk keyboard, gerak terbatas dan zoom 200%. Tiga peran, pemulihan, XP dan streak diperiksa di demo.
- **Berat, teratasi.** Home gagal terbuka ketika berkas build diganti saat pengujian. Menu kini tetap tersedia dan pengguna dapat memuat ulang setelah melihat peringatan kehilangan progres demo. Uji 404 Home dan galeri lulus. Konsol bersih pada alur normal.
- **Sedang, teratasi.** Pesan Saved tidak lagi menutupi menu bawah. Home memisahkan riwayat akses dari Saved, panel dan video bisa dicoba lagi. UI dan data rekaan memakai en-US dengan penanda Sample, judul dan bahasa sumber tetap.
- **Ringan.** Label level diselaraskan. Peringatan Vite untuk entri biasa 522,80 kB masih ada. JS awal gzip biasa 165,03 kB dan demo 184,86 kB. Galeri tidak masuk build biasa.
- **Batas S19.** Belum diuji di HP fisik, pembaca layar, akun asli atau server. Lima area parsial dan bukti fungsional tetap terbuka. Lihat [batas uji](UJI-S19.md#batas-bukti-desain-dan-fungsi).
- **[S18](sesi/A-tampilan.md#s18) sudah digabung** · `9cf448fe5dfac43ce9b8b97e7d3aba7120531315` · [PR #19](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/19), `s18-admin` dari `d6fee31`. [Kode teruji](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/f1e187487d7702c27ee8b3458d33ae13e089ff81) · [CI lulus](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53011568413) · [Uji dan gambar](UJI-S18.md). Semua 12 halaman demo berisi, Employee kembali ke Home dari semua alamat. Lint, data, 33 tes, dua build, 36 kombinasi akses, 90 pasangan grafik dan tabel serta Chromium lima lebar lulus.
- **Keputusan PO 1 Jan 2027 pukul 00.39 WIB.** Final Checkpoint B disetujui. Checkpoint C diterapkan sesuai batas tiap kartu. ST43 registri dan impor Learning Academy terpisah dari ST44 akun System Admin. Editor memerlukan tinjauan sebelum terbit. ST60–63 hanya simulasi. Antarmuka baru en-US.
- **Batas S18** · Muat ulang menghapus perubahan demo. Belum menguji akun asli, hak server atau [portabilitas akun baru](PORTABILITAS.md). Peringatan bundel masih ada.
- **S17 sudah digabung** · `d6fee31e6900db6df3f0b853a393f0e89c2efbaa` · [PR #18](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/18), `s17-ai-contoh` dari `7a8d490`. [Uji dan gambar](UJI-S17.md). Antarmuka S17 en-US sesuai keputusan PO. Regresi en-US dan delapan jawaban lulus. Empat mode contoh, riwayat per peserta, rujukan dan tutor lokal. Lint, data, 25 tes, dua build dan Chromium lima lebar lulus. P-05 tetap terbuka. Login sampai gerbang saja, server belum diuji.
- **[S16](sesi/A-tampilan.md#s16) sudah digabung** · [PR #17](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/17), `s16-community` dari `01fa580`. [Hasil dan gambar](UJI-S16.md). Diskusi dan balasan, draf dan kirim ulang, minat per peserta, suka, simpan dan laporan beralasan. Notifications dikelompokkan menurut waktu lokal, sepuluh tujuan dan jumlah lonceng diuji. Lint, data, 24 tes, dua build dan Chromium lulus.
- **Batas S16** · Simulasi lokal terpisah per peserta. Laporan tidak dikirim ke moderator. Berbagi tautan dan lampiran belum tersedia di demo. Login dan hak server belum diuji. [Portabilitas](PORTABILITAS.md) tetap terbuka. [CI hijau](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/52991804896) pada `e38fef9`, merge `7a8d490`.
- **[S15](sesi/A-tampilan.md#s15) sudah digabung** · [PR #16](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/16), `s15-my-learning` dari `498f14d`. [Bukti dan gambar](UJI-S15.md). Empat tab, streak dari tahap selesai, XP dan level dari Home, lencana dan minat per peserta. Lint, data, 14 tes, dua build dan Chromium lulus.
- **Batas S15** · Simulasi lokal saja. PATCH profil server masih menerima kolom kerja (S22). Login dan hak server belum diuji. [Portabilitas](PORTABILITAS.md) tetap terbuka.
- **[S14](sesi/A-tampilan.md#s14)** · #15 sudah digabung. [Hasil dan gambar](UJI-S14.md).
- **Uji S14** · Lint, data, dua build, 9/9 tes, Chromium ukuran utama dan Saved lintas halaman lulus. PDF rekaan, sumber eksternal tidak dibuka. JS awal demo +0,93%, peringatan bundel tetap ada. Belum diuji di HP fisik atau pembaca layar. [Kesiapan serah terima](PORTABILITAS.md) mencatat kendala Pages dan Firebase.
- **[S13](sesi/A-tampilan.md#s13)** · `s13-ruang-belajar` dari `f4fd12c` setelah #13. [PR #14](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/14) sudah digabung. [Cara mencoba, gambar dan hasil](UJI-S13.md).
- **Pemeriksaan S13** · M01 dan M02 dari peserta Baru, 60 → 80 → 100%, total tetap 200 XP. Chromium tiga lebar, lint, data, 9/9 tes dan dua build lulus. JS awal demo +0,91%. Peringatan bundel tetap ada. Progres contoh hilang saat muat ulang. HP fisik, pembaca layar, akun baru dan server produksi belum diuji.
- **[S12](sesi/A-tampilan.md#s12)** · `s12-explore` dari `6e40471` setelah #12. Katalog dengan filter di URL, detail 12 modul dan pemulihan posisi serta fokus. Respons lambat S9 sudah diuji ulang. [Gambar dan bukti uji](UJI-S12.md).
- **Pemeriksaan S12** · Lint, uji Node 6/6, data, kedua build dan Chromium 390/768/1.440 px lulus. JS awal demo +1,21%. Peringatan bundel tetap ada. Belum diuji pada HP fisik, akun baru atau pembaca layar. Periksa Actions pada PR sebelum penggabungan.
- **S11 Home** · `s11-home` dari `d0e7c9c` setelah #11. [Pratinjau tiga keadaan dan bukti](UJI-S11.md). Lint, pemeriksa data dan kedua build lulus. JS awal demo turun 1,50%. Peringatan bundel tetap ada. Chromium 390/768/1.440 px, tanpa luapan setelah pemilih dan menu disesuaikan. XP 0, 100 dan 1.250 cocok dengan Profile.
- **M2 disetujui** sesuai [OTOMASI](OTOMASI.md), S11 digabung lewat #12. HP fisik, tes lima detik dengan pengguna, pembaca layar dan uji akun baru belum dilakukan.
- **S10** di `s10-isi` dari `7a43780` setelah #10. 80/80 materi. 12 modul termasuk M01 dan M02 untuk S13, 8 diskusi, 10 notifikasi dan satu profil. [Daftar sumber](SUMBER-CONTOH.md).
- **[Uji S10](UJI-S10.md)** — Lint, kedua build, pemeriksa data dan Chromium 390/768/1.440 px lulus. Semua 82 sampul dimuat. Sepuluh FAQ memakai ikon. JS awal demo +5,66%. Peringatan bundel tetap ada. HP fisik, akun baru dan pemutaran penuh video belum diuji.
- **[Uji S9](riset/UJI-S9.md)** — Lint dan kedua build lulus, JS awal demo +136 byte gzip. Chromium 390, 768 dan 1.440 px lulus. HP fisik dan uji akun baru belum dilakukan. Di Explore respons lama bisa menimpa pencarian terbaru saat diperlambat, diperbaiki di S12.
- **[Uji S8](riset/STATUS.md#pemeriksaan-s8)** — Nilai, daftar, tautan dan 10 sampel cocok. Video belum ditonton dan kandidat tidak dijalankan.
- **S7 selesai** melalui #8. [Pilihan per kelas](riset/PILIHAN.md#cari-berdasarkan-kebutuhan) dan [bukti R4a–R4b](riset/STATUS.md#s7-r4a-dan-r4b) mencakup 22 repo A–E dan 20 F. D3 tanpa calon di [katalog 215 repo](riset/katalog.csv).
- **Uji S7** — Hitungan 42 skor, 169 berkas sumber dan 10 sampel katalog cocok. Cek lint dan build demo di Actions pada PR. Bun tidak tersedia lokal. Uji akun baru belum dilakukan. Kandidat belum diuji atau dipasang saat S7.
- **Uji S6** — 10 dari 10 sampel API cocok. Bun 1.5.0 lokal lulus lint, build biasa dan build demo, dengan peringatan bundel di atas 500 kB. Lihat pemeriksaan CI pada PR. Tidak ada perubahan aplikasi.
- S4 sudah digabung melalui #5. Penerbitan Pages belum diverifikasi di sesi ini.
- **Uji S4** — Lint, build biasa, build demo `/lead-lms/` dan `actionlint` lulus. Chromium 390/768/1.440 px membuka Home dengan gambar dan “Mode contoh” tanpa login, luapan horizontal atau permintaan API maupun autentikasi. Explore, muat ulang, pencarian keyboard, galeri, pemilih peran dan gambar cadangan lulus. Keterangan lingkungan dan peringatan bundel ada di [kartu S4](tugas/S4-pratinjau.md).
- **Riwayat S4** — Lonceng memakai ringkasan Home. Saat itu penulisan diskusi dan sebagian data admin masih 501. Bookmark demo hilang saat dimuat ulang.
- **Uji S3** — `bun run lint` dan `bun run build` lulus, peringatan JavaScript 795,65 kB. `bun run demo --host 127.0.0.1` di Chromium, 19 tujuan tanpa luapan horizontal pada 390/768/1.440 px. Klik dan keyboard, riwayat, tautan lama, pembatasan peran, pencarian dan empat keadaan lonceng lulus. Tidak ada galat konsol atau permintaan jaringan ke API asli saat uji ulang. Uji lokal memakai font cadangan, respons simulasi dan profil sementara di browser. Akun asli dan perangkat fisik belum diuji.

## Papan tugas
| Tugas | Isi | Status | Pengerja | Pull request |
|---|---|---|---|---|
| T0 | Menjalankan proyek dan mencatat kondisi awal | Selesai | Codex | #1 |
| T1 | Mode contoh tanpa login | Selesai | Codex | #1 |
| T2 | Huruf dan komponen | Selesai | Codex | #3 |
| T4 (S3) | Kerangka menu | Selesai | Codex | #4 |
| S4 | Pratinjau GitHub Pages | Selesai | Codex | #5 |
| S5 | [Katalog A dan B](tugas/S5-riset.md) | Selesai | Codex / Dot | #6 |
| S6 | [Katalog C sampai F](tugas/S6-riset.md) | Selesai | Codex / Dot | #7 |
| S7 | [Pilihan repo dan skill](sesi/A-tampilan.md#s7) | Selesai | Codex / Dot | #8 |
| S8 | [Teknik visual, kerangka dan usulan](sesi/A-tampilan.md#s8) | Selesai | Codex / Dot | #9 |
| S9 | [Galeri dan dua panduan](riset/UJI-S9.md) | Selesai | Codex | #10 |
| T3 (S10) | Isi contoh dan thumbnail | Selesai | Codex | #11 |
| T5 (S11) | Home | Selesai | Codex | #12 |
| T6 (S12) | Explore Learning dan detail modul | Selesai | Codex | #13 |
| T7 (S13) | Ruang belajar | Selesai | Codex | #14 |
| T8 (S14) | Knowledge Hub | Selesai | Codex | [#15](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/15) |
| T9 (S15) | My Learning, pencapaian dan Profile | Digabung | Codex | [#16](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/16) |
| T10 | Learning Community dan notifikasi | Digabung | Codex | [S16](UJI-S16.md) |
| T11 | AI Learning Companion | Digabung | Codex | [S17](UJI-S17.md) |
| T12 | Halaman admin dan pemeriksaan akhir | S18 dan S19 digabung | Codex | [#19](UJI-S18.md) · [#20 · s19-periksa](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/20) |
| S20 | Database dari nol | Digabung | Codex | [#21](UJI-S20.md) |
| S21 | Akses akun terdaftar | Digabung | Codex | [#22](UJI-S21.md) |
| S22 | Registri dan akun karyawan | Digabung | Codex | [#23](UJI-S22.md) |
| S23 | Pengamanan server | Digabung | Codex | [#24](UJI-S23.md) |
| S24 | Jawaban dan posisi | Digabung | Codex | [#25](UJI-S24.md) |
| S25 | Nilai dan XP | Digabung | Codex | [#26](UJI-S25.md) |
| S26 | Penyunting modul | Menunggu diperiksa | Codex | [#27](UJI-S26.md) |

Status yang dipakai: Belum, Dikerjakan, Menunggu diperiksa, Selesai.

## Menjalankan contoh
Dari folder yang berisi `package.json`, jalankan `bun install --frozen-lockfile --ignore-scripts` lalu `bun run demo`. Buka alamat Local dari Vite di lingkungan yang sama. Tidak perlu .env, server API atau login. Gunakan pilihan peran di bawah bilah atas.

Home, Explore Learning (12 modul) dan Knowledge Hub (80 materi terverifikasi) sudah terisi. Cocokkan [peta API](PETA-API.md) dengan pemanggil dan `src/demo/` bila berbeda. Lihat [Fakta](FAKTA.md) untuk masalah server dan database tahap B.

## Catatan serah terima
- 30 Des 2026 | Codex | Linux cloud, Bun 1.5.0, Node v24.24.0. Instalasi di atas berhasil (405 paket). Lint dan build lulus, peringatan bundel 784,95 kB. Chromium di 127.0.0.1 membuka Home pada 390, 768 dan 1.440 px tanpa login, permintaan /api atau luapan horizontal. Tidak ada perubahan aplikasi.
- Uji percakapan baru tanpa riwayat, baca saja — lulus untuk prompt “Melanjutkan dari akun ChatGPT lain”. S2, cabang, berkas, delapan unsur, empat keadaan, ukuran dan pemeriksaan disebut tanpa pertanyaan teknis. Akses GitHub akun Salwa sendiri belum diuji.
- Sebelum S4, build demo lokal dengan basis `/lead-lms/` sudah bisa memuat gambar utama Home pada tiga lebar.

## Riwayat
- **Uji S2** — Lint dan build lulus, peringatan JS 784,98 kB. Chromium 390/768/1.440 px lulus untuk empat tab, pemulihan, progres 50 → 100 → 50, fokus, Esc, gerak terbatas dan lebar dialog. Kontras minimum terukur 5,29:1 (#5B667A pada #F1F5F9), termasuk pemeriksaan hover tombol utama. Home, kedua katalog dan pilihan peran diuji di desktop. Versi biasa menampilkan login tanpa galeri. Google Fonts tidak terjangkau sehingga uji memakai font cadangan.
- 30 Des 2026 | Codex | L0 Linux, Bun 1.5.0 sementara di cloud. `bun install --frozen-lockfile --ignore-scripts` (405 paket), `bun run lint` dan `bun run build` berhasil. Peringatan bundel >500 kB. | Demo belum diuji | L1
- 30 Des 2026 | Codex | L1–L5. Lint setiap langkah lulus. Build L2 dan L5 berhasil dengan peringatan ukuran bundel. Uji Chromium lewat `bun run demo` lulus untuk Home, ganti peran, pencarian dan filter kedua katalog, simpan dan hapus bookmark tanpa permintaan API atau layanan Firebase. Mode biasa menampilkan login, masuk akun asli belum diuji. | Sisa T2 setelah PR #1 diperiksa.
- 30 Des 2026 | perencana | rencana dan panduan ditulis, kode aplikasi tidak diubah | semua tugas T0 sampai T12 | mulai dari `docs/SESI-1.md`
