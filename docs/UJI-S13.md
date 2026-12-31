# Uji ruang belajar contoh · S13

Di cabang `s13-ruang-belajar`, jalankan `bun run demo`. Pilih **Karyawan → Home → Peserta → Baru**. Progres dan nilai berlaku di tab itu sampai halaman dimuat ulang. Berpindah peserta memisahkan riwayat. Aplikasi biasa tetap memakai pemutar dan penilaian server.

| Langkah di Chromium | 390 × 844 | 768 × 1.024 | 1.440 × 900 |
|---|---|---|---|
| M01 · Mulai belajar | [Bacaan](s13/bacaan-390.png) | [Bacaan](s13/bacaan-768.png) | [Bacaan dan daftar](s13/bacaan-1440.png) |
| Daftar tahap | [Laci](s13/laci-390.png) | [Laci](s13/laci-768.png) | Daftar di kanan |
| M01 · Urutkan langkah | [Tombol](s13/urutan-390.png) | [Tombol](s13/urutan-768.png) | [Tombol](s13/urutan-1440.png) |
| M02 · Pasangkan istilah | [Pilihan](s13/pasangan-390.png) | [Pilihan](s13/pasangan-768.png) | [Pilihan](s13/pasangan-1440.png) |
| M01 · Nilai di bawah 80% | [Pembahasan](s13/gagal-390.png) | [Pembahasan](s13/gagal-768.png) | [Pembahasan](s13/gagal-1440.png) |
| M02 · Modul selesai | [Hasil](s13/selesai-390.png) | [Hasil](s13/selesai-768.png) | [Hasil](s13/selesai-1440.png) |

## Cara mengulang

1. Di Home tekan **Mulai belajar**. Baca data tiket dan putar video lokal. Video senyap 10 detik dibuat dari empat angka rekaan M01. Teks memuat informasi yang sama. Selesaikan bacaan, kirim jawaban salah, lalu coba lagi. Pilih pekan 2 ke 3. Pasangkan sumbu mendatar dengan pekan, sumbu tegak dengan tiket selesai, selisih dengan 10 tiket. Naikkan baris kedua sekali dan baris terakhir dua kali. Untuk skenario, periksa faktor lain.
2. Di evaluasi, pilih satu jawaban tiap layar. Uji Sebelumnya dan Berikutnya. Pilihan harus tetap ada. Nomor pilihan benar M01 dari atas adalah 1, 2, 3, 1, 2. Salah dua menghasilkan 60%. Pembahasan baru muncul setelah pengiriman. Klik **Coba lagi** dan salah satu saja untuk tepat 80%. Tekan **Lihat hasil modul**. Ulas dan kirim semua benar untuk 100%. Kembali ke Home, total 100 XP.
3. Pilih **Explore → M02 Menyusun Laporan → Mulai**. Lompat ke Cek pemahaman dan pilih tiga dari 12 laporan terlambat. Kembali ke bacaan lalu selesaikan. Draf pilihan tadi tetap ada. Pasangkan temuan dengan sembilan laporan, dugaan dengan antrean dan tenggat dengan Jumat. Susun dengan langkah yang sama seperti M01 dan pilih rencana pemeriksaan. Ulangi pola nilai dengan pilihan benar 2, 1, 3, 2, 1.
4. Setelah kedua modul, cek Explore, Home, Profile dan My Learning → Completed. Dari peserta Baru, total 200 XP. Setiap baris selesai satu kali, masing-masing 100 XP. Nilai terakhir 100%. Untuk mencoba lagi dari awal, muat ulang lalu pilih Baru.

## Pemeriksaan teknis

Linux cloud, Node 24.22.3 dan Chromium. Bun tidak tersedia lokal. npm ci dijalankan di direktori sementara dengan skrip pemasangan mati. Daftar, versi dan checksum dependensi berasal dari `bun.lock`. Cache npm dipindah ke direktori sementara setelah lokasi bawaan tidak dapat ditulis. Tidak ada paket baru atau perubahan konfigurasi. GitHub Actions menjalankan Bun 1.5.0 untuk lint dan build demo. Hasil [kode 63621e8](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/52923947628) hijau. Periksa juga hasil commit terakhir pada PR.

| Perintah lokal | Hasil |
|---|---|
| `npm run lint` | Lulus, tsc tanpa galat |
| `node --import tsx src/demo/check.ts` | Lulus, 80 materi dan 12 modul, tiga profil awal 0 / 100 / 1.250 XP |
| `node --import tsx --test src/demo/room.test.mjs src/lib/exploreUrl.test.mjs` | 9/9 lulus, tanpa melewati tes |
| `npm run build` dan `npm run build -- --mode demo --base=/lead-lms/` | Lulus dengan direktori keluaran terpisah. Peringatan bundel >500 kB tetap muncul |
| `git diff --check origin/main` | Lulus |

Ukuran gzip dengan Node zlib dari build lokal `f4fd12c` dan `63621e8`. JS awal biasa 213.263 → 213.274 byte. Demo 217.531 → 219.512 byte (+0,91%), termasuk data. Pemutar dimuat kemudian, 5.213 byte gzip. Hasil biasa memuat jalur pengiriman evaluasi lama. Penanda soal contoh, video dan potongan StudyRoom tidak ada di build biasa.

