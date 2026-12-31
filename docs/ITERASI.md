# Iterasi dan standar mutu

ChatGPT boleh, dan diharapkan, meningkatkan rencana serta hasilnya sendiri tanpa kembali ke Claude. "Sempurna" di proyek ini berarti **semua standar di bawah lulus dengan bukti dan tidak ada temuan berat atau sedang yang tersisa**, bukan fitur sebanyak mungkin.

## Alur tiap sesi
1. **Tajamkan rencana.** Sebelum menulis kode, cocokkan bagian sesi dengan kode terbaru dan hasil riset. Cari maksimal 3 perbaikan yang membuat hasilnya lebih baik atau lebih sederhana. Ubah bagian sesinya, lalu catat di tabel perubahan [PETA-SESI.md](PETA-SESI.md#memperbarui-rencana-tanpa-kembali-ke-claude).
2. **Kerjakan** sampai semua "Lulus bila" benar.
3. **Periksa sebagai orang lain.** Pakai percakapan baru bila bisa. Baca perubahannya dari awal, jalankan alurnya, dan cari alasan untuk menolak. Nilai dengan standar di bawah.
4. **Perbaiki** temuan berat dulu, lalu sedang. Uji ulang bagian yang berubah.
5. **Ulangi** langkah 3 dan 4, **paling banyak 3 putaran** tiap sesi.
6. **Catat pelajaran.** Satu sampai tiga baris di `PANDUAN-CODER.md` bila ada kesalahan yang bisa terulang di sesi lain.

## Standar
| Standar | Lulus bila |
|---|---|
| Berfungsi | Alur sesi ini selesai dari awal sampai akhir, dan alur sesi sebelumnya tetap jalan |
| Mudah dipakai | Tindakan utama tiap halaman terlihat jelas, dan pesan gagal menyebut apa yang bisa dilakukan |
| Tampilan | Sesuai `DESAIN.md`, seragam dengan Home yang disetujui di M2, rapi pada 390, 768, dan 1.440 px |
| Bisa dipakai semua orang | Lengkap dengan keyboard, fokus terlihat, kontras teks minimal 4,5:1, dan tetap jelas tanpa gerak |
| Ringan | JavaScript awal tidak naik lebih dari 10% per sesi tanpa alasan tertulis. Target setelah S19 di bawah 250 kB gzip |
| Data benar | Nilai, XP, dan status sama di semua halaman, dan tidak ganda saat tombol ditekan dua kali |
| Aman | Hak akses diperiksa di server, tanpa rahasia atau data orang asli di repo |
| Mudah dirawat | Tidak ada kode ganda atau sisa percobaan, dan tes ada untuk aturan penting |
| Bahasa | UI en-US dengan istilah seragam. Laporan dalam Bahasa Indonesia sehari-hari |

Standar yang belum relevan ditulis "tidak berlaku" beserta sebabnya. Yang tidak bisa diuji ditulis "belum diuji", bukan lulus.

**Tingkat temuan**
- **Berat:** alur macet, data salah atau hilang, celah akses, atau data pribadi terlihat.
- **Sedang:** pengguna bingung atau perlu jalan memutar, atau satu standar gagal.
- **Ringan:** soal kerapian. Catat saja, jangan menambah putaran untuk ini.

## Kapan berhenti mengulang
- **Selesai:** tidak ada temuan berat atau sedang. Langsung gabungkan sesuai pagar di [OTOMASI.md](OTOMASI.md), walaupun baru satu putaran.
- **Setelah 3 putaran masih ada temuan sedang:** catat di `STATUS.md` dengan sesi yang akan membereskannya. Boleh digabung bila semua "Lulus bila" dan pagar merge tetap benar.
- **Setelah 3 putaran masih ada temuan berat:** jangan digabung. Laporkan sebab dan dua pilihan ke pemilik.
- **Kuota 5 jam tersisa 30% atau kurang:** simpan, push, lanjutkan setelah reset.

## Batas kebebasan
| Boleh langsung | Tanya pemilik dulu |
|---|---|
| Mengganti cara mengerjakan, urutan langkah, dan susunan halaman | Menambah fitur di luar `PRODUK.md`, atau menghapus yang ada di sana |
| Memecah sesi, menambah tes, dan memperketat kriteria | Menghapus atau melonggarkan kriteria, standar, tes, atau pagar merge |
| Memperbaiki rencana sesi berikutnya | Mengganti keputusan terkunci di `KEPUTUSAN.md` |
| Memakai kembali komponen dan alat yang sudah disetujui | Memasang paket baru, memakai uang, atau menghapus data |

Titik manusia M1 sampai M6 tetap berlaku. Usulan yang perlu izin ditulis di `KEPUTUSAN.md` bagian "Usulan" dan diajukan di titik M berikutnya, supaya pekerjaan lain tidak berhenti.
