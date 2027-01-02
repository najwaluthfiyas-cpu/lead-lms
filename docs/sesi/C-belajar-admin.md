# C. Belajar dan admin sungguhan (S24 sampai S31)

Aturan umum sesi server ada di [B-akun-data.md](B-akun-data.md).

## S24
**Jawaban tersimpan.** Cabang `s24-jawaban`.

**Masalahnya:** `completeLearningStage` di `src/db/learning-repository.ts` hanya mencatat `hasActivityResponse`. Isi jawabannya dibuang. Tahap aktivitas juga bisa ditandai selesai tanpa jawaban.
1. Tabel baru `activity_responses`: pengguna, modul, tahap, jawaban JSON, nilai bila ada, percobaan ke berapa, dan waktu. Batasi ukuran jawaban 20 kB.
2. Validasi jawaban menurut jenis aktivitas di server. Jenis yang punya jawaban benar dinilai di server, dan kuncinya tidak pernah dikirim ke browser sebelum dijawab.
3. Tahap aktivitas wajib tidak bisa selesai tanpa jawaban yang sah.
4. Simpan posisi terakhir supaya karyawan melanjutkan di tahap yang sama. Simpan draf worksheet. Bedakan draf dan kiriman, uji syarat None, Optional dan Required serta kirim ulang setelah gangguan.
5. Penyelesaian tahap berjalan dalam satu transaksi dengan penguncian baris progres.
- Uji batas byte UTF-8 dan kunci jawaban, balasan hilang dibanding percobaan baru, serta dua proses yang menulis progres yang sama. Bandingkan posisi dari sesi kedua.
- **Tes wajib:** jawaban kosong, terlalu besar, jenis salah, tahap terkunci, tombol ditekan dua kali, dan dua tab bersamaan.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Cocokkan status draf dan terkirim S13 dengan hasil baca ulang. Dua pengiriman yang sama harus menghasilkan satu penyelesaian dan satu posisi lanjutan yang konsisten.
- **Lulus bila:** setelah keluar dan masuk lagi dari perangkat lain, jawaban dan posisi masih ada.

## S25
**Nilai, XP, level, dan streak.** Cabang `s25-xp`.

