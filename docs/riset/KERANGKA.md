# Kerangka kerja untuk 18 kebutuhan

**Usulan R5 · 31 Desember 2026 WIB.** Pertahankan [teknologi dan keputusan](../KEPUTUSAN.md). Rekomendasi ini membutuhkan **0 paket baru** dan mempertahankan **5 dari batas 8 skill proyek**. Dua pembaruan teks tetap memerlukan M1. Tidak ada layanan baru atau biaya. Setiap kode kelas membuka perbandingan S7. Cocokkan dengan [taksonomi](TAKSONOMI.md), [katalog](katalog.csv) dan [paket yang ada](../../package.json).

## Urutan pemakaian

1. **K0–K1** · Ikuti kartu dan komponen lama. Sesudah M1, coba hanya pilihan pemilik di mode contoh. Uji Home di M2 lalu selesaikan semua layar tanpa ketergantungan pada galeri.
2. **K2** · Setelah M3, buktikan migrasi, akses dan nilai lebih dulu. Gunakan satu alur dengan akun rekaan dari pendaftaran sampai laporan. Siapkan pemulihan sebelum M4.
3. **K3** · Sesudah izin M5, pantau hasil uji terbatas bersama penanggung jawab. Rilis menunggu M6. AI boleh tetap mati.

## Pilihan per kelas

