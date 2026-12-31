# A. Riset dan tampilan (S7 sampai S19)

**Berlaku untuk S10 sampai S19:** data contoh saja, lewat `src/demo/`. Jangan menyentuh `server.ts`, `src/db/`, `src/middleware/`, atau `drizzle/`. Bentuk balasan contoh harus sama dengan tipe di `src/shared/types.ts`, karena halaman yang sama nanti memakai server asli.

**Lulus umum tiap halaman:** `bun run lint` dan `bun run build` berhasil. Rapi pada 390, 768, dan 1.440 px. Bisa dipakai dengan keyboard. Punya empat keadaan: memuat, berisi, kosong, dan gagal. Tidak ada balasan 501 untuk tombol yang terlihat. Alur sesi sebelumnya masih jalan.

**Baca dulu:** `DESAIN.md` bagian halaman itu, `PRODUK.md`, `GAYA-KODE.md`, dan barisnya di `PETA-API.md`.

## S7
**Pilihan repo dan skill.** Cabang `riset-s7`.
1. Kerjakan R4a dan R4b di [PANDUAN.md](../riset/PANDUAN.md) dengan aturan [CARA-MEMILIH.md](../riset/CARA-MEMILIH.md).
2. Dahulukan kelas yang dipakai sesi terdekat: B1, B2, B4, C1, F2. Lalu C2, C3, D1, D2, E1, E2 untuk sesi server.
3. Untuk tiap kelas tulis satu pilihan utama, satu cadangan, dan "buat sendiri" bila itu lebih sederhana.
- **Lulus bila:** tiap pilihan punya lisensi, tanggal rilis terakhir, dan tautan berkas yang benar-benar dibaca. Yang tidak dibaca ditandai.
- **Jangan** menyalin kode atau memasang apa pun, karena persetujuannya baru di M1.

