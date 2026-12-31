# D. Rilis (S32 sampai S38)

Aturan umum sesi server ada di [B-akun-data.md](B-akun-data.md). Pada sesi berjenis **rilis**, AI menyiapkan dan memeriksa. Orang yang membuat akun, membayar, memasukkan rahasia, dan mengundang karyawan.

## S32
**Data pribadi.** Cabang `s32-privasi`.
1. Tulis `docs/DATA-PRIBADI.md`: data apa yang disimpan, untuk apa, siapa yang melihat, dan berapa lama. Isi dari skema yang sebenarnya.
2. Periksa kewajiban di UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi dari teks resminya, sertakan tautan dan pasalnya. Tandai bagian yang perlu dijawab bagian hukum perusahaan. AI tidak menyimpulkan bahwa aplikasi sudah patuh.
3. Tampilkan pemberitahuan saat masuk pertama, simpan versi dan waktu dibacanya. Teksnya draf sampai disetujui di M5.
4. Karyawan bisa mengunduh datanya sendiri. Admin memproses permintaan penghapusan dengan pratinjau dampak, lalu data pribadi disamarkan dan angka laporan tetap utuh.
5. Cocokkan tujuan, akses dan retensi dengan batas privasi P-05. Masa simpan log dan audit bisa diatur. Jangan menjalankan penghapusan otomatis sebelum lamanya disetujui.
- **Tes wajib:** unduhan tidak memuat data orang lain, dan penyamaran mencakup semua tabel yang memuat nama, email, atau tulisan bebas.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Petakan tiap kolom ke tujuan, penerima, masa simpan, bukti ekspor dan dampak penyamaran. Pisahkan hal yang masih menunggu keputusan manusia dan gunakan data rekaan selama uji.
- **Lulus bila:** tiap kolom data pribadi di skema tercatat di dokumen.

## S33
**Uji menyeluruh.** Cabang `s33-uji`.
1. Otomatiskan alur utama di browser: karyawan ditambah admin, masuk, menyelesaikan modul, lulus, admin melihat nilai, lalu karyawan dinonaktifkan dan ditolak. Pakai alat uji yang disetujui di M1. Bila tidak ada, jalankan dengan alat bawaan Codex dan tulis langkahnya supaya bisa diulang.
2. Aksesibilitas: keyboard, fokus, nama tombol, kontras 4,5:1, pembesaran 200%, dan tanpa gerak. Periksa Home, Explore, ruang belajar, evaluasi, dan pengguna admin.
3. Kecepatan: di produksi lokal dengan 1.000 materi, 95% permintaan baca di bawah 500 ms. Uji 30 pengguna bersamaan selama 5 menit tanpa galat 5xx dan tanpa XP ganda.
4. Uji keadaan buruk: database mati, jaringan lambat, sesi habis, dan dua tab.
5. Buat `docs/MATRIKS-UJI.md`: tiap aturan di `PRODUK.md`, tes yang membuktikannya, dan hasilnya. Yang belum terbukti ditulis apa adanya. Sebelum demo fungsional pertama, buktikan seluruh 103 kebutuhan di matriks privat dengan acuan asli. Pisahkan bukti statis, demo dan uji fungsional. Jangan salin isi privat ke repo publik.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Rencana M1 tidak menambah paket uji. Pakai jalur alat lingkungan sesuai langkah 1 jika tidak ada alat tambahan yang disetujui. Catat bukti per aturan, termasuk langkah pemulihan dan hasil ukur di perangkat yang benar-benar tersedia.
- **Lulus bila:** tidak ada temuan berat, dan semua aturan nilai, XP, dan akses punya tes.

## S34
**Paket pemasangan.** Cabang `s34-paket`.
1. Buat wadah aplikasi yang dibangun di GitHub Actions, berjalan bukan sebagai root, dan memeriksa `/api/health`. Jalankan dari nol: migrasi, `db:seed`, lalu server.
2. Tulis skrip cadangan dan pemulihan PostgreSQL. Uji pulihkan ke database kosong, lalu bandingkan jumlah baris dan beberapa isi pilihan.
3. Tulis `docs/OPERASI.md`: memasang, memperbarui, mundur ke versi lama, memulihkan cadangan, membuat admin pertama, dan yang dilakukan bila aplikasi mati.
4. Bandingkan 3 pilihan hosting dari halaman resmi pada hari itu: biaya, lokasi data, batas paket gratis, tidur otomatis, cadangan, dan boleh tidaknya dipakai perusahaan. Beri satu saran. Sertakan pilihan server milik perusahaan. Jangan memilih yang gratisnya melarang pemakaian komersial.
5. Tulis langkah klik M4 untuk orang awam: membuat proyek Firebase, menyiapkan metode masuk sesuai M3, menambah alamat situs, dan memasukkan tiap variabel. Sebutkan nama variabel saja, tanpa nilainya.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Susun satu latihan dari deteksi gangguan hingga pemulihan dan kembali ke versi yang cocok. Catat penanggung jawab, waktu, pemeriksaan kesehatan dan perbandingan isi rekaan. Pisahkan bukti demo Pages dari kesiapan server.
- **Lulus bila:** pemulihan cadangan benar-benar pernah berhasil, dan orang lain bisa mengikuti `OPERASI.md` tanpa bertanya.
- Tinjau [portabilitas](../PORTABILITAS.md) setelah S34 sebelum S35. Sebelum serah terima, uji checkout bersih pada lingkungan kendali PO. Periksa pemulihan dari bukti nyata.
- **Berhenti di M4.** GitHub Pages hanya untuk mode contoh, karena tidak bisa menjalankan server atau database.

