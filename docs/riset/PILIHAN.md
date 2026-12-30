# Pilihan S7 untuk LEAD LMS

**Mulai dari yang sudah tersedia.** Dialog, navigasi dan demo sudah bekerja. Nilai tertinggi untuk alat tambahan tetap menunggu gerbang dan M1. Riset per 30 Desember 2026 dengan anggaran Rp0 dan paling banyak 30 peserta. Tidak ada pemasangan, salinan kode, pengiriman materi atau uji kandidat.

[Bukti dan batas pemeriksaan](STATUS.md) · [Katalog](katalog.csv) · [Pertanyaan tiap kelas](TAKSONOMI.md) · [Bobot](PANDUAN.md#baca-dalam-r4a-dan-r4b) · [Gerbang](CARA-MEMILIH.md#3-gerbang) · [Paket LEAD](../../package.json)

## Membaca nilai

Pilihan utama dan cadangan di awal kelas adalah cara menjawab kebutuhan. Angka di bawahnya hanya membandingkan **calon** dari katalog. ≥75 pakai, 55–74 cadangan, <55 tidak. Selisih <5 seri, pilih yang menambah lebih sedikit kode. **Tahan** berarti gerbang belum terbukti. **Gugur** mengalahkan angka. Untuk pilihan lokal tanpa repo tambahan, lisensi dan rilis baru tidak berlaku. Bintang tidak dihitung.

- **K** kecocokan /30 dan **P** kemudahan pasang /15. Baca contoh dan README pada entri yang sama bersama [keputusan](../KEPUTUSAN.md). K penuh untuk tugas langsung, sebagian untuk satu sisi atau pola saja. P penuh bila sudah ada atau berdiri sendiri tanpa perubahan aplikasi. Dukungan di manifest tidak membuktikan integrasi.
- **R** perawatan /20. Masing-masing 5 untuk push dan rilis dalam 180 hari, ≥2 akun pengguna di sepuluh kontributor pertama, serta contoh jawaban pemilik, anggota atau kolaborator kepada pelapor lain. Sampel 40 tiket terbuka terakhir diperbarui termasuk PR, PR disaring, cek komentar awal dua isu teramai. Balasan bisa lama. Klik push untuk status repo dan ≥2 untuk daftar kontributor. Semua repo publik dan tidak diarsipkan saat dicek.
- **A** keamanan /15. Status celah berat terbuka dan perilaku nyata tidak diketahui di semua entri, jadi 0 dan belum lolos. Catatan akses di tiap entri menunjukkan risiko khusus. **D** dokumentasi dan uji /10, 5 untuk contoh konkret dan 5 untuk jejak berkas uji yang ditautkan. Keberadaan uji di pohon berkas tidak membuktikan cakupan atau kelulusan.
- **B** beban /10. Nilai sebagian untuk tanpa tambahan di halaman, dependensi sedikit atau mudah dilepas sesuai contoh. Ukuran bundel terukur, biaya operasi, model, layanan dan kuota yang tidak disebut **tidak ditemukan**, masing-masing 0. Lisensi repo tidak menjamin layanan gratis. Tanda **?** berarti bukti tidak ditemukan dalam sampel, nilainya 0.
- Tanggal memakai publikasi GitHub Latest, disertai entri teratas jika berbeda. Bila kosong, lihat tanggal paket npm jika tersedia. README, lisensi dan contoh mengacu ke revisi yang dibuka. Tautan masalah dan metadata dapat berubah. Tidak membaca semua isu, isi tes atau seluruh kode. Rilis repo gabungan belum tentu rilis komponennya.

## Tampilan dan data contoh

### B1 · Dialog dan tombol yang seragam

**Utama** pakai [Dialog](../../src/components/ui/dialog.tsx) dan [Button](../../src/components/ui/button.tsx) yang ada. **Cadangan** buat sendiri variasi tombol berlabel mengikuti contoh shadcn. Lewati pemasangan koleksi baru.

Keyakinan tinggi. Fokus dialog bertumpuk tetap perlu diperiksa. Nilai ulang jika galeri tidak bisa memulihkan fokus.

#### radix-ui/primitives · 78 (pakai) · tahan

- [README](https://github.com/radix-ui/primitives/blob/c86dc05ec93f24ef1a1475d551124abd7335365a/README.md) · [MIT](https://github.com/radix-ui/primitives/blob/c86dc05ec93f24ef1a1475d551124abd7335365a/LICENSE) · [rilis](https://github.com/radix-ui/primitives/releases) kosong, [@radix-ui/react-dialog 1.3.8 · 2026-12-27](https://registry.npmjs.org/@radix-ui/react-dialog)
- **K 30** Pemicu, judul dan tombol tutup untuk galeri. **P 15** Dialog mendukung React 19 dan sudah ada. [manifest](https://github.com/radix-ui/primitives/blob/c86dc05ec93f24ef1a1475d551124abd7335365a/packages/react/dialog/package.json)
- **R 15** [push 2026-12-28](https://api.github.com/repos/radix-ui/primitives) · [≥2](https://api.github.com/repos/radix-ui/primitives/contributors?per_page=10) · [masalah terbuka](https://github.com/radix-ui/primitives/issues?q=is%3Aissue+is%3Aopen) [#4488](https://github.com/radix-ui/primitives/issues/4488) · balasan ?
- **A 0** Lapisan portal dapat mengubah fokus. **D 10** [contoh](https://github.com/radix-ui/primitives/blob/c86dc05ec93f24ef1a1475d551124abd7335365a/apps/storybook/stories/dialog.stories.tsx#L11) + [uji](https://github.com/radix-ui/primitives/blob/c86dc05ec93f24ef1a1475d551124abd7335365a/e2e/dialog.spec.ts). **B 8** Tidak ada paket tambahan untuk dialog yang ada.

#### shadcn-ui/ui · 64 (cadangan) · tahan

- [README](https://github.com/shadcn-ui/ui/blob/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/README.md) · [MIT](https://github.com/shadcn-ui/ui/blob/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/LICENSE.md) · [shadcn@4.24.1 · 2026-12-04](https://github.com/shadcn-ui/ui/releases/tag/shadcn%404.24.1)
- **K 24** Tombol ikon dengan label aksesibel. **P 10** Contoh Radix memakai jalur gaya sendiri, aplikasi contoh React 19. [manifest](https://github.com/shadcn-ui/ui/blob/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/apps/v4/package.json)
- **R 15** [push 2026-12-29](https://api.github.com/repos/shadcn-ui/ui) · [≥2](https://api.github.com/repos/shadcn-ui/ui/contributors?per_page=10) · [masalah terbuka](https://github.com/shadcn-ui/ui/issues?q=is%3Aissue+is%3Aopen) [#13219](https://github.com/shadcn-ui/ui/issues/13219) · balasan ?
- **A 0** Jangan izinkan alat pembuat komponen menulis berkas. **D 10** [contoh](https://github.com/shadcn-ui/ui/blob/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/apps/v4/examples/radix/button-demo.tsx#L5) + [uji](https://github.com/shadcn-ui/ui/blob/00d00f6a6c64c5854dcfa5be1351d9f00c57383c/apps/v4/lib/registry-health/blob.test.ts). **B 5** Satu pola cukup, impor koleksi menambah pemeliharaan.

### B2 · Keyboard, kontras dan teks

**Utama** periksa manual Tab, Esc, kontras dan bahasa Indonesia dengan [standar layar](../DESAIN.md). **Cadangan** axe-core untuk memeriksa keadaan dialog yang berubah. Buat daftar pasangan warna sendiri dan lewati alat terjemahan untuk satu bahasa.

Keyakinan sedang. Pemeriksaan manual bisa melewatkan nama aksesibel. Ubah bila ada kegagalan berulang. MPL-2.0 kuning, periksa kewajiban berkas yang diubah dan dibagikan sebelum pemakaian.

#### dequelabs/axe-core · 69 (cadangan) · tahan

- [README](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/README.md) · [MPL-2.0](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/LICENSE) · [v4.14.1 · 2026-11-16](https://github.com/dequelabs/axe-core/releases/tag/v4.14.1)
- **K 26** Aturan WCAG 2.2 dan laporan pelanggaran setelah tampilan berubah, sebagian perlu manusia. **P 13** Bisa pada halaman uji, perlu pemanggilan per keadaan.
- **R 15** [push 2026-12-30](https://api.github.com/repos/dequelabs/axe-core) · [≥2](https://api.github.com/repos/dequelabs/axe-core/contributors?per_page=10) · [masalah terbuka](https://github.com/dequelabs/axe-core/issues?q=is%3Aissue+is%3Aopen) [#4975](https://github.com/dequelabs/axe-core/issues/4975) · balasan ?
- **A 0** Pemeriksa dapat membaca isi halaman. **D 10** [contoh](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/README.md#L45) + [uji](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/test/act-rules/text-contrast-afw4f7.spec.js). **B 5** Cukup di pengujian.

#### bbc/color-contrast-checker · 54 (tidak) · tahan

- [README](https://github.com/bbc/color-contrast-checker/blob/f5d1b29c5da5b6f8359d36d1826cbdae8380ca85/README.md) · [Apache-2.0](https://github.com/bbc/color-contrast-checker/blob/f5d1b29c5da5b6f8359d36d1826cbdae8380ca85/LICENSE) · [2.1.0 · 2021-09-10](https://github.com/bbc/color-contrast-checker/releases/tag/2.1.0)
- **K 17** Menguji pasangan warna AA dan rasio khusus, tanpa keyboard. **P 12** Fungsi terpisah, dukungan tipe belum jelas (#17).
- **R 10** [push 2026-12-01](https://api.github.com/repos/bbc/color-contrast-checker) · [≥2](https://api.github.com/repos/bbc/color-contrast-checker/contributors?per_page=10) · [masalah terbuka](https://github.com/bbc/color-contrast-checker/issues?q=is%3Aissue+is%3Aopen) [#17](https://github.com/bbc/color-contrast-checker/issues/17) · balasan ?
- **A 0** Contoh cukup dua warna, rilis lama. **D 10** [contoh](https://github.com/bbc/color-contrast-checker/blob/f5d1b29c5da5b6f8359d36d1826cbdae8380ca85/README.md#L35) + [uji](https://github.com/bbc/color-contrast-checker/blob/f5d1b29c5da5b6f8359d36d1826cbdae8380ca85/test/color-contrast-checker.js). **B 5** Lepas bersama pemeriksaan warna.

### B4 · Kedalaman tanpa menghalangi materi

**Utama** buat sendiri bayangan statis pada kartu. **Cadangan** pola gulir CSS Dolly dengan isi tetap terlihat. Hilangkan gerak bila tidak membantu membaca progres.

Keyakinan sedang. Bayangan tidak menunjukkan urutan. Pertimbangkan gerak hanya jika urutan membingungkan. Dolly dan Motion seri, CSS menambah lebih sedikit kode aplikasi.

#### eakbulut/dolly · 67 (cadangan) · tahan

- [README](https://github.com/eakbulut/dolly/blob/9bfb23a7276211a1690c3857276261162aa67b60/README.md) · [MIT](https://github.com/eakbulut/dolly/blob/9bfb23a7276211a1690c3857276261162aa67b60/LICENSE) · [v0.5.0 · 2026-12-26](https://github.com/eakbulut/dolly/releases/tag/v0.5.0)
- **K 24** Saat linimasa gulir tidak tersedia konten tetap muncul. **P 15** Atribut HTML dan CSS mandiri.
- **R 10** [push 2026-12-26](https://api.github.com/repos/eakbulut/dolly) · [<2](https://api.github.com/repos/eakbulut/dolly/contributors?per_page=10) · [masalah terbuka](https://github.com/eakbulut/dolly/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Periksa gerak terbatas dan visibilitas saat menggulir. **D 10** [contoh](https://github.com/eakbulut/dolly/blob/9bfb23a7276211a1690c3857276261162aa67b60/README.md#L7) + [uji](https://github.com/eakbulut/dolly/blob/9bfb23a7276211a1690c3857276261162aa67b60/test/moves.test.mjs). **B 8** Tanpa JavaScript atau dependensi menurut README.

#### motiondivision/motion · 64 (cadangan) · tahan

- [README](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/README.md) · [MIT](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/LICENSE.md) · [rilis](https://github.com/motiondivision/motion/releases) kosong, [motion 15.0.4 · 2026-12-30](https://registry.npmjs.org/motion)
- **K 22** Perpindahan posisi dan transisi tata letak, berlebih untuk satu kartu. **P 12** React 19 di framer-motion, contoh memakai motion/react. [manifest](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/packages/framer-motion/package.json)
- **R 15** [push 2026-12-30](https://api.github.com/repos/motiondivision/motion) · [≥2](https://api.github.com/repos/motiondivision/motion/contributors?per_page=10) · [masalah terbuka](https://github.com/motiondivision/motion/issues?q=is%3Aissue+is%3Aopen) [#4162](https://github.com/motiondivision/motion/issues/4162) · balasan ?
- **A 0** Perhatikan antrean animasi tab latar (#4162). **D 10** [contoh](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/README.md#L45) + [uji](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/packages/framer-motion/src/animation/__tests__/animate-waapi.test.ts). **B 5** Paket tambahan bisa dibatasi pada komponen.

### C1 · Formulir dan data contoh

**Utama** gunakan [demoFetch](../../src/demo/index.ts), navigasi dan validasi HTML yang ada. **Cadangan** React Hook Form untuk editor dengan banyak kolom. Buat pesan galat sendiri. Tunda cache kedua.

Keyakinan tinggi. Validasi sederhana sulit untuk kolom saling bergantung. Tinjau lagi bila editor membutuhkan kelompok pertanyaan dinamis.

#### react-hook-form/react-hook-form · 71 (cadangan) · tahan

- [README](https://github.com/react-hook-form/react-hook-form/blob/109a78c543b4bb48e56a372c7aaa104317e2bafd/README.md) · [MIT](https://github.com/react-hook-form/react-hook-form/blob/109a78c543b4bb48e56a372c7aaa104317e2bafd/LICENSE) · [v7.94.0 · 2026-12-18](https://github.com/react-hook-form/react-hook-form/releases/tag/v7.94.0) + [v8.0.0-beta.6 · 2026-12-18](https://github.com/react-hook-form/react-hook-form/releases/tag/v8.0.0-beta.6)
- **K 26** Pesan wajib isi dan pola masukan mendukung editor materi. **P 13** Mendukung React 19, integrasi Zod tetap perlu dicek. [manifest](https://github.com/react-hook-form/react-hook-form/blob/109a78c543b4bb48e56a372c7aaa104317e2bafd/package.json)
- **R 15** [push 2026-12-30](https://api.github.com/repos/react-hook-form/react-hook-form) · [≥2](https://api.github.com/repos/react-hook-form/react-hook-form/contributors?per_page=10) · [masalah terbuka](https://github.com/react-hook-form/react-hook-form/issues?q=is%3Aissue+is%3Aopen) [#14324](https://github.com/react-hook-form/react-hook-form/issues/14324) · balasan ?
- **A 0** Contoh mencetak data isian, hindari di aplikasi. **D 10** [contoh](https://github.com/react-hook-form/react-hook-form/blob/109a78c543b4bb48e56a372c7aaa104317e2bafd/README.md#L36) + [uji](https://github.com/react-hook-form/react-hook-form/blob/109a78c543b4bb48e56a372c7aaa104317e2bafd/e2e/basic.spec.ts). **B 7** README menyebut tanpa dependensi.

#### TanStack/query · 57 (cadangan) · tahan

- [README](https://github.com/TanStack/query/blob/d2a72c7d6a811baa3087fd31a904c9621bee7083/README.md) · [MIT](https://github.com/TanStack/query/blob/d2a72c7d6a811baa3087fd31a904c9621bee7083/LICENSE) · [release-2026-12-27-2030 · 2026-12-27](https://github.com/TanStack/query/releases/tag/release-2026-12-27-2030)
- **K 20** Status muat, galat dan pengambilan ulang katalog. **P 10** React 19, perlu penyedia cache dan penyelarasan peran. [manifest](https://github.com/TanStack/query/blob/d2a72c7d6a811baa3087fd31a904c9621bee7083/packages/react-query/package.json)
- **R 15** [push 2026-12-30](https://api.github.com/repos/TanStack/query) · [≥2](https://api.github.com/repos/TanStack/query/contributors?per_page=10) · [masalah terbuka](https://github.com/TanStack/query/issues?q=is%3Aissue+is%3Aopen) [#7814](https://github.com/TanStack/query/issues/7814) · balasan ?
- **A 0** Contoh memakai penyimpanan browser hingga lintas sesi. **D 10** [contoh](https://github.com/TanStack/query/blob/d2a72c7d6a811baa3087fd31a904c9621bee7083/examples/react/basic/src/index.tsx#L9) + [uji](https://github.com/TanStack/query/blob/d2a72c7d6a811baa3087fd31a904c9621bee7083/packages/react-query/src/__tests__/useQuery.test.tsx). **B 2** Cache persisten pada contoh menambah lapisan.
