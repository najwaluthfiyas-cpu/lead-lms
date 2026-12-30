# Teknik visual

Kelas **B4**. Pemilik ingin teknik di bawah ini minimal ikut dinilai, lalu ChatGPT mengeksplorasi lebih jauh.

## Daftar minimal
| No | Teknik | Cara kerja | Titik uji di LMS |
|---|---|---|---|
| V01 | 2.5D berlapis | Beberapa gambar transparan ditumpuk dan bergerak dengan kecepatan berbeda | Sampul Home |
| V02 | Ruang 3D CSS | `perspective`, `preserve-3d`, `translateZ` | Sampul modul, rak buku |
| V03 | Kartu miring | Sudut kartu mengikuti kursor, dengan pantulan cahaya | Lencana, kartu level |
| V04 | Animasi gulir CSS | `animation-timeline: scroll()` atau `view()` | Perjalanan belajar L1 sampai L4 |
| V05 | Deretan gambar | Bingkai video digambar ke `<canvas>` sesuai posisi gulir | Pembuka satu modul unggulan |
| V06 | Peta kedalaman | Satu foto dan peta jarak, digeser oleh shader | Foto sampul modul |
| V07 | SDF raymarching | Bentuk dihitung rumus di shader, tanpa gambar | Latar perayaan naik level |
| V08 | Filter SVG | `feDisplacementMap` membengkokkan teks atau gambar | Tekstur lencana |
| V09 | Isometrik | Grid dimiringkan dengan `rotateX` dan `rotateZ` | Peta kategori belajar |
| V10 | 3D penuh | Model diputar bebas dengan WebGL | Pembanding, dan materi yang bendanya perlu diputar |
| V11 | Warna berubah halus | `@property` dan variabel CSS | Perpindahan kategori |
| V12 | Transisi antarhalaman | View Transitions API | Kartu modul membesar menjadi halaman detail |

Pola interaksi yang juga dinilai:
| Pola | Padanan di LMS |
|---|---|
| Penggeser waktu | Perjalanan belajar per bulan atau per level |
| Titik klik pada gambar | Materi mengenal alat, ruangan, atau tampilan aplikasi |
| Pengganti varian | Pindah antara Soft Skills dan Supporting Technical Skills |
| Penyusun paket | Menyusun rencana belajar dari beberapa modul |

Ide 15 lini bisnis dan situs penjualan berasal dari proyek lain. Yang dipakai di sini hanya tekniknya.

## Eksplorasi tambahan
Temukan minimal **8 teknik atau pola lain** di luar daftar. Mulailah dari arah ini, lalu lanjutkan sendiri: animasi vektor interaktif, partikel ringan, ilustrasi yang bereaksi terhadap kemajuan, tipografi bergerak, grafik yang bercerita, video transparan, dan peta pengetahuan.

## Hasil yang diminta
Tulis `HASIL-VISUAL.md`. Untuk tiap teknik:
1. Penjelasan teknis singkat dan 2 sampai 3 saudara dekatnya.
2. **Satu demo langsung**, **satu video**, dan **satu sumber kode atau dokumen**. Tautkan ke bagian yang memperlihatkan tekniknya, bukan ke halaman depan.
3. Contoh di aplikasi belajar atau produk nyata, bila ada.
4. Dukungan browser beserta tanggal cek.
5. Nilai menurut `CARA-MEMILIH.md`, lalu keputusan: pakai, cadangan, atau tidak.

Aturan tautan: buka satu per satu sebelum dicantumkan. Menit video hanya ditulis bila terlihat dari bab, transkrip, atau deskripsinya. Bila video tidak bisa diputar oleh Anda, tulis "isi video belum ditonton". Yang tidak ditemukan ditulis "tidak ditemukan".