[Tes regresi](../src/demo/room.test.mjs) memanggil demoFetch langsung. Tanpa pendaftaran dan saat tahap terkunci, penulisan ditolak. Tahap lintas modul, indeks di luar pilihan, pasangan ganda, jawaban kurang, pengiriman evaluasi lewat penyelesaian tahap biasa dan lompatan ke evaluasi ditolak. M04 mengizinkan tahap terakhir lebih dulu dan mencatat hanya tahap itu. M02 mengizinkan skenario lebih dulu, tetapi tetap memeriksa setiap tahap sebelum evaluasi. Tes membandingkan nilai, waktu selesai, transaksi, pengulangan gagal setelah lulus, pemisahan peserta dan jumlah XP. Kunci serta pembahasan tidak ikut dalam detail awal. Pemeriksaan ini hanya untuk data rekaan. Kode demo di browser bukan batas keamanan untuk data sungguhan.

## Rujukan dan keputusan

Mengikuti [kerangka S8](riset/KERANGKA.md), [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) untuk pilihan dan tombol tanpa seret, [WAI APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) untuk fokus laci dan [MDN video](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video) untuk kontrol bawaan dan pemuatan awal. Implementasi sendiri tanpa kode pihak lain. Latihan contoh memerlukan jawaban benar untuk selesai. Kelulusan yang sudah tercatat tetap berlaku saat mengulang.

## Tiga putaran pemeriksaan

1. **Navigasi dan ukuran.** Saat fokus masuk ke judul, tombol daftar bisa keluar dari layar. Pada pembesaran 200% beberapa tombol keluar dari kartu dan daftar samping mempersempit materi. Gulir ke bilah tindakan, sesuaikan daftar dengan lebar ruang isi dan bungkus teks tombol. Sembunyikan pintu galeri saat modul terbuka. Ulasan kedua sekarang menandai XP yang sudah tercatat.
2. **Kesamaan hasil.** Daftar Completed sebelumnya belum terhubung di demo. Gunakan riwayat tahap yang sama untuk daftar itu, Home, Profile dan Explore. Saat jawaban sudah dinilai tetapi balasannya gagal dibaca, pengiriman ulang berisiko menambah percobaan. Cocokkan nomor percobaan dan pilihan untuk mengembalikan hasil yang sama.
3. **Uji akhir** pada build demo 63621e8 di `/lead-lms/` dengan Vite preview lokal, Chromium dan Playwright yang sudah tersedia. Hasil di bawah berlaku pada ketiga ukuran kecuali bila disebut khusus. Tidak ada temuan berat atau sedang yang tersisa di alur S13.

| Pemeriksaan | Hasil |
|---|---|
| M01 dari Home, M02 dari Explore | Kedua modul mencapai 60 → 80 → 100%. Simulasi hilangnya balasan nilai 80% lewat pembacaan JSON di browser menampilkan Coba lagi. Sesudah dicoba kembali, nomor tetap 2. Completed menampilkan tiga percobaan per modul sesudah pengulangan. [Draf](s13/soal-390.png) · [Draf tablet](s13/soal-768.png) · [Draf desktop](s13/soal-1440.png) |
| Pengulangan | Home 0 → 100 → 200, Profile 200, Completed dua baris dengan nilai terakhir 100% dan masing-masing 100 XP. [Ulang ponsel](s13/ulang-390.png) · [Ulang tablet](s13/ulang-768.png) · [Ulang desktop](s13/ulang-1440.png) |
| Keyboard | Enter, Spasi, panah, pilihan, urutan, Sebelumnya dan Berikutnya berfungsi. Di 390 dan 768 px Shift+Tab dari judul ke pembuka, Tab tetap di laci, Esc mengembalikan fokus ke pembuka. Memilih tahap memindahkan fokus ke judul. Uji tambahan 390 px hanya dengan Tab, Home, Enter, Spasi dan panah dari pilihan peserta hingga M01 selesai. |
| Keadaan dan pemulihan | Simulasi pembacaan JSON tertunda 900 md, gagal lalu coba lagi, tahap kosong lalu Kembali, pengiriman gagal dengan pilihan tetap ada. Judul 150 karakter membungkus. Kembali ke Home setelah dua tahap lalu Lanjutkan belajar menuju tahap ketiga. Back browser kembali ke Home. M04 lewat Explore, tahap 4 dulu, kembali ke tahap 1 dan tercatat 25%. |
| Media | Spasi memulai video di tiga ukuran, selesai 10 detik pada 390 px. Blokir permintaan WebM, baca alternatif teks, buka blokir dan Coba lagi berhasil. Pada 390 px, ganti gambar kartu M02 dengan data rusak, ikon muncul dan modul tetap bisa dibuka. Ruang belajar sendiri tidak memerlukan gambar eksternal. |
| Tampilan | Gerak terbatas, tanpa animasi aktif dan tanpa luapan layar atau isi ruang belajar pada ukuran biasa dan CSS zoom 200%. Sampel kontras teks pada latar solid dari gaya terhitung minimal 5,01 banding 1. Tidak terlihat tombol, label pilihan atau pemilih di bawah 44 px pada sampel ruang belajar. Tidak ada galat aplikasi, permintaan API asli, Firebase atau pemuatan galeri teknik pada alur utama. |

Belum diuji pada HP fisik, pembaca layar, akun baru, font eksternal, atau browser lain. Akses, nilai dan XP diperiksa lewat demo. Login, otorisasi server, penyimpanan database dan penilaian produksi tidak diubah atau diuji. S13 tidak menerbitkan Pages.
