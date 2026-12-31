# Explore dan detail modul · S12

Di cabang `s12-explore`, jalankan `bun run demo`. Dari Home pilih Karyawan → Explore Learning, atau Ctrl+K → Explore → Enter. Untuk contoh yang bisa dibagikan, tambahkan `?search=Laporan&category=soft-skills&level=L2&duration=medium&mode=hybrid&tier=standard&sort=title#/explore` setelah garis miring terakhir alamat demo. Pilih M02. Sebelum penggabungan, versi Pages belum menampilkan perubahan ini.

| Chromium dengan gerak terbatas | 390 × 844 | 768 × 1.024 | 1.440 × 900 |
|---|---|---|---|
| Pencarian Grafik | [Explore](s12/explore-390.png) | [Explore](s12/explore-768.png) | [Explore](s12/explore-1440.png) |
| M01 saat belajar | [Detail](s12/detail-390.png) | [Detail](s12/detail-768.png) | [Detail](s12/detail-1440.png) |
| Kembali ke M11, posisi vertikal sebelum dan sesudah | 3.934 px | 1.850 px | 1.122 px |

## Hasil dari menu peserta

- Di 390 px, kombinasi pada tautan di atas menghasilkan satu kartu M02 setelah muat ulang. Hapus kategori, level, durasi, cara, beban, urutan dan pencarian satu per satu. Alamat bersih dan 12 kartu kembali. Urutan XP tertinggi, tersingkat dan A–Z masing-masing menempatkan M04, M05 dan M10 di awal. Reset semua memulihkan urutan katalog. Di desktop, pindah ke Home membersihkan pencarian Rapat. Kembali memulihkan M06. Masuk langsung ke `?search=Waktu#/explore/module/3` lalu Kembali menampilkan M03.
- Ulangi [temuan S9](riset/UJI-S9.md) di 390 px dengan menunda pembacaan JSON Grafik 900 md dalam memori Chromium. Setelah permintaan berjalan, ketik Rapat. Kerangka memuat terlihat dan M06 bertahan setelah respons lama selesai. Kata tanpa hasil menampilkan saran. Simulasikan kegagalan pembacaan JSON saat reset, tekan Enter di Coba lagi, 12 modul kembali. Sampul rusak diganti ikon, judul 150 karakter membungkus dan M01 tetap bisa dibuka. Simulasi hanya di browser.
- Ketik Contoh, gulir ke M11 dan tekan Enter. Kembali di layar dan Ctrl+K → Explore → Enter mengembalikan pencarian, fokus kartu dan posisi pada tabel. Tombol Back browser juga memulihkan M01 setelah mencari Grafik. Esc di pencarian menu mengembalikan fokus M02. Di ketiga lebar tidak ada luapan halaman pada ukuran biasa maupun pembesaran isi 200% dengan CSS zoom. Tidak ada animasi aktif pada tangkapan dengan gerak terbatas. Sampel teks utama pada latar solid dari gaya terhitung minimal 5,79 banding 1. Teks putih tombol saat disorot di atas biru merek 9,14 banding 1. Tidak terlihat galat konsol atau permintaan API asli dalam alur tersebut.
- Di desktop pilih Peserta dari Home. Cocokkan XP dengan Lihat profil, kembali, lalu buka Explore dan hitung kartu selesai. Pada detail, Tab dari judul menuju satu aksi utama. Enter memindahkan fokus ke tahap yang tercantum. Kembali ke Home tidak menambah XP. Jalur langsung Home ke ruang belajar tetap terpisah.

| Peserta | XP Home dan Profile | Selesai | Modul | Terkunci | Aksi | Tujuan |
|---|---:|---:|---|---:|---|---|
| Baru | 0 | 0 | M02 | 1 | Mulai | Bacaan awal |
| Sedang belajar | 100 | 1 | M01 | 2 | Lanjutkan | Urutkan langkah |
| Semua modul selesai | 1.250 | 12 | M03 | 0 | Ulas | Catat tenggat semua tugas hari ini |

M01 dan M02 mempertahankan evaluasi wajib dengan ambang 80%. Sepuluh modul lain memakai empat tahap contoh asli per modul. Tidak ada lembar kerja pada data katalog demo. Rincian mengikuti data, termasuk durasi dan syarat. Aksi membuka ruang belajar yang sudah ada. Pengiriman tugas dan perubahan progres demo tidak termasuk uji ini.

## Pemeriksaan teknis

Linux cloud, Bun 1.5.0 sementara, Node 24.22.3, 405 paket terkunci dari `bun install --frozen-lockfile --ignore-scripts`. Tanpa perubahan paket. `bun run lint`, `bun src/demo/check.ts` (termasuk durasi, XP dan kunci 12 modul), `node --test src/lib/exploreUrl.test.mjs` (6/6), `git diff --check`, `bun run build` dan `bun run build --mode demo --base=/lead-lms/` lulus. Folder keluaran dipisahkan. Pemeriksaan lewat `bun run preview --host 127.0.0.1 --base=/lead-lms/` dan Playwright yang tersedia. Peringatan bundel di atas 500 kB tetap ada.

Byte gzip dengan Node zlib, dibandingkan [S11](UJI-S11.md). Pada 7c34891, index biasa 211.476 → 213.263, demo 200.411 → 202.273 ditambah data 14.515 → 15.258. Total demo 214.926 → 217.531 (+1,21%).

1. Putaran awal menemukan Ctrl+K dari detail kehilangan posisi serta terlalu banyak ruang untuk filter di ponsel. Gunakan riwayat yang sama dengan Kembali dan pilihan kategori ringkas saat ruang terbatas.
2. Uji ulang tiga lebar, tiga status, respons terbalik dan kegagalan di atas lulus. Tanpa efek galeri. Rujukan implementasi untuk mengabaikan respons lama, memperbarui alamat dan memulihkan fokus ada di [React](https://react.dev/reference/react/useEffect#fetching-data-with-effects), [MDN History](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) dan [MDN focus](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus).

Belum diuji di HP fisik, pembaca layar, font eksternal, akun baru atau dengan data nyata. Autentikasi, penilaian, akses server dan penyimpanan XP tidak diubah atau diuji di server. Bukti XP terbatas pada mode contoh. Pemeriksaan Actions ada di PR.
