# Home untuk M2 · 31 Desember 2026

## Tiga hal untuk dilihat

1. **Langkah berikutnya.** Di ponsel, dalam lima detik apakah jelas kapan harus mulai, melanjutkan, atau membuka Knowledge Hub? Coba ketiga pilihan **Peserta** di Home.
2. **Kemajuan.** Cocokkan target minggu ini, tanda centang mingguan dan sisa XP ke level berikutnya. Apakah perbedaan antara aktivitas minggu ini dan modul yang selesai cukup jelas?
3. **Susunan.** Apakah alasan rekomendasi dan judul konten baru mudah dibaca? Saran kami pertahankan tampilan datar. Jika ingin membandingkan cincin progres T03, buka **Teknik**. Efek itu masih terbatas di galeri.

![Contoh Home peserta yang sedang belajar di desktop](s11/learning-1440.png)

| Baru | Sedang belajar | Semua modul selesai |
|---|---|---|
| ![Mulai belajar](s11/new-390.png) | ![Lanjutkan belajar](s11/learning-390.png) | ![Jelajahi Knowledge Hub](s11/finished-390.png) |

**Sebelum digabung**, gambar di sini memperlihatkan cabang S11. Untuk mencoba di lingkungan pengembangan, jalankan `bun run demo` di `s11-home`, pilih Karyawan → Home → Peserta. Pilihan bertahan saat berpindah halaman. Muat ulang mengembalikan contoh Sedang belajar. **Setelah digabung dan penerbitan Pages berhasil**, buka [Home di GitHub Pages](https://najwaluthfiyas-cpu.github.io/lead-lms/#/home). Alur PR hanya memeriksa build.

## Uji dari menu

Chromium lokal, font cadangan, tanpa layanan luar. Mulai di mode Karyawan, buka Explore lalu Home. Pilih Peserta. Tautan di tabel membuka tangkapan layar asli sebelum menggulir. Angka menunjukkan posisi tepi bawah tombol dalam piksel dari atas layar, dibulatkan ke atas. Periksa `scrollY === 0`, posisi tombol utuh, dan elemen tepat di atas tepi bawahnya dengan `elementFromPoint`. Di ponsel menu bawah mulai pada y=779, di tablet y=959.

| Pilihan | 390 × 844 | 768 × 1.024 | 1.440 × 900 | Enter membuka | XP Home dan Profile | Selesai di Explore |
|---|---:|---:|---:|---|---:|---:|
| Baru | [559](s11/new-390.png) | [393](s11/new-768.png) | [405](s11/new-1440.png) | M01, Bacaan awal | 0 | 0 |
| Sedang belajar | [552](s11/learning-390.png) | [408](s11/learning-768.png) | [412](s11/learning-1440.png) | M01, Urutkan langkah, 3 dari 6 selesai | 100 | 1 |
| Semua modul selesai | [559](s11/finished-390.png) | [416](s11/finished-768.png) | [416](s11/finished-1440.png) | Knowledge Hub berisi materi | 1.250 | 12 |

- **Tiga lebar, tiga pilihan.** Satu tombol utama di Home, area sentuh minimal 44 × 44 px. Tab dari Teknik menampilkan cincin fokus pada tombol utama. Enter membuka tujuan di tabel. Kembali memulihkan pilihan. Lihat profil menampilkan XP dan jumlah modul yang sama. Dua klik pada Lanjutkan belajar tetap menghasilkan 100 XP dan satu langkah Kembali. Detail dan pengiriman latihan selanjutnya termasuk sesi ruang belajar.
- **Navigasi.** Rekomendasi “Membuat grafik dari tabel” membuka materi 22. Konten baru “Menyusun Laporan” membuka M02. Di desktop, panah mengganti peserta. Ctrl+K dan Esc memulihkan fokus pencarian. Esc juga mengembalikan fokus pemicu Komponen, Teknik dan lonceng. Ciutkan menu dan peralihan Admin → Karyawan berhasil. Tanpa galat konsol, permintaan API asli atau autentikasi pada alur demo.
- **Keterbacaan.** Putaran pertama menemukan pemilih melampaui tepi kanan dan menu bertumpuk saat isi diperbesar. Putaran kedua memakai lebar ruang yang tersedia. Pada ketiga lebar, uji ulang ukuran biasa dan `document.body.style.zoom = 2` lulus tanpa luapan halaman atau kartu. Pemeriksaan teks pada latar solid dari gaya terhitung menghasilkan minimum 5,29 banding 1, tombol utama 16,29 dan saat disorot 9,14. Dengan gerak terbatas, tidak ada animasi aktif di Home.
- **Gangguan simulasi.** Tanggapan demo ditunda 900 md di memori browser. Kerangka memuat terlihat. Ganti pilihan, simulasikan 503, lalu Enter di Coba lagi. Pilihan terakhir tampil dan respons lama tidak menimpanya. Daftar dan total kosong membuka Explore melalui ajakan. Teks panjang dan nol tahap tidak menghasilkan luapan atau NaN. Gambar rusak diganti ikon buku dan tombol tetap membuka tahap keempat M01. Simulasi ini tidak mengubah aplikasi.
- **Aturan data.** Target memakai satu aktivitas selesai dalam satu minggu sesuai aturan streak. Minggu contoh berakhir di 2026-W53. XP berasal satu kali dari setiap modul selesai. Batas 1.750 XP diberi catatan sementara sesuai P-03. Mode biasa membuka login tanpa pilihan Peserta atau galeri. Hak akses server tidak berubah dan tidak diuji dengan akun sungguhan.

## Build dan ukuran awal

Linux, Node 24.22.3, Bun 1.5.0 sementara, Vite 8.4.5. `bun install --frozen-lockfile --ignore-scripts` menggunakan 405 paket terkunci. `bun src/demo/check.ts`, `bun run lint`, `bun run build`, `bun run build --mode demo --base=/lead-lms/` dan `git diff --check` lulus. Direktori keluaran dipisahkan untuk perbandingan. Uji akhir melalui `bun run preview --host 127.0.0.1 --base=/lead-lms/`. Peringatan lama berkas di atas 500 kB tetap ada. Tidak ada perubahan paket, server, middleware, database, migrasi atau pengurangan tes.

Byte gzip memakai [metode S9](riset/UJI-S9.md), `node:zlib.gzipSync` untuk setiap berkas awal. Kedua galeri dimuat belakangan. JS awal demo turun 1,50%, dalam batas kenaikan 10%.

| JS awal | main d0e7c9c | S11 93ceca1 |
|---|---:|---:|
| Index biasa | 215105 | 211476 |
| Index demo | 203987 | 200411 |
| Data demo | 14205 | 14515 |
| Total demo | 218192 | 214926 |

**Belum diuji** di HP fisik, pembaca layar, akun baru, font eksternal, atau dengan peserta sungguhan untuk tes lima detik. Bukti posisi tombol tidak mengukur pemahaman manusia. Penerbitan Pages S11 menunggu penggabungan. M2 belum dijawab. Bila perlu revisi, gunakan `s11b-home` sesuai kartu sebelum S12.