**Masalahnya:** `submitEvaluationAttempt` menandai setiap percobaan `isQualifyingForStreak: true`, juga saat gagal. Level juga belum dihitung dari XP.
1. Evaluasi hanya dihitung untuk streak saat lulus. Tahap yang selesai tetap dihitung. Jangan mengubah riwayat lama tanpa izin.
2. Isi tabel `levels` lewat `db:seed` sesuai `PRODUK.md`, dengan P-03 yang telah disetujui. Level dihitung dari jumlah `xp_transactions`, tidak disimpan ganda.
3. XP modul hanya sekali, dijaga oleh `idempotencyKey` yang unik di database. Uji tier 50/100/150 dan nol XP di luar pembelajaran. Uji [Bonus XP](../KEPUTUSAN.md#s25--keputusan-produk-1-jan-2027-2342-wib) per aktivitas dan worksheet opsional, mati secara bawaan. Uji aturan hilang, rusak, nonaktif, wajib, draf, dua proses, pengulangan dan pembatalan transaksi. Pisahkan XP baru dari total terdahulu.
4. Minggu memakai ISO dan zona waktu `Asia/Jakarta`, disimpan di satu tempat. Bila zona waktu perusahaan berbeda, cukup ganti satu nilai.
5. Batas lulus diambil dari modul. Riwayat semua percobaan tersimpan, dan nilai terbaik yang ditampilkan.
6. Penyimpanan percobaan, progres, XP, dan penyelesaian berjalan dalam satu transaksi.
- **Tes wajib:** gagal, lulus, mengulang setelah lulus, dua kiriman bersamaan, tepat di batas nilai, batas tiap level kurang satu dan pas, serta Minggu 23.59 dan Senin 00.01 WIB.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Pakai satu kumpulan kasus batas untuk layar peserta dan laporan. Cocokkan transaksi unik dengan jumlah XP setelah pengulangan dan dua kiriman bersamaan.
- Tahan ambang notifikasi streak. S25 membuktikan syarat aktif saat ini. Kontrak false untuk feedback wajib masih harus ditangani di S26–27.
- Periksa tujuan Senin 00.01 WIB sesudah Minggu 23.59, tahun ISO dan jeda tanpa menulis ulang riwayat. Cocokkan enam tonggak XP terpisah dari lencana peristiwa.
- **Lulus bila:** semua angka di Home, My Learning, Profile, dan admin berasal dari fungsi yang sama.

## S26
- Catat sumber, hak dan pilihan izin unduh per versi terbit. Tolak bila hak belum jelas. Izin unduh bawaan mati.
- Uji revisi saat simpan, tinjau dan terbit, terbit ulang setelah peran penerbit berubah serta dua jalur migrasi P-02 dengan riwayat lama.
**Penyunting modul.** Cabang `s26-penyunting`. Memakai rancangan S18.
- S29 · Bandingkan hasil dalam periode WIB, ikat kesalahan soal ke edisi saat usaha, dan uji pencabutan tim langsung pada API. Boleh dipecah S26a (isi tahap) dan S26b (soal, pratinjau, terbitkan).

**Masalahnya:** isi tahap baru berupa teks di `contentBody`.
- Sediakan pengaturan Academy per aktivitas dan worksheet opsional untuk kelayakan bonus, kriteria selesai dan nominal positif tanpa nilai bawaan. Jaga kunci aktivitas saat menyunting. Uji validasi, hak terbit dan pemisahan draf. Terapkan pilihan feedback wajib atau opsional termasuk penggantian batas false pada skema lama.
1. Isi tahap berupa susunan blok di JSON tervalidasi: teks, gambar, video, dokumen, catatan penting, dan aktivitas. `contentBody` lama tetap terbaca sebagai satu blok teks.
2. Video dan dokumen memakai tautan `https` dari daftar situs yang diizinkan. **Unggah berkas ditunda** sampai tempat penyimpanan diputuskan di M4. Catat keterbatasan ini di layar.
3. Teks kaya dibersihkan di server. Jangan menampilkan HTML mentah.
4. Soal: tambah, urutkan, pembahasan, dan tandai jawaban benar. Kunci hanya dikirim ke Learning Academy.
5. Simpan otomatis sebagai draf. Wajibkan tinjauan Learning Academy dan periksa hak materi. Konfigurasi feedback pada pratinjau tidak mengubah progres. Terbitkan hanya bila modul punya tujuan, minimal satu tahap wajib, dan soal bila evaluasi wajib.
6. Mengubah modul terbit yang sudah dikerjakan orang tidak boleh menghilangkan jawaban atau membatalkan kelulusan. Tampilkan peringatan dampaknya.
- **Tes wajib:** skrip berbahaya di teks, tautan `javascript:`, situs di luar daftar, menerbitkan modul tak lengkap, dan dua admin menyunting bersamaan.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Bandingkan pratinjau editor dan tampilan peserta pada blok lama dan baru. Jika terbit gagal, pastikan draf dapat dilanjutkan tanpa kehilangan urutan atau isi.
- **Lulus bila:** orang yang bukan programmer bisa membuat modul 5 tahap dengan video dan 5 soal tanpa menulis kode.

## S27
- Verifikasi pergantian akun saat pemulihan, pencarian yang terlambat dan pemisahan berkas pengembangan di hasil build.
**Alur belajar sungguhan.** Cabang `s27-sambung-belajar`.
- Buktikan Base XP baru masuk setelah feedback wajib terkirim dan tetap bisa masuk tanpa feedback opsional. Uji bonus dari modul yang benar-benar diterbitkan Academy, kiriman ulang dan riwayat lintas sesi.
1. Sambungkan Home, Explore, ruang belajar, My Learning, Profile, dan pencarian ke server asli. Bersihkan sisa data tiruan yang tertulis langsung di halaman.
2. Buat tes kontrak: balasan server dan balasan mode contoh diperiksa dengan skema yang sama.
3. Buat perintah `dev:local` yang menyalakan aplikasi dengan database percobaan, 1 admin, 3 karyawan rekaan, dan modul contoh. Pintu masuk percobaannya hanya ada di berkas pengembangan yang tidak ikut ke produksi.
4. Uji alur utama lewat browser: masuk, pilih modul, selesaikan, lulus evaluasi, lalu XP dan status berubah. Uji umpan balik aktivitas dan worksheet, serta feedback akhir wajib dan opsional sesuai konfigurasi. Cocokkan ledger dengan Home dan My Learning.
5. Tangani sesi habis dan jaringan putus tanpa kehilangan jawaban yang sedang diketik.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Jalankan ulang contoh gagal lalu lulus dari S13 dengan data rekaan di database percobaan. Bandingkan hasil mode contoh, server dan tampilan sesudah masuk ulang.
- **Lulus bila:** alur 1 di `PRODUK.md` berjalan dengan database, bertahan setelah server dinyalakan ulang, dan versi produksi tidak memuat berkas `src/demo/` atau pintu percobaan.

## S28
- Penajaman S28 · Pisahkan revisi draf dari hak terbit, uji pencarian literal lintas halaman dengan urutan unik, dan kunci target saat moderasi serta penghapusan sendiri.
- Tegakkan izin lihat dan unduh di server termasuk alamat langsung. Tanpa sumber, hak jelas dan izin unduh aktif Academy pada versi terbit, tolak unduhan termasuk materi lama. Lihat [keputusan S26](../KEPUTUSAN.md).
**Knowledge Hub dan Community sungguhan.** Cabang `s28-sambung-isi`.
1. Sambungkan Knowledge Hub, Knowledge Management, Community, dan moderasi ke server asli.
2. E-book ditambahkan sebagai jenis materi lewat `db:seed`. Perbarui validasi yang masih menganggap ada 7 jenis.
3. Pencarian dan halaman lanjutan dikerjakan di server dengan indeks. Uji dengan 1.000 materi rekaan.
4. Tulisan yang disembunyikan moderator tidak muncul di daftar, pencarian, atau tautan langsung.
5. Karyawan bisa mengubah dan menghapus tulisannya sendiri. Moderator menulis alasan.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Ulangi pencarian cepat S14 pada beberapa halaman hasil. Cek bahwa balasan lama tidak menimpa kata terakhir dan moderasi berlaku pada setiap jalur baca.
- **Lulus bila:** alur 2 di `PRODUK.md` berjalan dengan database, dan laporan yang ditangani tercatat di audit. Buktikan akses terbaru terpisah dari Saved, izin unduh, kegagalan pratinjau dan pemulihan. Bedakan tanda terima demo dari tindak lanjut moderator.

## S29
**Pemantauan dan laporan.** Cabang `s29-laporan`. Memakai rancangan S18.
- S29 · Bandingkan hasil dalam periode WIB, ikat kesalahan soal ke edisi saat usaha, dan uji pencabutan tim langsung pada API.
- Cocokkan nilai terbaik, seluruh usaha, Base XP, Bonus XP dan total transaksi dengan sumber S25 termasuk sesudah pengulangan.
1. Halaman Evaluasi: nilai per modul, tingkat lulus, dan soal yang paling sering salah.
2. Pemantauan: siapa belum mulai, sedang belajar, atau selesai, dengan filter departemen, modul, dan tanggal.
3. Detail karyawan: modul, tahap, nilai terbaik, riwayat percobaan, dan XP. **Inilah syarat K2 "admin bisa melihatnya".**
4. Analitik: jumlah aktif mingguan, tingkat penyelesaian, dan tahap tempat orang berhenti. Tulis rumus tiap angka di layar.
5. Unduh CSV dengan sel yang aman dari rumus. Setiap unduhan tercatat di audit.
6. Isi worksheet milik peserta lain hanya dapat ditinjau Learning Academy sesuai kewenangan. Jangan tampilkan dalam daftar umum. Batasi laporan Learning Academy sesuai kewenangan. Uji Supervisor hanya untuk tim yang ditugaskan. System Admin tidak otomatis dapat analitik lintas organisasi. Catat penyebut dan batas distribusi yang disetujui.
- **Tes wajib:** angka laporan dibandingkan dengan data rekaan yang jawabannya sudah dihitung tangan. Tolak Employee tanpa izin serta permintaan di luar tim yang ditugaskan.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Cocokkan ringkasan, tabel, detail dan CSV dengan filter serta periode yang identik. Uji kelompok kosong dan pastikan tidak ada pembagian dengan nol.
- **Lulus bila:** karyawan rekaan lulus satu modul, lalu admin melihat nilai yang sama tanpa memuat ulang server.

## S30
**Notifikasi dan pencapaian.** Cabang `s30-notifikasi`.
- Pisahkan tonggak level XP dari pencapaian peristiwa, lencana dan riwayat. Tunggu keputusan ambang notifikasi streak serta kebijakan penghargaan. Jangan mengaktifkan hadiah otomatis.
1. Notifikasi dalam aplikasi untuk modul baru, balasan, pencapaian, dan pengingat modul yang berhenti sesuai kebijakan. Tujuh hari hanya contoh pengujian. Jadwal dan kanal menunggu keputusan. Tiap jenis bisa dimatikan lewat `notification_preferences`.
2. Pencapaian dihitung dari `criteriaConfig` di server dan diberikan sekali. Mulai dengan 6 pencapaian sederhana. Tidak ada papan peringkat (K-05).
3. Pengingat dijalankan oleh satu perintah terjadwal yang aman bila dijalankan dua kali.
4. Email ditunda, karena perlu layanan dan biaya. Sembunyikan pilihan email yang belum berfungsi. Pembukaan email tidak mengubah status dibaca di LMS.
5. Penghargaan seperti voucher hanya dicatat sebagai "diajukan" dan "diberikan" oleh admin. Tidak ada pemberian otomatis.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Gunakan kejadian rekaan yang sama dua kali. Cocokkan daftar, lonceng dan lencana dengan catatan server untuk penerima yang benar dan saat preferensi mati.
- **Lulus bila:** satu kejadian menghasilkan satu notifikasi, dan notifikasi milik orang lain tidak bisa dibaca.

## S31
**Saklar AI.** Cabang `s31-ai`. Saat diizinkan, bandingkan [frontend S16](https://github.com/najwaluthfiyas-cpu/lead-lms/tree/7a8d4902d9c817e96bda6ea641f8c2bf8da65c06/src/components) dengan S17–19. Pertahankan bagian fungsional yang masih benar dan tambahkan keadaan mati, tanpa sumber dan gagal. Gunakan penjawab tiruan untuk tes.
1. `AI_ENABLED` bawaannya `false`. Bila mati, menu AI menampilkan keadaan "belum diaktifkan" dari S17, dan server menolak sebelum menghubungi penyedia.
2. Bila diizinkan, uji batas per orang dan seluruh aplikasi. Gunakan 20 pesan per hari sebagai contoh uji sampai kebijakan diputuskan. Angkanya bisa diatur, dan hitungannya disimpan di database.
3. AI hanya menerima materi terbit yang boleh dibuka pengguna itu, tanpa nama, email, atau nilai. Isi materi diperlakukan sebagai data, bukan perintah.
4. Jawaban menampilkan sumber. Bila tidak ada sumber, AI mengatakan tidak menemukannya.
- **Tes wajib:** semua tes memakai penjawab tiruan, tidak pernah memanggil penyedia langsung.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Pertahankan keputusan F1. Gunakan penghitung pada penjawab tiruan untuk membuktikan nol panggilan saat mati. Uji keadaan tanpa sumber hanya dengan materi rekaan.
- **Lulus bila:** dengan saklar mati tidak ada satu pun permintaan ke layanan AI, dan aplikasi lain tetap normal.
- **Jangan** menyalakan AI selama P-05 belum dijawab "boleh". K2 dan K3 bisa dicapai tanpa AI.