| Kelas | Pilihan | Tahap dan sesi | Alasan dan cara | Cadangan dan cara melepas |
|---|---|---|---|---|
| [A1](PILIHAN.md#a1--dari-penyusunan-modul-ke-peserta) | tulis sendiri | K1 · S11–13, S18 | Peta terbit → belajar → progres mengikuti peran produk. Alur Torus hanya pembanding. | Simpan urutan di kartu. Lepas peta setelah alur teruji. |
| [A2](PILIHAN.md#a2--aktivitas-dan-umpan-balik) | tulis sendiri | K1 · S13, S24–26 | Satu status jawaban per jenis kegiatan, bedakan draf dan hasil tersimpan. Pola umpan balik Numbas sebagai pembanding. | Pakai kontrol HTML berlabel. Lepas tampilan khusus, pertahankan jawaban dan aturan lulus. |
| [A3](PILIHAN.md#a3--pencarian-komunitas-dan-pencapaian) | pakai yang sudah ada | K1 · S12, S14–16, S28–30 | Pencarian judul dan filter cukup untuk contoh. Status baca dan pencapaian mengikuti data bersama. | Cari judul persis bila saran gagal. Lepas saran tanpa mengubah alamat hasil. |
| [B1](PILIHAN.md#b1--dialog-dan-tombol-yang-seragam) | pakai yang sudah ada | K0 · S10–19 | Gunakan tombol dan dialog proyek yang sudah memakai Radix. Hindari koleksi komponen kedua. | Kembalikan variasi ke tombol dan dialog dasar. Pertahankan nama dan fokus. |
| [B2](PILIHAN.md#b2--keyboard-kontras-dan-teks) | pakai yang sudah ada | K1 · S11–19, S33 | Standar tampilan, keyboard, kontras dan kalimat pemulihan. Alat otomatis saja belum menilai kejelasan pesan. | Pakai daftar periksa di kartu. Lepas catatan ganda setelah bukti masuk PR. |
| [B3](PILIHAN.md#b3--ringkasan-laporan) | pakai yang sudah ada | K1 · S13–14, S18, S26, S29 | Gunakan progres, tabel dan kontrol video bawaan. Susun editor blok sederhana. Buka PDF resmi di tab baru. | Tabel dan ringkasan angka menggantikan grafik. Lepas grafik tanpa mengubah perhitungan. |
| [B4](PILIHAN.md#b4--kedalaman-tanpa-menghalangi-materi) | tulis sendiri | K1 · S9, S11–12 | [Lima pembanding](HASIL-VISUAL.md#lima-calon-galeri) hanya jika disetujui. Gambar diam tetap dasar karena manfaat gerak belum terukur. | Gunakan sampul diam dan label. Lepas efek satu per satu, hapus kaitan galeri dari rute contoh. |
| [C1](PILIHAN.md#c1--formulir-dan-data-contoh) | pakai yang sudah ada | K0 · S10–19, S27 | Pertahankan navigasi, validasi HTML dan data rekaan melalui demoFetch. Jangan tambah penyimpanan kedua untuk hasil pencarian. | Pakai formulir dasar. Lepas penangan khusus dan kembali ke komponen bersama, tanpa mengubah kontrak. |
| [C2](PILIHAN.md#c2--membatasi-permintaan) | tulis sendiri | K2 · S23, S26, S30 | Validasi Zod di Express, batasi permintaan secara konsisten di semua proses, pengingat aman diulang. Unggahan tetap ditunda. | Bila layanan host terverifikasi memberi batas setara, alihkan setelah uji 429 dan waktu tunggu lulus. Jangan lepas perlindungan lebih dulu. |
| [C3](PILIHAN.md#c3--migrasi-dan-pemulihan) | pakai yang sudah ada | K2 · S20, S34 | Bandingkan skema Drizzle dengan migrasi dan hasil pemulihan PostgreSQL. Dua kondisi awal memerlukan uji nyata. | Periksa SQL manual. Mundur ke versi aplikasi yang cocok dengan skema, jangan batalkan perubahan dengan menghapus data. |
| [D1](PILIHAN.md#d1--hak-baca-dan-perubahan) | tulis sendiri | K2 · S21–23 | Cocokkan identitas Firebase yang ada dengan status aktif, peran dan pemilik data di server. Daftar akses per rute menjadi bukti. | Cadangan berupa penolakan bawaan. Kembalikan versi aturan terakhir yang lulus tes akses sebelum melepas aturan baru. |
| [D2](PILIHAN.md#d2--rahasia-dan-paket) | pakai yang sudah ada | K2 · S23, S34 | Ikuti pemeriksaan dependensi bawaan dan pola lokal sesuai kartu. Simpan lokasi serta ringkasan hasil saja. | Jika alat gagal, lakukan tinjauan manual dan tahan rilis sampai bukti lengkap. Ganti pemeriksa hanya setelah penggantinya teruji. |
| [D3](PILIHAN.md#d3--data-pribadi-dan-audit) | tulis sendiri | K2 · S32 | Tidak ada calon S7. Petakan kolom, tujuan, penerima, masa simpan dan audit. Keputusan tetap pada penanggung jawab. | Proses manual terkontrol saat otomasi dihentikan. Pertahankan catatan dan jangan hapus data. |
| [E1](PILIHAN.md#e1--menguji-alur-dan-aturan) | pakai yang sudah ada | K1 · S13, S19–20, S27, S33 | Uji keyboard dan browser lewat alat lingkungan yang tersedia, bun test untuk aturan server. Playwright belum mendapat izin. | Tulis ulang langkah manual sebagai bukti pendamping. Lepas alat tambahan hanya jika cakupan yang diwajibkan tetap teruji. |
| [E2](PILIHAN.md#e2--pratinjau-dan-rilis) | pakai yang sudah ada | K1 → K2 · S19, S34 | Actions dan Pages hanya untuk demo. Bandingkan tempat server di S34 menjelang M4. | Pratinjau lokal bila Pages gagal. Kembali ke hasil build terakhir yang lulus. |
| [E3](PILIHAN.md#e3--mengetahui-gangguan) | tulis sendiri | K2 → K3 · S23, S34–38 | Respons kesehatan dan log tanpa identitas. Tetapkan siapa menindaklanjuti agar kegagalan tidak terabaikan. | Cek manual dan ikuti panduan pemulihan. Lepas tampilan pemantauan tambahan, pertahankan pemeriksaan kesehatan. |
| [F1](PILIHAN.md#f1--jawaban-dari-materi) | tunda | K1 → K3 · S17, S31 | Hanya jawaban berlabel contoh pada demo. AI sungguhan tetap mati selama P-05 belum mengizinkan. Semua calon gugur. | Tautan materi dan pencarian judul. Kembali ke keadaan mati dengan nol permintaan luar. |
| [F2](PILIHAN.md#f2--bantuan-untuk-pengerja) | pakai yang sudah ada | K0 · S9–38 | Lima panduan lokal. Usulkan pembaruan dua teks untuk uji layar dan serah terima, tanpa memasang koleksi. | Gunakan kartu sesi dan standar iterasi. Kembalikan teks sebelumnya bila uji pembanding tidak membaik. |

## Yang masih kosong

- **B4, E1** · Belum ada ukuran hasil implementasi atau pengujian fisik. Bandingkan versi datar pada HP dan laptop. Bila perlu paket untuk mengisi celah, ajukan nama, versi, lisensi, ukuran dan risikonya secara terpisah.
- **C2, D2, D3** · Pembatasan lintas proses, efektivitas pemeriksaan dan daftar data pribadi belum terbukti. D3 memiliki enam cadangan tanpa calon yang lolos. Kekosongan alat tidak menghapus kewajiban uji.
- **E2, E3, F1** · Lokasi layanan, keberhasilan pemulihan, petugas dan izin pengiriman materi belum ditentukan. Repo tidak dapat menggantikan persetujuan pemilik, pemeriksaan hukum perusahaan, hak penggunaan materi, izin peserta atau penanggung jawab operasi.