## S35
**Aplikasi uji terpasang, garis K2.** Cabang `s35-uji-daring`. Bergantung pada M4.
1. Pasang di lingkungan uji yang dipilih, dengan data rekaan saja. Rahasia dimasukkan orang lewat layar penyedia, tidak lewat percakapan atau repo.
2. Jalankan migrasi dan isi awal, lalu buat admin pertama.
3. Periksa daftar K2 di alamat yang sebenarnya:
   - [ ] Email tak terdaftar ditolak.
   - [ ] Karyawan yang ditambah admin bisa masuk.
   - [ ] Satu modul selesai dan nilainya masih ada setelah aplikasi dinyalakan ulang.
   - [ ] Admin melihat nilai yang sama.
   - [ ] Karyawan yang dinonaktifkan langsung ditolak.
   - [ ] Cadangan dari lingkungan ini pernah dipulihkan ke database lain.
   - [ ] Situs hanya memakai HTTPS, mode produksi menyala, dan `AI_ENABLED` sesuai P-05.
   - [ ] Pemantau memberi tahu orang bila `/api/health` gagal.
4. Dua orang asli mencoba dari laptop dan ponsel masing-masing.
- **Lulus bila:** semua kotak dicentang dengan bukti. Bila satu saja gagal, K2 belum tercapai.
- **Berhenti di M5.**

## S36
**Uji coba tertutup.** Cabang `s36-uji-coba`. Bergantung pada M5. Uji cobanya sendiri berlangsung sekitar 2 minggu di dunia nyata, jadi automasi menunggu dan tidak perlu bertanya setiap hari.
1. Sebelum mulai: panduan peserta 1 halaman, panduan admin 2 halaman, saluran bantuan, dan 5 tugas yang diminta ke peserta.
2. Admin memasukkan peserta dan modul asli langsung di aplikasi, tidak lewat repo.
3. Ukur: berapa orang masuk, memulai, dan menyelesaikan modul, tahap tempat berhenti, waktu mengerjakan, dan galat.
4. Setelah selesai, kumpulkan masukan tanpa nama ke `docs/UJI-COBA.md`. Urutkan menurut berapa orang terdampak dan seberapa menghambat.
5. Susun daftar perbaikan S37. Masukkan yang berat dan yang disebut minimal 3 orang. Sisanya ke daftar setelah rilis.
- **Lulus bila:** minimal 10 orang mencoba, 80% yang mulai menyelesaikan satu modul tanpa dibantu, dan tidak ada kebocoran atau kehilangan data. Angka ini saran awal, pemilik boleh mengubahnya di M5.
- **Bila ada kebocoran data:** tutup akses, simpan log, beri tahu pemilik saat itu juga.

## S37
**Perbaikan.** Cabang `s37-perbaikan`. Pecah S37a, S37b, dan seterusnya bila lebih dari 8 perbaikan.
1. Kerjakan daftar dari S36, dimulai dari yang berat. Tiap galat punya tes yang gagal dulu.
2. Pasang ke lingkungan uji, lalu ulangi daftar K2 di S35.
3. Minta minimal 3 peserta yang melaporkan masalah untuk mencoba lagi.
- **Lulus bila:** tidak ada temuan berat, dan angka kelulusan S36 tercapai atau pemilik menerima sisanya secara tertulis.

## S38
**Rilis, garis K3.** Cabang `s38-rilis`. Bergantung pada M6.
1. Lingkungan produksi terpisah dari lingkungan uji, dengan database dan rahasia berbeda.
2. Cadangan otomatis harian menyala, dan satu cadangan produksi dipulihkan ke tempat uji.
3. Latihan mundur: pasang versi sebelumnya, pastikan aplikasi jalan, lalu kembali.
4. Pemantauan: aplikasi mati, galat naik, dan ruang database. Peringatan sampai ke penanggung jawab.
5. Panduan karyawan, panduan admin, dan daftar kontak selesai. Undang bertahap: 10 orang, satu departemen, lalu semua.
6. Beri tanda versi `v1.0.0` dan catat perubahan serta keterbatasannya.
- **Lulus bila:** semua syarat K3 di [TAKSONOMI.md](../riset/TAKSONOMI.md) terbukti, dan penanggung jawab menyatakan menerima.

## Setelah K3
Tidak dikerjakan otomatis. Pilih berdasarkan pemakaian nyata: AI sungguhan (P-05), unggah berkas, email, laporan untuk atasan (P-01), sertifikat, dan standar SCORM atau xAPI.
