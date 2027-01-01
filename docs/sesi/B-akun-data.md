# B. Akun dan data (S20 sampai S23)

Mulai tahap ini `server.ts`, `src/db/`, `src/middleware/`, dan `drizzle/` boleh diubah.

**Aturan semua sesi server (S20 sampai S37)**
- Pakai database percobaan di komputer kerja atau di GitHub Actions. Jangan menyambung ke database sungguhan, dan jangan meminta kata sandinya.
- Migrasi hanya menambah berkas baru di `drizzle/`. Jangan menghapus tabel, kolom, atau data. Bila perlu, berhenti dan bertanya.
- Tes memakai `bun test` bawaan, jadi tidak perlu paket baru. Tes dibuat dulu dan harus gagal pada kode lama, baru kodenya diperbaiki.
- Hak akses diperiksa di server untuk setiap alamat, bukan hanya disembunyikan di layar.
- Mode contoh harus tetap jalan. Bila bentuk balasan berubah, ubah `src/shared/types.ts`, server, dan `src/demo/` bersamaan.
- **Lulus umum:** lint, build, build demo, semua tes, dan migrasi dari database kosong berhasil di GitHub Actions.

## S20
**Database dari nol dan tes otomatis.** Cabang `s20-database`. Bergantung pada [persetujuan M3](../KEPUTUSAN.md#ringkasan-m3). Catat status database tanpa meminta akses. Cocokkan ulang skema saat sesi dimulai.

**Masalahnya:** skema punya 35 tabel, tetapi migrasi hanya membuat 18. `drizzle/0002_core_learning_experience.sql` mengubah `learning_modules` yang tidak pernah dibuat, jadi pemasangan baru gagal.
1. Buat `drizzle/0000_baseline.sql` berisi tabel yang belum pernah dibuat, dalam bentuk **sebelum** 0002, memakai `CREATE TABLE IF NOT EXISTS`. Urutkan sesuai ketergantungan.
2. Jangan mengubah berkas 0001 sampai 0006, karena mungkin sudah pernah dijalankan di database teman pemilik.
3. Tulis `src/db/migrate.ts` yang menjalankan berkas berurutan, sekali saja, masing-masing dalam transaksi, dan mencatatnya di tabel `schema_migrations`. Tambahkan skrip `db:migrate` dan `db:seed`.
4. Bandingkan hasil akhirnya dengan `src/db/schema.ts`: jumlah tabel, kolom, tipe, kunci, dan indeks. Sisa perbedaan masuk `0007_...sql`.
5. Tes dua keadaan: database kosong, dan database yang dibuat langsung dari skema lama dengan `db:push` berisi data rekaan.
6. Pisahkan pembuatan `app` dari `listen` di `server.ts` supaya bisa diuji. Pemeriksa token diganti oleh tes lewat parameter kode, **bukan** lewat variabel lingkungan, karena saklar seperti itu bisa membuka pintu di produksi.
7. Tambah pekerjaan `server-tests` di GitHub Actions dengan layanan PostgreSQL. Jangan mengubah pekerjaan penerbitan demo.
- Bandingkan katalog PostgreSQL dengan hasil langsung `db:push` sebelum migrasi, termasuk nilai bawaan dan CHECK. Uji skema menyimpang dan pengulangan lewat skrip pengguna.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Bandingkan hasil akhir dua jalur awal dalam satu daftar selisih skema. Catat jumlah baris rekaan sebelum dan sesudah pengulangan migrasi untuk bukti pemulihan S34.
- **Lulus bila:** database kosong menjadi 35 tabel ditambah tabel pencatat, menjalankan migrasi dua kali tidak berubah apa pun, data rekaan tidak hilang, dan `/api/health` menjawab 200.
- **Bila M3 menjawab sudah ada database berisi data:** jangan menjalankan apa pun di sana. Siapkan langkah pencadangan untuk S34.

## S21
**Hanya karyawan terdaftar yang bisa masuk.** Cabang `s21-akses`.

**Masalahnya:** `syncAuthenticatedUser` di `src/db/repository.ts` membuat akun Employee untuk siapa pun yang masuk dengan email Google terverifikasi.

**Kondisi awal yang perlu direkonsiliasi dengan keputusan teknis M3:** akun dengan `uid` berawalan `pending:` akan diikat saat pemilik email itu masuk pertama kali. Uji jalur akun lama dan akun awal secara terpisah. Pemberian akses tidak boleh melewati pemeriksaan status atau penggantian kata sandi awal.
1. Hapus pembuatan akun otomatis. Yang boleh masuk hanya akun terdaftar, akun `pending:` dengan email terverifikasi yang sama, dan `INITIAL_ADMIN_EMAIL`.
2. Admin pertama hanya boleh dibuat bila belum ada `system_admin` aktif.
3. Email tak terdaftar mendapat 403 dengan kode `NOT_INVITED`. Akun nonaktif mendapat `ACCOUNT_INACTIVE`. Keduanya tidak membocorkan apakah email orang lain terdaftar.
4. Buat layar yang ramah untuk kedua keadaan itu, dengan tombol keluar dan pesan "hubungi admin".
5. Catat penolakan di audit dengan email disamarkan, dan jangan membuat baris pengguna.
- Uji persaingan pengikatan identitas dan admin awal dalam transaksi. Pisahkan Google lama dari kata sandi awal. Buktikan sesi lama tetap tertolak dan migrasi dari katalog serta pencatat S20 menjaga semua baris.
- **Tes wajib:** email tak terdaftar, email belum terverifikasi, akun `pending:`, akun aktif, akun nonaktif, token palsu, token kedaluwarsa, dan admin pertama kedua kali.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Pakai matriks status akun dan hasil yang diharapkan. Bandingkan jumlah akun sebelum dan sesudah tiap penolakan. Rekam kode hasil saja dalam bukti PR.
- **Lulus bila:** semua tes benar, dan tidak ada baris baru di `users` setelah penolakan.
- **P-04 sudah diputuskan.** Uji login email dan kewajiban mengganti kata sandi awal unik sebelum membuka LMS. Ikuti persetujuan teknis M3. Jangan menetapkan mekanisme distribusi atau pemulihan sendiri.

## S22
**Admin mengelola karyawan.** Cabang `s22-karyawan`. Memakai rancangan S18.
1. Learning Academy menangani registri dan impor. Hanya System Admin yang menyiapkan akun, mengubah peran dan mengaktifkan atau menonaktifkan akses.
2. Pisahkan entri registri dari akun siap masuk. Cocokkan penanganan `pending:` lama dengan S21. Email diseragamkan ke huruf kecil.
3. Menonaktifkan langsung memutus akses pada permintaan berikutnya. Riwayat belajar tetap ada. Tidak ada tombol hapus permanen di sini.
4. Admin tidak bisa menonaktifkan diri sendiri atau `system_admin` aktif yang terakhir. Periksa ini dalam transaksi.
5. Untuk impor registri, cocokkan kolom dengan contoh S18 `employee_id,full_name,email`. Konfirmasi pemetaan kolom dan batas impor saat menyiapkan sesi. Gunakan 500 baris dan 1 MB sebagai kasus uji. Tampilkan pratinjau, tolak galat per baris, lalu simpan semua atau tidak sama sekali. Impor tidak mengubah peran atau menyiapkan akun.
6. `PATCH /api/profile` tidak lagi menerima `department` dan `jobTitle` dari karyawan. Halaman Profile menampilkannya sebagai bacaan.
7. Periksa batas izin Supervisor pada Employee. Uji penugasan dan pencabutan tanpa menambah peran.
- Batas uji S22 mengikuti tiga kolom S18, 500 baris data dan 1.000.000 byte. Validasi ulang pilihan di server. Samakan urutan kunci dengan bootstrap S21 dan uji perubahan peran serentak.
- **Tes wajib:** Employee ditolak untuk registri, Employee dan Learning Academy ditolak untuk pemberian akun dan peran, email ganda, dua admin terakhir dinonaktifkan bersamaan, CSV dengan baris salah, dan sel yang berawalan `=`, `+`, `-`, atau `@`.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Gunakan ulang contoh pratinjau S18. Cocokkan nomor baris gagal dengan berkas rekaan dan pastikan tidak ada penulisan parsial atau perubahan riwayat belajar.
- **Lulus bila:** orang yang baru ditambah bisa masuk, dan orang yang dinonaktifkan langsung ditolak.

## S23
**Server aman dan siap produksi.** Cabang `s23-aman`.
1. `bun run start` harus berjalan dalam mode produksi. Sekarang `server.ts` jatuh ke mode Vite bila `NODE_ENV` kosong. Server menolak menyala bila variabel wajib kosong, dan menyebut namanya tanpa nilainya.
2. Alamat `/api/admin/system-test-records` dan halaman ujinya tidak tersedia di produksi.
3. Buat daftar semua alamat API beserta peran yang boleh. Tes otomatis memeriksa tiap alamat tanpa token, dengan ketiga peran, serta Employee dengan dan tanpa izin tim. Pastikan jalur operasional terkunci.
4. Periksa kepemilikan: karyawan A tidak bisa membuka atau mengubah percakapan, progres, tulisan, dan notifikasi milik karyawan B dengan mengganti `id`.
5. Batasi permintaan per pengguna untuk alamat yang menulis dan per alamat jaringan untuk percobaan masuk. Balas 429 dengan waktu tunggu.
6. Pasang header keamanan, termasuk CSP yang mengizinkan Firebase dan sumber video yang dipakai. Uji masuk dan video sesudahnya.
7. Pesan galat ke pengguna umum saja. Log memakai nomor permintaan dan tidak memuat token, isi jawaban, atau email lengkap.
8. Jalankan pemeriksa paket rentan dan pemindai rahasia pilihan S7. Bila belum ada yang disetujui, pakai `bun audit` dan pencarian pola.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Petakan peran dan kepemilikan per rute. Uji konsistensi batas permintaan saat proses berbeda menangani pengguna sama. Tanpa izin alat baru gunakan jalur bawaan langkah 8. Simpan ringkasan hasil tanpa nilai sensitif.
- Cocokkan daftar dengan method dan pola URL terdaftar di Express. Periksa penolakan sebelum input ditafsirkan oleh handler, pembatasan bersama pada dua proses, serta SIGTERM ketika masih ada permintaan aktif.
- **Lulus bila:** semua baris daftar alamat punya tes, tidak ada celah berat atau kritis terbuka, dan server berhenti dengan rapi saat menerima `SIGTERM`.
- **Jangan** menonaktifkan pemeriksaan supaya tes lulus.