## Galeri uji
Penilaian di atas kertas tidak cukup untuk tampilan. Setelah pemilik menyetujui (tahap R7), buat halaman **Galeri teknik** yang hanya ada di mode contoh:
- Berisi 5 teknik bernilai tertinggi, minimal 3 di antaranya dari V01 sampai V12.
- Isinya konten LMS, bukan botol atau produk toko. Tiap teknik berdampingan dengan versi datarnya.
- Tampilkan ukuran berkas dan tombol untuk mematikan gerak.
- Aset sementara memakai SVG buatan sendiri. Gambar akhir dibuat ChatGPT atau Gemini.
- Pemilik mencobanya di HP dan laptop, lalu memilih. Hanya yang dipilih masuk ke halaman sebenarnya.

## Batas untuk LMS
Boleh di sampul Home, sampul modul, lencana, dan perayaan pencapaian. **Tidak di ruang belajar, kuis, formulir, dan halaman admin**, karena gerak di sana mengganggu konsentrasi.

| Batas | Angka |
|---|---|
| Efek bergerak bersamaan di satu layar | 1 |
| Tambahan JavaScript per halaman, terkompresi | 50 kB. WebGL dimuat terpisah saat diperlukan |
| Gambar 2.5D per layar | 300 kB total |
| Deretan gambar | 1,5 MB, dimuat setelah diminta, tidak otomatis di HP |
| Kelancaran di HP kelas menengah | Minimal 50 bingkai per detik |
| Kinerja halaman | LCP 2,5 detik, INP 200 md, CLS 0,1 ([Core Web Vitals](https://web.dev/articles/vitals)) |

Selain tiga angka Core Web Vitals, batas ini usulan proyek dan boleh diubah dengan hasil ukur.

- Hormati `prefers-reduced-motion`: tampilkan gambar diam yang tetap bagus.
- Gerak otomatis lebih dari 5 detik harus bisa dihentikan ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)).
- Informasi tidak boleh hanya ada di efeknya.
- Utamakan `transform` dan `opacity`. `will-change` hanya bila terbukti perlu ([panduan web.dev](https://web.dev/articles/animations-guide)).

## Fakta yang sudah diperiksa (30 Desember 2026)
- `animation-timeline` berstatus [Baseline baru tersedia sejak Oktober 2026](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline). Firefox mendukung mulai versi 159 dan Safari iOS mulai 26.0, sekitar [90% pengguna](https://caniuse.com/mdn-css_properties_animation-timeline_scroll). Tetap perlu cadangan dengan `@supports`.
- Demo V04 yang bisa langsung dibuka: [Cover Flow](https://scroll-driven-animations.style/demos/cover-flow/css/), [kartu bertumpuk](https://scroll-driven-animations.style/demos/stacking-cards/css/), [paralaks](https://scroll-driven-animations.style/demos/parallax-carousel/css/), [sepatu 3D](https://scroll-driven-animations.style/demos/3d-shoe-explorer/css/).
- Benih repo:

| Repo | Lisensi di GitHub | Push terakhir | Catatan |
|---|---|---|---|
| `motiondivision/motion` | MIT | 2026-12-30 | Animasi React |
| `pixijs/pixijs` | MIT | 2026-12-23 | V06 |
| `pmndrs/react-three-fiber` | MIT | 2026-12-08 | V10 |
| `rive-app/rive-wasm` | MIT | 2026-12-30 | Animasi interaktif. Editornya layanan terpisah |
| `micku7zu/vanilla-tilt.js` | MIT | 2024-03-01 | V03. Lama tidak diperbarui |
| `greensock/GSAP` | `PERIKSA` | 2026-11-04 | Lisensi khusus, baca dulu |
| `akella/fake3d` | `PERIKSA` | 2020-01-05 | V06. Pelajari polanya saja |

## Klaim yang harus diperiksa ulang
Dari obrolan dengan AI lain, belum terbukti:
- "WebP 30 sampai 50% lebih kecil daripada PNG" dan "tanpa lag di HP murah". Ukur dengan aset sendiri.
- `translate3d` dengan `will-change` untuk semua lapisan. Panduan web.dev menyarankan sebaliknya: seperlunya saja.
- Contoh kode yang diberikan memasang `overflow: hidden` pada wadah `preserve-3d`, padahal penjelasannya sendiri melarang itu karena ruang 3D menjadi datar. Jangan disalin.
