# Rencana

Urutan dan nomor sesi sampai aplikasi dipakai karyawan ada di [PETA-SESI.md](PETA-SESI.md). Dokumen ini menyimpan rincian T0 sampai T12.

## Tahap besar
| Tahap | Hasil | Status |
|---|---|---|
| A | Semua halaman bisa dilihat dan diklik dengan data contoh | **Sekarang** |
| B | Akun, database, dan keamanan benar | Setelah A disetujui |
| C | Belajar sungguhan: modul, jawaban, evaluasi, XP tersimpan | Setelah B |
| D | Admin mengelola konten dan melihat laporan nyata | Setelah C |
| E | AI, notifikasi, dan penghargaan sungguhan | Setelah D |

## Tahap A
Kerjakan berurutan. T0 sampai T4 satu orang saja. Setelah T4 selesai, dua orang boleh mengambil tugas berbeda secara bersamaan.

Kriteria lulus umum: `bun run lint` dan `bun run build` berhasil, konsol tanpa galat, rapi pada lebar 390, 768, dan 1.440 px, empat keadaan halaman tersedia, dan `STATUS.md` diperbarui.

### T0. Kondisi awal
Jalankan perintah di `AGENTS.md` dan catat hasil apa adanya di `STATUS.md`. Petakan alamat API yang dipakai tiap halaman ke dalam `docs/PETA-API.md` (halaman, alamat, metode, tipe balasan).
- **Lulus bila:** hasil lint dan build tercatat, dan semua pemanggilan `authFetch` ada di peta.
- **Larangan:** belum mengubah kode.

### T1. Mode contoh
Rincian langkahnya ada di `SESI-1.md`. Dengan `bun run demo`, aplikasi terbuka tanpa login, tanpa server, dan tanpa Firebase.
- Alihkan `authFetch` ke penjawab tiruan di `src/demo/` yang meniru bentuk balasan API. Halaman tidak perlu tahu datanya contoh.
- Tambahkan pemilih peran Employee dan Admin, serta pita kecil "Mode contoh".
- Perubahan pengguna (menyimpan, menyelesaikan, menulis) cukup diingat selama tab terbuka.
- Alamat yang belum ditiru harus menampilkan pesan jelas, bukan layar putih.
- **Lulus bila:** `bun run demo` membuka Home tanpa permintaan jaringan ke `/api`, dan mode biasa tidak berubah.

### T2. Warna dan komponen
Token warna dikerjakan di sesi 1. Sisanya untuk sesi berikut. Ganti token oranye di `src/index.css` menjadi palet `DESAIN.md`. Rapikan tombol, kartu, lencana, tab, progres, skeleton, keadaan kosong, dan keadaan gagal.
- Buat halaman pajangan komponen yang hanya ada di mode contoh.
- **Lulus bila:** tidak ada oranye tersisa sebagai warna utama, dan kontras teks minimal 4,5:1.

### T3. Isi contoh
Ikuti `KONTEN-CONTOH.md` dan skill `cari-sumber-belajar`. Tambahkan juga 12 modul (6 per kategori, mencakup L1 sampai L4 dan tiga cara belajar), 8 diskusi, 10 notifikasi, dan 1 profil rekaan.
- **Lulus bila:** minimal 10 entri per jenis, semua tautan pernah dibuka, semua gambar tampil atau memakai cadangan, dan `SUMBER-CONTOH.md` lengkap.

### T4. Kerangka menu
Sidebar yang bisa diciutkan, bagian atas, menu bawah ponsel, pencarian cepat `Ctrl/Cmd + K`, dan panel notifikasi. Buat tiap halaman punya alamat sendiri, misalnya `#/explore`, tanpa paket baru.
- **Lulus bila:** semua menu bisa dibuka dengan tetikus dan keyboard, tombol kembali di browser berfungsi, dan memuat ulang tidak melempar ke Home.
- **Berhenti di sini** dan minta pemilik menyetujui arah tampilan sebelum T5.

### T5. Home
Kartu "Lanjutkan belajar" paling menonjol, lalu rekomendasi beserta alasannya, konten baru, XP dan level, streak mingguan, pencapaian terdekat.
- **Lulus bila:** dalam lima detik orang tahu apa yang harus dilakukan berikutnya, dan versi pengguna baru tanpa riwayat juga tersedia.

### T6. Explore Learning dan detail modul
Pencarian, filter kategori, level, durasi, dan urutan. Detail modul memuat tujuan, tahap, syarat worksheet dan evaluasi, XP, dan satu tombol utama.
- **Lulus bila:** filter bisa digabung dan dihapus sekaligus, dan hasil kosong memberi saran.

### T7. Ruang belajar
Tampilan fokus: isi di tengah, daftar tahap di samping, panel bantuan. Mendukung video, bacaan, knowledge check, matching, sequencing, dan scenario. Jenis aktivitas lain cukup kartu penjelasan.
- Terapkan aturan kunci Sequential, Guided Flexible, dan Hybrid.
- **Lulus bila:** satu modul bisa diselesaikan dari awal sampai layar selesai, dan XP hanya bertambah sekali walau diulang.

### T8. Knowledge Hub
Rak per jenis, pencarian, filter, tampilan kisi dan daftar, panel detail, simpan, dan buka sumber. Video diputar di tempat. E-book tampil dengan sampul.
- **Lulus bila:** kedelapan jenis tampil benar, dan entri yang disimpan muncul di My Learning.

### T9. My Learning dan pencapaian
Empat tab, streak mingguan, XP menuju level berikut, dan lencana dengan syaratnya.
- **Lulus bila:** angka di Home, My Learning, dan Profile selalu sama.

### T10. Community dan notifikasi
Tab Latest dan For You, tulis, balas, suka, simpan, laporkan. Notifikasi berkelompok dan bisa ditandai dibaca.
- **Lulus bila:** tulisan baru langsung tampil, dan melaporkan meminta alasan.

### T11. AI Learning Companion
Empat mode dengan contoh pertanyaan, riwayat, dan rujukan materi. Semua jawaban contoh dan diberi label.
- **Lulus bila:** tidak ada panggilan ke layanan AI, dan pengguna tidak bisa mengira jawabannya asli.

### T12. Admin dan pemeriksaan akhir
Dashboard, daftar pengguna, daftar konten, pembuat modul (tampilan saja), moderasi, dan analitik. Lalu periksa ulang tiga alur di `PRODUK.md`.
- **Lulus bila:** tiga alur berjalan tanpa macet, dan daftar kekurangan ditulis di `STATUS.md`.

## Pratinjau daring
Usulkan ke pemilik setelah T4, jangan memasang sendiri:
- **GitHub Pages:** gratis untuk repo publik dan tidak perlu akun lain. Alamat gambar harus disesuaikan karena situs berada di subfolder. Ini saran awal.
- **Vercel:** ada pratinjau tiap pull request. Perlu akun dan izin tambahan, dan syarat paket gratisnya perlu dicek untuk pemakaian perusahaan.

## Kapan berhenti
Berhenti dan lapor bila: dua kali percobaan gagal dengan sebab yang sama, tugas ternyata perlu mengubah server, atau perlu paket, akun, atau biaya baru.
