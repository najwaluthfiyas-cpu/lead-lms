# S18 · Admin demo dalam pengerjaan

**Premis.** Dari [kartu S18](sesi/A-tampilan.md#s18), staf perlu mengetahui apa yang perlu ditangani hari ini. Employee tidak boleh masuk lewat alamat.

**Riset.** [Profil awal](https://github.com/najwaluthfiyas-cpu/lead-lms/blob/d6fee31e6900db6df3f0b853a393f0e89c2efbaa/src/demo/index.ts) merangkap System Admin. [App](https://github.com/najwaluthfiyas-cpu/lead-lms/blob/d6fee31e6900db6df3f0b853a393f0e89c2efbaa/src/App.tsx) membatasi User Management dan System Settings ke System Admin. Acuan [grafik dan tabel WAI](https://www.w3.org/WAI/tutorials/images/complex/) dan [dialog APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Smart Skill Router, AI Toolbox `961f0a07fa202d45357a98336066b88064fd9e6b`, baca saja. engineering-debug utama, web-quality dan visual-product-design pendamping v1.0.0.

**Kritik.** Pindah ruang kerja saja masih membawa hak admin. Membuka User Management kepada Academy juga akan membuka pengaturan peran. Pembuatan, penonaktifan dan impor CSV registri harus menunggu pemisahan yang disetujui di Checkpoint B. Tidak menambah izin atau layar. Provisioning dan peran milik System Admin.

**Prompt operasional.** Pakai pemilih demo untuk tiga peran terpisah. Tampilkan prioritas lalu ringkasan. Turunkan grafik dan tabel dari baris yang sama. Uji pengulangan aksi dan pemulihan dari gagal, termasuk lewat keyboard. Hanya data rekaan di memori. Antarmuka S18 en-US.

**Eksekusi dan evaluasi sementara.** Bun 1.5.0 sementara, Node 24.22.3. `bun install --frozen-lockfile --ignore-scripts` memasang 405 paket, tiga postinstall diblokir. `bun run lint` pada dasar lulus. Uji layar belum dilakukan.

**Dashboard dan laporan.** `bun run lint` dan `node --import tsx --test src/demo/admin.test.mjs` 2/2. Lewat `bun run demo --host 127.0.0.1`, Chromium mengembalikan Employee ke Home dari 11 hash admin. Academy ditolak di dua alamat sistem, System Admin ditolak di modul. Kembali setelah menjadi Employee tetap di Home. Review scores → October 2026 menghasilkan 8/14 (57%), 7/9 (78%) dan 0/0 (N/A).

**Moderasi.** Lint dan tes admin 3/3. Di Chromium 320 px, Learning Academy → Review reports → Hide Content dengan Enter lalu Esc memulihkan fokus. Confirm Hide → Mark Action Taken dan Dismiss pada komentar menghasilkan antrean kosong. View all reports menampilkan dua hasil, lebar dokumen 320 px. Antrean ini terpisah dari Community S16.

**Data modul.** Lint dan tes admin 4/4. Publikasi dua kali tetap satu modul tanpa XP tambahan. Kode ganda, opsi jawaban kembar dan evaluasi wajib tanpa soal ditolak. Data ini terpisah dari katalog peserta.

**Editor.** Lint dan Chromium 320 px. Learning Academy → Module Management → Create Module. Formulir tanpa kode lalu evaluasi Required tanpa soal memunculkan dua pesan yang sesuai. Tambah soal dan tiga jawaban. Move stage up dengan Enter, Preview module memperlihatkan urutan baru. Esc kembali ke pemicu. Save draft → Publish menghasilkan Published untuk ABC. Lebar dokumen 320 px. Pemilih tes memakai peran combobox untuk Evaluation karena teks label membungkus opsi.

**Konten dan aturan.** Lint pertama menangkap tipe materi yang bisa kosong. Setelah memberi label cadangan, lint lulus, tes admin 5/5 dan `bun src/demo/check.ts` menghasilkan 8 × 10 materi dan XP 0, 1.250 dan 100. Nama lama dari katalog dipertahankan. Tampilan inventaris dan pratinjau notifikasi hanya baca.

**Pengguna.** Lint dan tes admin 6/6. Hanya System Admin melihat data empat akun rekaan, perubahan peran ditolak. Tidak ada kata sandi. Normal tanpa koneksi laporan memberi pesan dan jalan ke dashboard. Belum ada bukti login, registri, atau penegakan hak server.

**Tinjauan putaran 1.** Dari menu, simulasi respons tertunda → 500 → Try again → kosong → Refresh memulihkan dashboard. Gagal simpan sebelumnya hanya memunculkan pesan singkat. Pesan sekarang tetap dekat Preview module. Intersepsi di browser uji mempertahankan isian setelah 500, pengulangan berhasil. Locator bidang yang sudah terisi diperiksa menurut peran textbox. Perbaikan lain mencakup pemulihan fokus filter dan penolakan permintaan data peserta dari profil staf. Lint dan tes admin 6/6. [CI sebelum perbaikan](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53009390036).