## S8
**Teknik visual, kerangka, dan daftar usulan.** Cabang `riset-s8`.
1. Kerjakan R4c, R5, dan R6 di [panduan riset](../riset/PANDUAN.md). Bedakan bukti dari sumber dengan pengukuran setelah izin, lalu cocokkan [pilihan M1](../riset/USULAN-M1.md) dengan nilai dan gerbang.
2. Buat daftar M1 di `docs/riset/USULAN-M1.md`: maksimal 12 barang, diurutkan dari yang paling berguna untuk S10 sampai S14. Kolomnya nama, guna, dipakai di sesi mana, lisensi, ukuran, risiko, dan saran.
3. Perbarui bagian sesi S11 sampai S34 yang terpengaruh, mengikuti aturan di [PETA-SESI.md](../PETA-SESI.md#memperbarui-rencana-tanpa-kembali-ke-claude).
- **Lulus bila:** pemilik bisa menjawab daftar itu dengan "ya semua" atau menyebut nomornya, tanpa membaca katalog.
- **Berhenti di M1.**

## S9
Bandingkan setiap pasangan dengan data sama dan catat ukuran per contoh. Ukur juga berkas awal sebelum dan sesudah pada kedua mode.
**Skill terpasang dan Galeri teknik.** Cabang `s9-tanam`. Bergantung pada jawaban M1.
1. Pasang hanya barang yang disebut pemilik. Satu barang, satu commit, supaya mudah dibatalkan.
2. Skill masuk ke `.agents/skills/` dengan sumber, versi, dan lisensi. Baca seluruh isinya dulu. Tolak skill yang menyuruh mengunduh skrip, membaca rahasia, atau mengirim data.
3. Buat Galeri teknik di mode contoh, berdampingan dengan Galeri komponen. Tiap teknik menampilkan kegunaannya, versi tanpa gerak, dan halaman yang akan memakainya.
4. Hormati `prefers-reduced-motion`. Gerak hiasan yang lebih dari 5 detik bisa dijeda.
- **Lulus bila:** berkas JavaScript utama tidak bertambah lebih dari 50 kB gzip, dan versi biasa tidak memuat galeri.
- Bila M1 dijawab "lewati", tandai S9 dilewati dan lanjut ke S10. Sesi lain tidak boleh bergantung pada paket S9.

## S10
**Isi contoh.** Cabang `s10-isi`. Ikuti T3 di `RENCANA.md`, `KONTEN-CONTOH.md`, dan skill `cari-sumber-belajar`.
1. Mulai dari FAQ. Hitung hanya entri bersumber di [daftar pemeriksaan](../SUMBER-CONTOH.md), bukan tujuh kartu awal tanpa tautan. Isi minimal 10 materi untuk tiap jenis dari 8 jenis Knowledge Hub, dengan tautan yang benar-benar dibuka hari itu.
2. Tambah 12 modul (6 per kategori, mencakup L1 sampai L4 dan tiga cara belajar), 8 diskusi, 10 notifikasi, dan 1 profil rekaan.
3. Dua modul dibuat lengkap: isi tiap tahap, minimal 5 soal evaluasi, dan 4 jenis aktivitas. Modul inilah yang dipakai S13.
4. Gambar: pakai thumbnail resmi yang boleh ditampilkan atau sampul buatan sendiri dengan token warna. Catat sumber dan lisensi di `SUMBER-CONTOH.md`.
- **Lulus bila:** ada skrip pemeriksa jumlah per jenis dan `id` ganda, serta tidak ada gambar rusak.
- **Jangan** memakai materi bajakan, nama orang asli, atau berkas Drive pribadi, karena repo dan demonya publik.

## S11
**Home.** Cabang `s11-home`. Tugas T5. Halaman ini menjadi contoh gaya untuk semua halaman lain.
1. Urutan isi: sapaan singkat, kartu "Lanjutkan belajar" dengan satu tombol utama, target minggu ini, rekomendasi dengan alasannya, konten baru, pencapaian terdekat.
2. Buat tiga keadaan pengguna di mode contoh: baru, sedang belajar, dan semua modul selesai.
3. Pakai paling banyak dua teknik dari Galeri teknik. M1 terbatas pada galeri, jadi S11 memakai nol efek.
4. Uji lewat pemilih keadaan di Home. Hitung XP dari modul selesai dan cocokkan dengan Profile, Explore dan detail M01/M02.
5. Pada kedua ukuran, ukur batas tombol untuk ketiga keadaan dan buka tujuannya. Pisahkan katalog kosong dari pengguna yang menuntaskan semua modul.
- [Catatan S8](../riset/HASIL-VISUAL.md#lima-calon-galeri) · Bandingkan ringkasan dengan angka tanpa gerak. Bila dipilih sesudah galeri, T03 harus memakai jumlah selesai dan total yang sama dengan teks. Uji juga total kosong. Maksimal satu efek bergerak pada layar.
- **Lulus bila:** tindakan berikutnya terlihat tanpa menggulir pada 390×844 dan 1.440×900, serta angka XP sama dengan halaman lain.
- **Berhenti di M2.** Bila pemilik minta perubahan, perbaiki di `s11b-home` sebelum S12.

## S12
**Explore dan detail modul.** Cabang `s12-explore`. Tugas T6.
1. Pencarian, filter kategori, level, durasi, cara belajar, dan urutan. Filter tersimpan di alamat halaman supaya bisa dibagikan.
2. Detail modul: tujuan, daftar tahap dengan kunci, syarat worksheet dan evaluasi, XP, waktu, dan satu tombol utama yang berubah menjadi Mulai, Lanjutkan, atau Ulas.
- [Catatan S8](../riset/HASIL-VISUAL.md#lima-calon-galeri) · Bila dipilih, uji I03 dengan label panjang dan opsi Semua. V02, V11 dan V12 hanya alternatif pada sampul. Ulangi alur tanpa efek. Kembali dari detail harus memulihkan kata kunci, posisi dan fokus kartu, termasuk setelah pencarian cepat.
- Uji tautan tempel, respons pencarian terbalik dan kembali dari masing-masing status. Periksa juga sepuluh kartu di luar M01/M02 agar tidak berakhir di halaman gagal.
- **Lulus bila:** filter bisa digabung, dihapus satu per satu atau sekaligus, dan bertahan setelah tombol kembali.

## S13
**Ruang belajar.** Cabang `s13-ruang-belajar`. Tugas T7. Pecah menjadi S13a (isi dan navigasi) dan S13b (aktivitas dan evaluasi) bila perlu.
1. Isi di tengah, daftar tahap di samping, dan di ponsel daftar tahap menjadi laci.
2. Dukung bacaan, video, knowledge check, matching, sequencing, dan scenario. Matching dan sequencing wajib bisa tanpa menyeret, misalnya dengan tombol naik dan turun.
3. Terapkan kunci Sequential, Guided Flexible, dan Hybrid dengan alasan terkunci yang bisa dibaca.
4. Evaluasi menampilkan nilai, batas lulus, pembahasan setelah dikirim, dan tombol mencoba lagi.
5. Layar selesai menampilkan XP yang didapat dan langkah berikutnya.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Uji urutan yang sama dengan keyboard, termasuk pemulihan fokus setelah laci ditutup. Bedakan draf, jawaban terkirim dan percobaan gagal. Hindari efek galeri di ruang belajar dan kuis.
- S13a · Uji akses lewat permintaan demo langsung, termasuk lompatan, jawaban tidak lengkap dan pengiriman ganda. Hitung progres dari tahap yang selesai per peserta.
- S13b · Hubungkan pemutar contoh ke jalur authFetch, cek video lokal dan bandingkan XP dengan Home, Profile dan daftar modul. Pertahankan pemutar serta penilaian server di mode biasa.
- **Lulus bila:** dua modul lengkap dari S10 selesai dari awal sampai akhir, gagal lalu lulus evaluasi bekerja, dan mengulang tidak menambah XP.

## S14
**Knowledge Hub.** Cabang `s14-knowledge`. Tugas T8.
1. Rak per jenis, pencarian, filter, tampilan kisi dan daftar, serta panel detail dengan alamat sendiri.
2. Video diputar di tempat setelah diklik. PDF dan e-book membuka sumber resmi di tab baru.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Periksa pencarian saat dua hasil kembali terbalik. Pulihkan fokus setelah menutup detail. Pastikan gambar gagal tetap memiliki judul dan tautan sumber yang berfungsi.
- Saat pencarian gagal, sembunyikan hasil lama dan tawarkan coba lagi. Saat hasil kosong, hapus filter tanpa keluar dari Saved.
- **Lulus bila:** kedelapan jenis tampil benar, dan materi yang disimpan muncul di Saved.

## S15
Periksa tahap selesai per minggu ISO, gunakan dashboard yang sama di tiga halaman dan pisahkan Saved serta minat per peserta contoh.
**My Learning, pencapaian, Profile.** Cabang `s15-my-learning`. Tugas T9 dan halaman Profile.
1. Empat tab, streak mingguan, XP menuju level berikut, dan lencana dengan syaratnya.
2. Profile: minat belajar bisa diubah, sedangkan departemen dan jabatan hanya bisa dibaca karena nanti diatur admin (S22).
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Bandingkan batas level yang sama dengan Home. Jika ada gambar progres, pastikan angka dan syarat lencana tetap dapat dipahami tanpa gambar, gerak atau warna.
- **Lulus bila:** satu fungsi menghitung XP dan level untuk semua halaman, dan angkanya sama di Home, My Learning, dan Profile.

## S16
**Community dan notifikasi.** Cabang `s16-community`. Tugas T10.
1. Tab Latest dan For You, tulis, balas, suka, simpan, dan laporkan dengan alasan.
2. Halaman Notifications: kelompok Hari ini, Minggu ini, dan Lebih lama, tandai dibaca, serta tautan ke hal yang dimaksud.
3. Uji tanda dibaca per peserta dengan berganti profil di Home, lalu kembali. Ulangi aksi satu pesan dan semua pesan tanpa mengubah XP.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Ulangi kiriman yang gagal dari draf contoh. Periksa hanya satu kiriman muncul dan tanda dibaca sesuai dengan jumlah di lonceng setelah kembali.
- **Lulus bila:** tulisan yang sedang diketik tidak hilang saat gagal terkirim, dan jumlah di lonceng sama dengan halaman Notifications.

## S17
- Keputusan PO untuk teks antarmuka S17 (en-US) · “Jawaban contoh” menjadi “Example answer” dan “AI belum diaktifkan” menjadi “AI is not enabled”. Nama rujukan mengikuti katalog.
- Uji tutor di StudyRoom demo dan detail Knowledge Hub. Cek tahap, draf, gulir dan fokus setelah Esc serta pemisahan riwayat per peserta.
**AI Companion.** Cabang `s17-ai-contoh`. Tugas T11.
1. Empat mode, contoh pertanyaan, riwayat, dan rujukan materi. Setiap jawaban berlabel "Jawaban contoh".
2. Buat juga keadaan "AI belum diaktifkan". Keadaan ini yang dipakai saat rilis bila P-05 dijawab belum.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Uji dua keadaan dari menu yang sama dengan jawaban rekaan dan keadaan mati. Periksa daftar permintaan jaringan tanpa merekam isi atau identitas.
- **Lulus bila:** tidak ada panggilan ke layanan AI, dan membuka tutor saat belajar lalu menutupnya kembali ke posisi semula.

## S18
**Halaman admin.** Cabang `s18-admin`. Tugas T12 bagian pertama. Satu kartu dan satu PR sesuai arahan PO.
1. Dashboard: yang perlu ditangani hari ini di atas, angka ringkas di bawah.
2. Pengguna: daftar, cari, detail kemajuan, tambah, nonaktifkan, dan impor CSV dengan pratinjau galat. Semuanya masih tampilan contoh. Ini rancangan untuk S22.
3. Pembuat modul: data dasar, tahap yang bisa diurutkan, isi tahap, soal, pratinjau, lalu terbitkan. Ini rancangan untuk S26.
4. Ganti tampilan sementara Evaluasi, Pemantauan, dan Analitik. Tiap grafik menjawab satu pertanyaan dan punya tabel pengganti. Ini rancangan untuk S29.
5. Moderasi, gamifikasi, notifikasi, dan pengaturan memakai data contoh.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Mulai laporan dari satu pertanyaan dan tabel. Bila ada grafik, samakan periode dan penyebutnya dengan tabel. Periksa kontrol editor dan pratinjau impor dengan keyboard, tanpa efek galeri.
- **Checkpoint B disetujui 1 Jan 2027 pukul 00.39 WIB** · ST43 registri dan impor Learning Academy. ST44 penyediaan akun, peran dan status System Admin. Academy meninjau draf sebelum publikasi. Checkpoint C hanya untuk lingkup demo kartu ini, antarmuka baru en-US. [Bukti](../UJI-S18.md).
- **Uji S18** · Cek tiap alamat admin dari profil Employee murni, lalu dua peran staf secara terpisah. Ganti periode dan cocokkan angka grafik dengan tabel. Ulangi terbitkan dan periksa XP peserta.
- **Lulus bila:** tidak ada halaman admin yang kosong atau bertuliskan segera hadir, dan peran Employee tidak bisa membukanya lewat alamat.
- **Catatan:** alamat API baru untuk rancangan ini ditulis di `PETA-API.md` dengan tanda "Rencana S22", "Rencana S26", atau "Rencana S29".

## S19
**Pemeriksaan tampilan, garis K1.** Cabang `s19-periksa`.
1. Jalankan tiga alur di `PRODUK.md` dari awal, dengan tetikus, dengan keyboard, dan pada lebar ponsel.
2. Muat halaman secara terpisah supaya berkas pertama lebih kecil. Target: JavaScript awal di bawah 250 kB gzip. Catat angka sebelum dan sesudahnya.
3. Periksa UI en-US dan isi rekaan. Pertahankan judul dan bahasa sumber. Uji ulang pemulihan, fokus dan konsistensi XP lintas halaman.
4. Tulis temuan di `STATUS.md` dengan tingkat berat, sedang, atau ringan. Perbaiki semua yang berat.
5. Perbarui rencana S20 sampai S34 bila perlu.
- [Catatan S8](../riset/KERANGKA.md#pilihan-per-kelas) · Catat perbandingan versi datar dengan pilihan yang benar-benar dipakai. Ukur JavaScript awal dan cek galeri tidak dimuat pada build biasa. Uji ulang tanpa gerak dan dengan pembesaran 200%.
- **Lulus bila:** tiga alur selesai tanpa macet, tanpa galat konsol, dan tidak ada temuan berat.
- **Berhenti di M3.** Rangkum tampilan, penerapan teknis, database dan P-05 dalam satu pesan. Keputusan bisnis P-01–04 sudah disetujui.
