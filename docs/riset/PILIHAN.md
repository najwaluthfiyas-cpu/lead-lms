# Pilihan S7 untuk LEAD LMS

**Mulai dari yang sudah tersedia.** Dialog, navigasi dan demo sudah bekerja. Alat baru harus lolos pemeriksaan dan mendapat persetujuan pemilik di M1. Riset per 30 Desember 2026 dengan anggaran Rp0 dan paling banyak 30 peserta. Tidak ada pemasangan, salinan kode, pengiriman materi atau uji kandidat.

[Bukti dan batas pemeriksaan](STATUS.md#s7-r4a-dan-r4b) · [Katalog](katalog.csv) · [Pertanyaan tiap kelas](TAKSONOMI.md) · [Bobot](PANDUAN.md#baca-dalam-r4a-dan-r4b) · [Gerbang](CARA-MEMILIH.md#3-gerbang) · [Paket LEAD](../../package.json)

## Cari berdasarkan kebutuhan

Dari 215 repo, **42 calon** dibaca lebih jauh. Sebanyak **29 ditahan** untuk pemeriksaan lanjutan dan **13 gugur**. Belum ada yang mendapat izin pemasangan. D3 tidak punya calon.

| Kebutuhan | Langsung ke catatan |
|---|---|
| Belajar | [A1 Modul](#a1--dari-penyusunan-modul-ke-peserta) · [A2 Aktivitas](#a2--aktivitas-dan-umpan-balik) · [A3 Pencarian](#a3--pencarian-komunitas-dan-pencapaian) |
| Tampilan | [B1 Komponen](#b1--dialog-dan-tombol-yang-seragam) · [B2 Aksesibilitas](#b2--keyboard-kontras-dan-teks) · [B3 Laporan](#b3--ringkasan-laporan) · [B4 Gerak](#b4--kedalaman-tanpa-menghalangi-materi) |
| Aplikasi | [C1 Formulir](#c1--formulir-dan-data-contoh) · [C2 Server](#c2--membatasi-permintaan) · [C3 Data](#c3--migrasi-dan-pemulihan) |
| Perlindungan | [D1 Hak akses](#d1--hak-baca-dan-perubahan) · [D2 Paket](#d2--rahasia-dan-paket) · [D3 Privasi](#d3--data-pribadi-dan-audit) |
| Operasi | [E1 Uji](#e1--menguji-alur-dan-aturan) · [E2 Rilis](#e2--pratinjau-dan-rilis) · [E3 Pemantauan](#e3--mengetahui-gangguan) |
| AI | [F1 Jawaban](#f1--jawaban-dari-materi) · [F2 Skill](#f2--bantuan-untuk-pengerja) |
| Skill a–d | [Rencana](#f2a--memecah-pekerjaan) · [Teks layar](#f2b--alur-dan-teks-layar) · [React](#f2c--perilaku-react) · [Browser](#f2d--uji-browser) |
| Skill e–h | [Tinjauan](#f2e--meninjau-perubahan) · [Migrasi](#f2f--menilai-perubahan-postgresql) · [Rilis](#f2g--pemeriksaan-otomatis-dan-rilis) · [Dokumentasi](#f2h--serah-terima) |

## Membaca nilai

Pilihan utama dan cadangan di awal kelas adalah cara menjawab kebutuhan. Angka di bawahnya hanya membandingkan **calon** dari katalog. ≥75 pakai, 55–74 cadangan, <55 tidak. Selisih <5 seri, pilih yang menambah lebih sedikit kode. **Tahan** berarti gerbang belum terbukti. **Gugur** mengalahkan angka. Untuk pilihan lokal tanpa repo tambahan, lisensi dan rilis baru tidak berlaku. Bintang tidak dihitung.

- **K** kecocokan /30 dan **P** kemudahan pasang /15. Baca contoh dan README pada entri yang sama bersama [keputusan](../KEPUTUSAN.md). K penuh untuk tugas langsung, sebagian untuk satu sisi atau pola saja. P penuh bila sudah ada atau berdiri sendiri tanpa perubahan aplikasi. Dukungan di manifest tidak membuktikan integrasi.
- **R** perawatan /20. Masing-masing 5 untuk push dan rilis dalam 180 hari, ≥2 akun pengguna di sepuluh kontributor pertama, serta contoh jawaban pemilik, anggota atau kolaborator kepada pelapor lain. Sampel 40 tiket terbuka terakhir diperbarui termasuk PR, PR disaring, cek komentar awal dua isu teramai. Balasan bisa lama. Klik push untuk status repo dan ≥2 untuk daftar kontributor. Semua repo publik dan tidak diarsipkan saat dicek.
- **A** keamanan /15. Status celah berat terbuka dan perilaku nyata tidak diketahui di semua entri, jadi 0 dan belum lolos. Catatan akses di tiap entri menunjukkan risiko khusus. **D** dokumentasi dan uji /10, 5 untuk contoh konkret dan 5 untuk jejak berkas uji yang ditautkan. Keberadaan uji di pohon berkas tidak membuktikan cakupan atau kelulusan.
- **B** beban /10. Nilai sebagian untuk tanpa tambahan di halaman, dependensi sedikit atau mudah dilepas sesuai contoh. Ukuran bundel terukur, biaya operasi, model, layanan dan kuota yang tidak disebut **tidak ditemukan**, masing-masing 0. Lisensi repo tidak menjamin layanan gratis. Nomor isu adalah laporan yang belum direproduksi. Tanda **?** berarti bukti tidak ditemukan dalam sampel, nilainya 0.
- Tanggal memakai publikasi GitHub Latest, disertai entri teratas jika berbeda. Bila kosong, lihat tanggal paket npm jika tersedia. README, lisensi dan contoh mengacu ke revisi yang dibuka. Tautan masalah dan metadata dapat berubah. Angka kontribusi menghitung akun bertipe User, bukan bukti ada dua pengelola aktif. Tidak membaca semua isu, isi tes atau seluruh kode. Rilis repo gabungan belum tentu rilis komponennya. Tanggal tidak ditemukan bila tidak ada publikasi pada sumber yang diperiksa. Tidak menggantinya dengan tanggal push.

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

- [README](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/README.md) · [MIT](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/LICENSE.md) · [rilis](https://github.com/motiondivision/motion/releases) kosong, [motion 15.0.4 · 2026-12-30](https://registry.npmjs.org/motion) · [Motion MIT](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/packages/motion/LICENSE.md) · [Framer Motion MIT](https://github.com/motiondivision/motion/blob/4a149e2eb8cefef2336191655e98ad809673872d/packages/framer-motion/LICENSE.md)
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

## F2 · Bantuan untuk pengerja

**Utama** gunakan [kartu sesi](../PETA-SESI.md) dan [panduan](../PANDUAN-CODER.md). **Cadangan** tulis daftar periksa singkat di kartu jika ada kesalahan berulang. Lewati pemasangan koleksi. Keyakinan tinggi karena alur serah terima sudah ada, tetapi ketergantungan pada ketelitian pembaca bisa mengubah pilihan jika langkah penting terlewat.

Satu repo dihitung sekali. Nama skill tercantum di tiap entri. Penilaian terbatas pada skill tersebut atau spesifikasi untuk standar. Acuan [OWASP Agentic Skills Top 10](https://owasp.github.io/www-project-agentic-skills-top-10/) untuk asal, izin, jaringan dan pemeriksaan versi. SKILL.md dan skrip terkait dibaca secara statis sepanjang berkas dengan penelusuran teks, lalu bagian relevan ditinjau. Angka dalam kurung menunjukkan jumlah baris. Contoh bisa berupa langkah atau format keluaran dalam skill itu sendiri. Berkas rujukan, pemasang, skill lain dan alat pengembangan repo di luar cakupan tidak ditinjau seluruhnya. Lisensi mengacu pada akar repo kecuali disebut tersendiri. Tanpa lisensi khusus yang ditemukan, cakupan materi pihak ketiga tetap belum diketahui.

### F2a · Memecah pekerjaan

**Utama** gunakan satu kartu. **Cadangan** buat sendiri daftar berkas, hasil dan cara memeriksanya. Hindari penerbitan tiket dan antrean lain.

Keyakinan tinggi. Kartu bisa terlalu besar jika dua hasil bisa diuji terpisah. Itu alasan untuk memecah langkah.

#### coleam00/skills · 33 (tidak) · gugur

- [README](https://github.com/coleam00/skills/blob/502ed5557c482435bb732397a75de129950ab4cf/README.md) · [MIT](https://github.com/coleam00/skills/blob/502ed5557c482435bb732397a75de129950ab4cf/LICENSE) · [rilis](https://github.com/coleam00/skills/releases) tidak ditemukan · Skill `plan-create-stories`
- **K 16** Memecah kebutuhan menjadi tiket dengan kriteria. **P 4** Mengasumsikan Jira atau GitHub dan daftar tugas tambahan.
- **R 5** [push 2026-12-16](https://api.github.com/repos/coleam00/skills) · [<2](https://api.github.com/repos/coleam00/skills/contributors?per_page=10) · [masalah terbuka](https://github.com/coleam00/skills/issues?q=is%3Aissue+is%3Aopen) [#25](https://github.com/coleam00/skills/issues/25) · balasan ?
- **A 0** Bisa menerbitkan isi kebutuhan setelah konfirmasi. Tidak diizinkan di sini. **D 5** [contoh](https://github.com/coleam00/skills/blob/502ed5557c482435bb732397a75de129950ab4cf/.claude/skills/plan-create-stories/SKILL.md#L40) · uji ? · [SKILL.md (86 baris)](https://github.com/coleam00/skills/blob/502ed5557c482435bb732397a75de129950ab4cf/.claude/skills/plan-create-stories/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 3** Teks pendek, administrasi tiket berulang.

#### obra/superpowers · 53 (tidak) · gugur

- [README](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/README.md) · [MIT](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/LICENSE) · [v7.1.0 · 2026-12-12](https://github.com/obra/superpowers/releases/tag/v7.1.0) · Skill `writing-plans`
- **K 21** Menyandingkan berkas, pengujian dan hasil tiap langkah. **P 5** Mengharapkan dokumen baru dan skill pelaksana lain.
- **R 20** [push 2026-12-25](https://api.github.com/repos/obra/superpowers) · [≥2](https://api.github.com/repos/obra/superpowers/contributors?per_page=10) · [masalah terbuka](https://github.com/obra/superpowers/issues?q=is%3Aissue+is%3Aopen) [#2398](https://github.com/obra/superpowers/issues/2398) · [balasan](https://github.com/obra/superpowers/issues/2377#issuecomment-7781797622)
- **A 0** Penyerahan ke agen lain tidak sesuai batas riset. **D 5** [contoh](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-plans/SKILL.md#L92) · uji ? · [SKILL.md (204 baris)](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-plans/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 2** Duplikasi kartu dan peninjauan.

### F2b · Alur dan teks layar

**Utama** periksa sendiri kalimat sesudah aksi gagal atau terputus. **Cadangan** tinjau pola pemulihan oil-ux. Hindari sistem desain kedua.

Keyakinan sedang. Kalimat yang jelas belum menjamin pengguna bisa melanjutkan. Tinjau lagi bila progres sulit ditemukan setelah kembali.

#### oil-oil/oil-ui · 65 (cadangan) · tahan

- [README](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/README.md) · [MIT](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/LICENSE) · [v0.39.0 · 2026-12-30](https://github.com/oil-oil/oil-ui/releases/tag/v0.39.0) · [MIT oil-ux](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/LICENSE) · Skill `oil-ux`
- **K 26** Memeriksa apakah pengguna bisa melanjutkan dan membedakan simulasi dari hasil tersimpan. **P 12** Panduan alur mandiri, bahasa dan penyerahan desain perlu disesuaikan.
- **R 15** [push 2026-12-30](https://api.github.com/repos/oil-oil/oil-ui) · [≥2](https://api.github.com/repos/oil-oil/oil-ui/contributors?per_page=10) · [masalah terbuka](https://github.com/oil-oil/oil-ui/issues?q=is%3Aissue+is%3Aopen) [#51](https://github.com/oil-oil/oil-ui/issues/51) · balasan ?
- **A 0** Peninjauan mandiri terpisah memerlukan pelaksana lain, jangan kirim layar. **D 5** [contoh](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/SKILL.md#L70) · uji ? · [SKILL.md (87 baris)](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 7** Pedoman teks, tanpa skrip di subfolder.

#### plugin87/ux-ui-agent-skills · 41 (tidak) · gugur

- [README](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/README.md) · [MIT](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/LICENSE) · [v3.1.1 · 2026-11-18](https://github.com/plugin87/ux-ui-agent-skills/releases/tag/v3.1.1) · Skill `design-review`
- **K 21** Mengurutkan temuan visual dan membandingkan warna. **P 3** Perhitungan memakai Python, evaluasi lengkap bergantung pada kit.
- **R 10** [push 2026-12-24](https://api.github.com/repos/plugin87/ux-ui-agent-skills) · [<2](https://api.github.com/repos/plugin87/ux-ui-agent-skills/contributors?per_page=10) · [masalah terbuka](https://github.com/plugin87/ux-ui-agent-skills/issues?q=is%3Aissue+is%3Aopen) [#37](https://github.com/plugin87/ux-ui-agent-skills/issues/37) · balasan ?
- **A 0** Instruksi npx dapat mengunduh dan menjalankan alat. Skrip kontras sendiri membaca warna dari argumen. **D 5** [contoh](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/.claude/skills/design-review/SKILL.md#L29) · uji ? · [SKILL.md (40 baris)](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/.claude/skills/design-review/SKILL.md) · skrip [contrast.py (68)](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/scripts/contrast.py) · [alur tinjauan](https://github.com/plugin87/ux-ui-agent-skills/blob/615d3196cb8d69641df11424bf77111712619dfb/workflows/design-review.md). **B 2** Kit penuh di luar kebutuhan.

### F2c · Perilaku React

**Utama** buat sendiri pemeriksaan hasil pencarian saat kata kunci berubah cepat. **Cadangan** gunakan pola tinjauan baca saja review-react. Lewati panduan untuk kerangka lain.

Keyakinan sedang. Pemeriksaan manual tidak selalu menangkap balapan respons. Nilai ulang bila hasil lama muncul kembali.

#### suleimanodetoro/skills · 59 (cadangan) · tahan

- [README](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/README.md) · [MIT](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/LICENSE) · [rilis](https://github.com/suleimanodetoro/skills/releases) tidak ditemukan · Skill `review-react`
- **K 28** Contoh jawaban pencarian lama menimpa hasil baru dan format temuan dengan bukti. **P 14** Tinjauan React web tanpa mengubah kode, tingkat temuan perlu dipetakan.
- **R 5** [push 2026-07-30](https://api.github.com/repos/suleimanodetoro/skills) · [<2](https://api.github.com/repos/suleimanodetoro/skills/contributors?per_page=10) · [masalah terbuka](https://github.com/suleimanodetoro/skills/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Batasi informasi dalam laporan perubahan. **D 5** [contoh](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/skills/review-react/SKILL.md#L161) · uji ? · [SKILL.md (176 baris)](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/skills/review-react/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 7** Cukup dibaca per perubahan.

#### jezweb/claude-skills · 51 (tidak) · gugur

- [README](https://github.com/jezweb/claude-skills/blob/93c7ab67855396225bb500f3c8c825fd396caa5e/README.md) · [MIT](https://github.com/jezweb/claude-skills/blob/93c7ab67855396225bb500f3c8c825fd396caa5e/LICENSE) · [v12.0.0 · 2026-03-13](https://github.com/jezweb/claude-skills/releases/tag/v12.0.0) · Skill `react-patterns`
- **K 20** Urutan permintaan dan beban impor React 19. **P 8** Vite relevan, bagian Cloudflare dan pustaka cache tidak diperlukan.
- **R 15** [push 2026-12-29](https://api.github.com/repos/jezweb/claude-skills) · [≥2](https://api.github.com/repos/jezweb/claude-skills/contributors?per_page=10) · [masalah terbuka](https://github.com/jezweb/claude-skills/issues?q=is%3Aissue+is%3Aopen) [#107](https://github.com/jezweb/claude-skills/issues/107) · [balasan](https://github.com/jezweb/claude-skills/issues/52#issuecomment-4183010811)
- **A 0** Menyarankan npx untuk pemvisual bundel yang belum disetujui. **D 5** [contoh](https://github.com/jezweb/claude-skills/blob/93c7ab67855396225bb500f3c8c825fd396caa5e/plugins/frontend/skills/react-patterns/SKILL.md#L26) · uji ? · [SKILL.md (140 baris)](https://github.com/jezweb/claude-skills/blob/93c7ab67855396225bb500f3c8c825fd396caa5e/plugins/frontend/skills/react-patterns/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 3** Pemeriksaan berlapis dan alat tambahan.

### F2d · Uji browser

**Utama** cek berdasarkan nama dan peran tombol. **Cadangan** pola penanda stabil testdino jika nama berulang. Buat sendiri contoh langkah lewat keyboard dan hindari penanda pada semua elemen.

Keyakinan sedang. Dua tombol bernama sama bisa tertukar. Pertimbangkan penanda bila pembatasan ke kartu tertentu masih ambigu.

#### testdino-hq/playwright-skill · 63 (cadangan) · tahan

- [README](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/README.md) · [MIT](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/LICENSE) · [rilis](https://github.com/testdino-hq/playwright-skill/releases) tidak ditemukan · Skill `playwright-frontend`
- **K 27** Formulir React dengan label, peringatan dan pengenal stabil. **P 14** Penamaan bisa diperiksa langsung di HTML.
- **R 10** [push 2026-12-14](https://api.github.com/repos/testdino-hq/playwright-skill) · [≥2](https://api.github.com/repos/testdino-hq/playwright-skill/contributors?per_page=10) · [masalah terbuka](https://github.com/testdino-hq/playwright-skill/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Jangan pakai identitas peserta untuk pengenal. **D 5** [contoh](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/frontend/examples.md#L7) · uji ? · [SKILL.md (35 baris)](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/frontend/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 7** Satu pedoman pendek.

#### currents-dev/playwright-best-practices-skill · 47 (tidak) · gugur

- [README](https://github.com/currents-dev/playwright-best-practices-skill/blob/0b75b5835a87de1fdd202ba965f3bc5a27738fdf/README.md) · [MIT](https://github.com/currents-dev/playwright-best-practices-skill/blob/0b75b5835a87de1fdd202ba965f3bc5a27738fdf/LICENSE.md) · [rilis](https://github.com/currents-dev/playwright-best-practices-skill/releases) tidak ditemukan · Skill `playwright-best-practices`
- **K 24** Mengaitkan kegagalan dengan pemilih elemen dan rekaman uji. **P 6** Membutuhkan Playwright dan banyak rujukan.
- **R 10** [push 2026-12-06](https://api.github.com/repos/currents-dev/playwright-best-practices-skill) · [≥2](https://api.github.com/repos/currents-dev/playwright-best-practices-skill/contributors?per_page=10) · [masalah terbuka](https://github.com/currents-dev/playwright-best-practices-skill/issues?q=is%3Aissue+is%3Aopen) [#18](https://github.com/currents-dev/playwright-best-practices-skill/issues/18) · balasan ?
- **A 0** Pemanggilan npx bisa mengambil alat baru, rekaman dapat memuat data halaman. **D 5** [contoh](https://github.com/currents-dev/playwright-best-practices-skill/blob/0b75b5835a87de1fdd202ba965f3bc5a27738fdf/playwright-best-practices/SKILL.md#L293) · uji ? · [SKILL.md (303 baris)](https://github.com/currents-dev/playwright-best-practices-skill/blob/0b75b5835a87de1fdd202ba965f3bc5a27738fdf/playwright-best-practices/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 2** Pengulangan lima kali menambah waktu.

### F2e · Meninjau perubahan

**Utama** ikuti [iterasi proyek](../ITERASI.md). **Cadangan** pola baca saja ln-52 dengan lokasi, dampak dan bukti tiap temuan. Buat sendiri tabel ringkas, tanpa peninjau tambahan.

Keyakinan sedang. Peninjau yang sama bisa mengulang asumsi. Evaluasi lagi jika cacat lolos karena alur pengguna terlewat.

#### levnikolaevich/claude-code-skills · 65 (cadangan) · tahan

- [README](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/README.md) · [MIT](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/LICENSE) · [v2026.12.12 · 2026-12-12](https://github.com/levnikolaevich/claude-code-skills/releases/tag/v2026.12.12) · Skill `ln-52-delivery-reviewer`
- **K 29** Mencocokkan hasil terhadap syarat lulus dan membatasi temuan pada perubahan. **P 12** Bisa meninjau langsung tanpa panel, format perlu diringkas.
- **R 10** [push 2026-12-12](https://api.github.com/repos/levnikolaevich/claude-code-skills) · [<2](https://api.github.com/repos/levnikolaevich/claude-code-skills/contributors?per_page=10) · [masalah terbuka](https://github.com/levnikolaevich/claude-code-skills/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Batasi akses log dan berkas, hindari pendelegasian. **D 10** [contoh](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/plugins/quality-assurance-suite/skills/ln-52-delivery-reviewer/SKILL.md#L122) + [uji](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/plugins/quality-assurance-suite/evals/ln-52-dirty-source-after-review/fixture.sh) · [SKILL.md (132 baris)](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/plugins/quality-assurance-suite/skills/ln-52-delivery-reviewer/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 4** Daftar panjang, tanpa alat wajib untuk baca langsung.

#### awesome-skills/code-review-skill · 53 (tidak) · tahan

- [README](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/README.md) · [MIT](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/LICENSE) · [rilis](https://github.com/awesome-skills/code-review-skill/releases) tidak ditemukan · Skill `code-review-skill`
- **K 22** Membedakan tingkat temuan dan merangkum perubahan besar. **P 8** Penganalisis perubahan memakai Python di luar aplikasi.
- **R 10** [push 2026-09-08](https://api.github.com/repos/awesome-skills/code-review-skill) · [≥2](https://api.github.com/repos/awesome-skills/code-review-skill/contributors?per_page=10) · [masalah terbuka](https://github.com/awesome-skills/code-review-skill/issues?q=is%3Aissue+is%3Aopen) [#41](https://github.com/awesome-skills/code-review-skill/issues/41) · balasan ?
- **A 0** Skrip memproses isi perubahan, jangan masukkan data pribadi. **D 10** [contoh](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/SKILL.md#L105) + [uji](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/scripts/test_pr_analyzer.py) · [SKILL.md (232 baris)](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/SKILL.md) · skrip [pr-analyzer.py (435)](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/scripts/pr-analyzer.py), [test_pr_analyzer.py (380)](https://github.com/awesome-skills/code-review-skill/blob/4850184dfd7765ea7b3c5c4e9b6cf8e0815ee7cb/scripts/test_pr_analyzer.py). **B 3** Skrip tambahan untuk tugas yang cukup dibaca.

### F2f · Menilai perubahan PostgreSQL

**Utama** buat sendiri daftar periksa dari migrasi Drizzle. **Cadangan** pola batas waktu kunci writing-safe-migrations. Lewati audit seluruh basis data pada perubahan kecil.

Keyakinan sedang. Daftar statis tidak mengukur waktu menunggu. Nilai ulang bila migrasi menahan penulisan. Selisih tepat 5, panduan khusus migrasi unggul dan lebih singkat.

#### pumarogie/claude-postgres-skills · 60 (cadangan) · tahan

- [README](https://github.com/pumarogie/claude-postgres-skills/blob/ef8c879b907759898bcd00b73e566a052fb83b23/README.md) · [MIT](https://github.com/pumarogie/claude-postgres-skills/blob/ef8c879b907759898bcd00b73e566a052fb83b23/LICENSE) · [rilis](https://github.com/pumarogie/claude-postgres-skills/releases) tidak ditemukan · Skill `writing-safe-migrations`
- **K 29** Pola menambah batasan bertahap dan memisahkan penghapusan dari rilis. **P 14** Teks PostgreSQL, perilaku transaksi Drizzle belum diuji.
- **R 5** [push 2026-12-17](https://api.github.com/repos/pumarogie/claude-postgres-skills) · [<2](https://api.github.com/repos/pumarogie/claude-postgres-skills/contributors?per_page=10) · [masalah terbuka](https://github.com/pumarogie/claude-postgres-skills/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Contoh SQL mengubah skema, hanya untuk dibaca. **D 5** [contoh](https://github.com/pumarogie/claude-postgres-skills/blob/ef8c879b907759898bcd00b73e566a052fb83b23/skills/writing-safe-migrations/SKILL.md#L59) · uji ? · [SKILL.md (125 baris)](https://github.com/pumarogie/claude-postgres-skills/blob/ef8c879b907759898bcd00b73e566a052fb83b23/skills/writing-safe-migrations/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 7** Satu berkas khusus migrasi.

#### reylosql/database-deslop · 55 (cadangan) · tahan

- [README](https://github.com/reylosql/database-deslop/blob/97727802b3ab373bb0c7e88a2466fd0b9beb330f/README.md) · [MIT](https://github.com/reylosql/database-deslop/blob/97727802b3ab373bb0c7e88a2466fd0b9beb330f/LICENSE) · [rilis](https://github.com/reylosql/database-deslop/releases) tidak ditemukan · Skill `database-deslop`
- **K 27** Migrasi tetap, transaksi dan aturan untuk jurnal Drizzle. **P 13** Mencakup PostgreSQL dan beberapa mesin lain.
- **R 5** [push 2026-12-30](https://api.github.com/repos/reylosql/database-deslop) · [<2](https://api.github.com/repos/reylosql/database-deslop/contributors?per_page=10) · [masalah terbuka](https://github.com/reylosql/database-deslop/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Batasi ruang baca dan jangan beri koneksi data asli. **D 5** [contoh](https://github.com/reylosql/database-deslop/blob/97727802b3ab373bb0c7e88a2466fd0b9beb330f/skills/database-deslop/SKILL.md#L86) · uji ? · [SKILL.md (141 baris)](https://github.com/reylosql/database-deslop/blob/97727802b3ab373bb0c7e88a2466fd0b9beb330f/skills/database-deslop/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 5** Banyak aturan dan rujukan terpisah.

### F2g · Pemeriksaan otomatis dan rilis

**Utama** lihat [Actions yang ada](../../.github/workflows/pages.yml). **Cadangan** buat sendiri catatan hasil tiap pekerjaan pada PR. Jangan tambah otomasi rilis.

Keyakinan tinggi. Cara manual mudah melewatkan pemeriksaan tertunda. Tinjau ulang bila jumlah pekerjaan bertambah. Kedua calon gugur.

#### JaviCKP/greenlight · 43 (tidak) · gugur

- [README](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/README.md) · [MIT](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/LICENSE) · [v2.9.0 · 2026-12-30](https://github.com/JaviCKP/greenlight/releases/tag/v2.9.0) · Skill `ci-turbo`
- **K 13** Membandingkan durasi pemeriksaan, berlebihan untuk satu pekerjaan PR. **P 4** Memerlukan Python, riwayat Actions dan pemeriksaan repositori.
- **R 15** [push 2026-12-30](https://api.github.com/repos/JaviCKP/greenlight) · [≥2](https://api.github.com/repos/JaviCKP/greenlight/contributors?per_page=10) · [masalah terbuka](https://github.com/JaviCKP/greenlight/issues?q=is%3Aissue+is%3Aopen) [#33](https://github.com/JaviCKP/greenlight/issues/33) · balasan ?
- **A 0** ci_history mengakses GitHub, guardrail_hook memanggil Git. Penyaringan uji tidak sesuai pagar. **D 10** [contoh](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/skills/ci-turbo/SKILL.md#L27) + [uji](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/tests/test_greenlight.py) · [SKILL.md (103 baris)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/skills/ci-turbo/SKILL.md) · skrip [__init__.py (3)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/__init__.py), [audit_ci.py (2615)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/audit_ci.py), [audit_tests.py (1181)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/audit_tests.py), [ci_history.py (1499)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/ci_history.py), [detect_stack.py (710)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/detect_stack.py), [greenlight.py (898)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/greenlight.py), [greenlight_config.py (59)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/greenlight_config.py), [guardrail_hook.py (1632)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/guardrail_hook.py), [verify_integrity.py (1028)](https://github.com/JaviCKP/greenlight/blob/d4c1c23781e33c8edbb27817938f9a47c46989ee/scripts/verify_integrity.py). **B 1** Banyak skrip di luar aplikasi.

#### richkuo/rk-skills · 32 (tidak) · gugur

- [README](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/README.md) · [MIT](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/LICENSE) · [v1.53.3 · 2026-12-17](https://github.com/richkuo/rk-skills/releases/tag/v1.53.3) · Skill `sync-docs-release`
- **K 8** Mengaitkan dokumen dan rilis, bukan kebutuhan PR riset. **P 2** Membutuhkan dua skill lain dan izin rilis.
- **R 15** [push 2026-12-30](https://api.github.com/repos/richkuo/rk-skills) · [≥2](https://api.github.com/repos/richkuo/rk-skills/contributors?per_page=10) · [masalah terbuka](https://github.com/richkuo/rk-skills/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Dapat menulis PR, menggabungkan dengan izin dan menerbitkan rilis. Wewenang bukan pada pengerja. **D 5** [contoh](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/skills/sync-docs-release/SKILL.md#L18) · uji ? · [SKILL.md (38 baris)](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/skills/sync-docs-release/SKILL.md) · tanpa skrip terkait yang ditemukan · [sync-docs (63)](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/skills/sync-docs/SKILL.md) + [create-release (63)](https://github.com/richkuo/rk-skills/blob/75b9cd32f585c27b04ae348c214e8b1f6d6b2511/skills/create-release/SKILL.md). **B 2** Alur tambahan tanpa paket aplikasi.

### F2h · Serah terima

**Utama** pertahankan [STATUS](../STATUS.md) sebagai acuan tunggal. **Cadangan** periksa struktur dokumentasi skill dengan standar Agent Skills. Buat sendiri baris hasil dan langkah tersisa. Hindari catatan paralel.

Keyakinan tinggi. Status dapat tertinggal dari commit. Cek ulang jika pembaca baru salah memilih sesi.

#### agentskills/agentskills · 68 (cadangan) · tahan

- [README](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/README.md) · [Apache-2.0](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/LICENSE) · [rilis](https://github.com/agentskills/agentskills/releases) tidak ditemukan · [dokumen CC BY 4.0](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/docs/LICENSE) · [alat acuan Apache-2.0](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref/LICENSE)
- **K 25** Nama dan deskripsi wajib membantu menemukan panduan. **P 15** Spesifikasi teks berdiri sendiri, bukan skill sehingga SKILL.md dan skrip pelaksana tidak berlaku.
- **R 10** [push 2026-11-04](https://api.github.com/repos/agentskills/agentskills) · [≥2](https://api.github.com/repos/agentskills/agentskills/contributors?per_page=10) · [masalah terbuka](https://github.com/agentskills/agentskills/issues?q=is%3Aissue+is%3Aopen) [#640](https://github.com/agentskills/agentskills/issues/640) · balasan ?
- **A 0** Format yang benar belum membuktikan izin aman. Dokumen CC BY 4.0 masuk gerbang kuning, perhatikan atribusi. **D 10** [contoh](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/docs/specification.mdx#L19) + [uji](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref/tests/test_validator.py). **B 8** Bisa dibaca tanpa alat validasi.

#### ostikwhy-blip/claude-code-handoff-skill · 42 (tidak) · gugur

- [README](https://github.com/ostikwhy-blip/claude-code-handoff-skill/blob/6f3ce0557adb25d10370b26049ca3540d9543203/README.md) · [MIT](https://github.com/ostikwhy-blip/claude-code-handoff-skill/blob/6f3ce0557adb25d10370b26049ca3540d9543203/LICENSE) · [rilis](https://github.com/ostikwhy-blip/claude-code-handoff-skill/releases) tidak ditemukan · Skill `handoff`
- **K 22** Menguji ulang posisi commit saat serah terima. **P 6** Menulis HANDOFF.md tambahan.
- **R 5** [push 2026-07-05](https://api.github.com/repos/ostikwhy-blip/claude-code-handoff-skill) · [<2](https://api.github.com/repos/ostikwhy-blip/claude-code-handoff-skill/contributors?per_page=10) · [masalah terbuka](https://github.com/ostikwhy-blip/claude-code-handoff-skill/issues?q=is%3Aissue+is%3Aopen) · sampel kosong · balasan ?
- **A 0** Isi sesi bisa masuk dokumen publik. **D 5** [contoh](https://github.com/ostikwhy-blip/claude-code-handoff-skill/blob/6f3ce0557adb25d10370b26049ca3540d9543203/SKILL.md#L23) · uji ? · [SKILL.md (76 baris)](https://github.com/ostikwhy-blip/claude-code-handoff-skill/blob/6f3ce0557adb25d10370b26049ca3540d9543203/SKILL.md) · tanpa skrip terkait yang ditemukan. **B 4** Teks saja tetapi menggandakan acuan.

#### WeirdSky924/agent-handoff-skill · 33 (tidak) · gugur

- [README](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/README.md) · [MIT](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/LICENSE) · [rilis](https://github.com/WeirdSky924/agent-handoff-skill/releases) tidak ditemukan · Skill `agent-handoff`
- **K 18** Memeriksa, memadatkan dan merotasi catatan. **P 3** Memerlukan Python untuk skrip dan struktur berkas baru.
- **R 5** [push 2026-08-27](https://api.github.com/repos/WeirdSky924/agent-handoff-skill) · [<2](https://api.github.com/repos/WeirdSky924/agent-handoff-skill/contributors?per_page=10) · [masalah terbuka](https://github.com/WeirdSky924/agent-handoff-skill/issues?q=is%3Aissue+is%3Aopen) [#1](https://github.com/WeirdSky924/agent-handoff-skill/issues/1) · balasan ?
- **A 0** Bisa mengubah AGENTS.md dan pengaturan izin. Komentar HTML baris 63–65 adalah penanda blok. **D 5** [contoh](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/SKILL.md#L37) · uji ? · [SKILL.md (158 baris)](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/SKILL.md) · skrip [bootstrap_handoff.py (912)](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/scripts/bootstrap_handoff.py), [maintain_handoff.py (686)](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/scripts/maintain_handoff.py), [handoff-watch.mjs (414)](https://github.com/WeirdSky924/agent-handoff-skill/blob/ef01fa9db0ea0aab19141954644a1049da4da795/templates/handoff-watch.mjs). **B 2** Beberapa berkas dan kait opsional.

## F1 · Jawaban dari materi

**Utama** pertahankan jawaban contoh dan tautan judul. **Cadangan** buat sendiri pencarian judul lokal. Tunda AI generatif. Keyakinan tinggi. Pencarian judul melewatkan isi PDF, tetapi keputusan baru layak ditinjau bila izin, biaya, lisensi model, isolasi jaringan dan sumber jawaban sudah jelas. Ketiga calon gugur untuk saat ini. Selisih kecil tidak mengubah keputusan untuk tetap memakai jawaban contoh.

#### ollama/ollama · 50 (tidak) · gugur

- [README](https://github.com/ollama/ollama/blob/16d307bab08134bb7c56d7b13aee7c225b4172b7/README.md) · [MIT](https://github.com/ollama/ollama/blob/16d307bab08134bb7c56d7b13aee7c225b4172b7/LICENSE) · [v0.40.26 · 2026-12-24](https://github.com/ollama/ollama/releases/tag/v0.40.26)
- **K 14** Menjalankan model lokal atau terhubung ke layanan lain. **P 6** Proses di luar aplikasi, pemisahan cloud belum terbukti.
- **R 20** [push 2026-12-30](https://api.github.com/repos/ollama/ollama) · [≥2](https://api.github.com/repos/ollama/ollama/contributors?per_page=10) · [masalah terbuka](https://github.com/ollama/ollama/issues?q=is%3Aissue+is%3Aopen) [#21117](https://github.com/ollama/ollama/issues/21117) · [balasan](https://github.com/ollama/ollama/issues/20469#issuecomment-7673968441)
- **A 0** Mode lokal wajib dipastikan, integrasi luar diblokir. **D 10** [contoh](https://github.com/ollama/ollama/blob/16d307bab08134bb7c56d7b13aee7c225b4172b7/README.md#L52) + [uji](https://github.com/ollama/ollama/blob/16d307bab08134bb7c56d7b13aee7c225b4172b7/app/server/server_test.go). **B 0** Kebutuhan mesin dan biaya tidak ditemukan.

#### ggml-org/llama.cpp · 45 (tidak) · gugur

- [README](https://github.com/ggml-org/llama.cpp/blob/46974534e211561782ef15fe145db495d09871de/README.md) · [MIT](https://github.com/ggml-org/llama.cpp/blob/46974534e211561782ef15fe145db495d09871de/LICENSE) · [v1.2.0 · 2026-12-16](https://github.com/ggml-org/llama.cpp/releases/tag/v1.2.0) + [b13837 · 2026-12-30](https://github.com/ggml-org/llama.cpp/releases/tag/b13837)
- **K 15** Server inferensi mandiri, belum memberi kutipan materi. **P 5** Perlu mesin dan model terpisah.
- **R 15** [push 2026-12-30](https://api.github.com/repos/ggml-org/llama.cpp) · [≥2](https://api.github.com/repos/ggml-org/llama.cpp/contributors?per_page=10) · [masalah terbuka](https://github.com/ggml-org/llama.cpp/issues?q=is%3Aissue+is%3Aopen) [#36284](https://github.com/ggml-org/llama.cpp/issues/36284) · balasan ?
- **A 0** Contoh mengambil model dari luar, lisensinya terpisah. **D 10** [contoh](https://github.com/ggml-org/llama.cpp/blob/46974534e211561782ef15fe145db495d09871de/README.md#L45) + [uji](https://github.com/ggml-org/llama.cpp/blob/46974534e211561782ef15fe145db495d09871de/tests/test-arg-parser.cpp). **B 0** Beban memori dan biaya tidak ditemukan.

#### KRLabsOrg/verbatim-rag · 53 (tidak) · gugur

- [README](https://github.com/KRLabsOrg/verbatim-rag/blob/66784e707bdf2a96a66caf15262ac529cd721f13/README.md) · [MIT](https://github.com/KRLabsOrg/verbatim-rag/blob/66784e707bdf2a96a66caf15262ac529cd721f13/LICENSE) · [v0.3.0 · 2026-11-10](https://github.com/KRLabsOrg/verbatim-rag/releases/tag/v0.3.0)
- **K 24** Memilih kutipan sumber, tanpa menjamin kebenaran isi. **P 4** Contoh Python memakai pengolah PDF, indeks lokal dan klien model.
- **R 15** [push 2026-12-03](https://api.github.com/repos/KRLabsOrg/verbatim-rag) · [≥2](https://api.github.com/repos/KRLabsOrg/verbatim-rag/contributors?per_page=10) · [masalah terbuka](https://github.com/KRLabsOrg/verbatim-rag/issues?q=is%3Aissue+is%3Aopen) [#141](https://github.com/KRLabsOrg/verbatim-rag/issues/141) · balasan ?
- **A 0** Belum terbukti membatasi materi per pengguna dan menutup koneksi luar. **D 10** [contoh](https://github.com/KRLabsOrg/verbatim-rag/blob/66784e707bdf2a96a66caf15262ac529cd721f13/README.md#L180) + [uji](https://github.com/KRLabsOrg/verbatim-rag/blob/66784e707bdf2a96a66caf15262ac529cd721f13/tests/test_core_dependency.py). **B 0** Beban indeks dan biaya tidak ditemukan.

## Server, kepercayaan dan pemeriksaan

### C2 · Membatasi permintaan

**Utama** kaji express-rate-limit untuk rute Express setelah izin. **Cadangan** batas layanan hosting jika tersedia dan terverifikasi. Buat sendiri validasi masukan dengan Zod yang ada. Tunda antrean tugas jika tidak diperlukan.

Keyakinan sedang. Satu alamat jaringan bisa dipakai bersama banyak peserta. Nilai ulang setelah topologi proksi dan penyimpanan penghitung diketahui.

#### express-rate-limit/express-rate-limit · 76 (pakai) · tahan

- [README](https://github.com/express-rate-limit/express-rate-limit/blob/4cdc6f2ddc1e084174b013bbd15b6a4ac8f0474f/readme.md) · [MIT](https://github.com/express-rate-limit/express-rate-limit/blob/4cdc6f2ddc1e084174b013bbd15b6a4ac8f0474f/license) · [v8.7.6 · 2026-12-10](https://github.com/express-rate-limit/express-rate-limit/releases/tag/v8.7.6)
- **K 27** Batas per jendela waktu dan informasi sisa permintaan. **P 14** Express ≥4.11, proyek memakai 4.21. Perlu pengaturan proksi. [manifest](https://github.com/express-rate-limit/express-rate-limit/blob/4cdc6f2ddc1e084174b013bbd15b6a4ac8f0474f/package.json)
- **R 20** [push 2026-12-24](https://api.github.com/repos/express-rate-limit/express-rate-limit) · [≥2](https://api.github.com/repos/express-rate-limit/express-rate-limit/contributors?per_page=10) · [masalah terbuka](https://github.com/express-rate-limit/express-rate-limit/issues?q=is%3Aissue+is%3Aopen) [#736](https://github.com/express-rate-limit/express-rate-limit/issues/736) · [balasan](https://github.com/express-rate-limit/express-rate-limit/issues/122#issuecomment-465623728)
- **A 0** Pengenal klien dan penyimpanan penghitung memerlukan batas retensi. **D 10** [contoh](https://github.com/express-rate-limit/express-rate-limit/blob/4cdc6f2ddc1e084174b013bbd15b6a4ac8f0474f/readme.md#L24) + [uji](https://github.com/express-rate-limit/express-rate-limit/blob/4cdc6f2ddc1e084174b013bbd15b6a4ac8f0474f/test/external/imports/default-import/ts-esm/test/server-test.ts). **B 5** Bisa dilepas di lapisan rute, penyimpanan bersama mungkin perlu layanan.

### C3 · Migrasi dan pemulihan

**Utama** pertahankan Drizzle dan tinjau SQL. **Cadangan** Squawk untuk pemeriksaan lokal. Buat sendiri daftar bukti pemulihan pada basis kosong. Tunda penjadwal kedua bila host sudah memberi salinan yang bisa dipulihkan.

Keyakinan sedang. Pemeriksaan SQL tidak membuktikan cadangan utuh. Ubah pilihan jika host tidak mendukung pemulihan terpisah.

#### sbdchd/squawk · 77 (pakai) · tahan

- [README](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/README.md) · [Apache-2.0](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/LICENSE-APACHE) · [v2.77.0 · 2026-12-24](https://github.com/sbdchd/squawk/releases/tag/v2.77.0) · [MIT](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/LICENSE-MIT) · [pilih salah satu](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/Cargo.toml#L10)
- **K 27** Membaca migrasi PostgreSQL sebelum diterapkan. **P 15** Alat mandiri pada berkas SQL.
- **R 20** [push 2026-12-28](https://api.github.com/repos/sbdchd/squawk) · [≥2](https://api.github.com/repos/sbdchd/squawk/contributors?per_page=10) · [masalah terbuka](https://github.com/sbdchd/squawk/issues?q=is%3Aissue+is%3Aopen) [#1278](https://github.com/sbdchd/squawk/issues/1278) · [balasan](https://github.com/sbdchd/squawk/issues/349#issuecomment-2130523772)
- **A 0** Jangan unggah skema ke tempat uji daring. **D 10** [contoh](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/README.md#L46) + [uji](https://github.com/sbdchd/squawk/blob/a0305f1d7c344e0bb59655ba362d6b6feceb542e/crates/squawk/tests/example_output.rs). **B 5** Tidak masuk aplikasi, ada alat terpisah.

#### prodrigestivill/docker-postgres-backup-local · 48 (tidak) · gugur

- [README](https://github.com/prodrigestivill/docker-postgres-backup-local/blob/8cdc61e1d68daa18b51a8f539b0db966ee788df5/README.md) · [MIT](https://github.com/prodrigestivill/docker-postgres-backup-local/blob/8cdc61e1d68daa18b51a8f539b0db966ee788df5/LICENSE) · [rilis](https://github.com/prodrigestivill/docker-postgres-backup-local/releases) tidak ditemukan
- **K 20** Memiliki contoh pengembalian dari arsip. **P 7** Memerlukan Docker dan volume POSIX.
- **R 15** [push 2026-12-04](https://api.github.com/repos/prodrigestivill/docker-postgres-backup-local) · [≥2](https://api.github.com/repos/prodrigestivill/docker-postgres-backup-local/contributors?per_page=10) · [masalah terbuka](https://github.com/prodrigestivill/docker-postgres-backup-local/issues?q=is%3Aissue+is%3Aopen) [#186](https://github.com/prodrigestivill/docker-postgres-backup-local/issues/186) · [balasan](https://github.com/prodrigestivill/docker-postgres-backup-local/issues/168#issuecomment-2859296803)
- **A 0** Isu #186 melaporkan berkas tidak lengkap menyerupai hasil akhir. Akses salinan data sensitif. **D 5** [contoh](https://github.com/prodrigestivill/docker-postgres-backup-local/blob/8cdc61e1d68daa18b51a8f539b0db966ee788df5/README.md#L170) · uji ?. **B 1** Perlu penyimpanan terpisah.

### D1 · Hak baca dan perubahan

**Utama** pertahankan Firebase Auth dan buat sendiri pemeriksaan peran serta kepemilikan di server sesuai [keputusan](../KEPUTUSAN.md). **Cadangan** peninjauan manual matriks hak per rute ditambah uji penolakan. Tunda mesin kebijakan terpisah.

Keyakinan sedang. Pemeriksaan per rute dapat berbeda satu sama lain. Pertimbangkan Casbin jika peran dan aturan bertambah.

#### apache/casbin-node-casbin · 62 (cadangan) · tahan

- [README](https://github.com/apache/casbin-node-casbin/blob/f32f120b1c0aaefbc91af4affb3e0cd52de6d201/README.md) · [Apache-2.0](https://github.com/apache/casbin-node-casbin/blob/f32f120b1c0aaefbc91af4affb3e0cd52de6d201/LICENSE) · [v5.52.1 · 2026-12-30](https://github.com/apache/casbin-node-casbin/releases/tag/v5.52.1)
- **K 24** Menghubungkan subjek, sumber dan tindakan. Tidak memverifikasi identitas. **P 10** Node cocok, perlu mengikat kebijakan ke data peran.
- **R 15** [push 2026-12-30](https://api.github.com/repos/apache/casbin-node-casbin) · [≥2](https://api.github.com/repos/apache/casbin-node-casbin/contributors?per_page=10) · [masalah terbuka](https://github.com/apache/casbin-node-casbin/issues?q=is%3Aissue+is%3Aopen) [#456](https://github.com/apache/casbin-node-casbin/issues/456) · balasan ?
- **A 0** Salah pemetaan bisa memberi hak berlebih, tidak ada pengujian akses. **D 10** [contoh](https://github.com/apache/casbin-node-casbin/blob/f32f120b1c0aaefbc91af4affb3e0cd52de6d201/README.md#L74) + [uji](https://github.com/apache/casbin-node-casbin/blob/f32f120b1c0aaefbc91af4affb3e0cd52de6d201/test/cachedEnforcer.test.ts). **B 3** Berkas kebijakan menambah sumber aturan.

### D2 · Rahasia dan paket

**Utama** buat daftar periksa perubahan sensitif tanpa menyimpan isinya. **Cadangan** kaji Gitleaks lokal dengan laporan disamarkan. Untuk paket, kaji OSV luring secara terpisah. Lewati unggahan otomatis.

Keyakinan sedang. Pemeriksaan manual bisa melewatkan berkas. Pencocokan pola bisa memberi peringatan keliru dan tidak memeriksa paket. Nilai seri, untuk pemeriksaan riwayat saja Gitleaks tidak memerlukan basis data paket tambahan. Nilai ulang setelah cakupan bun.lock dan pembaruan basis data luring jelas.

#### gitleaks/gitleaks · 72 (cadangan) · tahan

- [README](https://github.com/gitleaks/gitleaks/blob/5f6ec56cfa6f8c67648d863582c7ae2f206d5c1c/README.md) · [MIT](https://github.com/gitleaks/gitleaks/blob/5f6ec56cfa6f8c67648d863582c7ae2f206d5c1c/LICENSE) · [v8.30.1 · 2026-03-21](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1)
- **K 27** Memeriksa berkas dan riwayat Git, menyediakan penyamaran keluaran. **P 15** Program mandiri, tanpa perubahan React.
- **R 15** [push 2026-12-09](https://api.github.com/repos/gitleaks/gitleaks) · [≥2](https://api.github.com/repos/gitleaks/gitleaks/contributors?per_page=10) · [masalah terbuka](https://github.com/gitleaks/gitleaks/issues?q=is%3Aissue+is%3Aopen) [#2450](https://github.com/gitleaks/gitleaks/issues/2450) · [balasan](https://github.com/gitleaks/gitleaks/issues/1785#issuecomment-2759386286)
- **A 0** Laporan mentah berpotensi mengandung isi rahasia. **D 10** [contoh](https://github.com/gitleaks/gitleaks/blob/5f6ec56cfa6f8c67648d863582c7ae2f206d5c1c/README.md#L117) + [uji](https://github.com/gitleaks/gitleaks/blob/5f6ec56cfa6f8c67648d863582c7ae2f206d5c1c/cmd/generate/config/base/config_test.go). **B 5** Hanya di lingkungan pemeriksaan.

#### google/osv-scanner · 69 (cadangan) · tahan

- [README](https://github.com/google/osv-scanner/blob/7d97fe7fec8ba838f71c995101ddfbe621e332cb/README.md) · [Apache-2.0](https://github.com/google/osv-scanner/blob/7d97fe7fec8ba838f71c995101ddfbe621e332cb/LICENSE) · [v2.8.1 · 2026-12-22](https://github.com/google/osv-scanner/releases/tag/v2.8.1)
- **K 24** Memeriksa dependensi, opsi basis data luring. **P 12** Alat mandiri, dukungan berkas pengunci proyek belum dipastikan.
- **R 20** [push 2026-12-30](https://api.github.com/repos/google/osv-scanner) · [≥2](https://api.github.com/repos/google/osv-scanner/contributors?per_page=10) · [masalah terbuka](https://github.com/google/osv-scanner/issues?q=is%3Aissue+is%3Aopen) [#6](https://github.com/google/osv-scanner/issues/6) · [balasan](https://github.com/google/osv-scanner/issues/1298#issuecomment-2395241988)
- **A 0** Mode biasa dapat meminta data ke API eksternal. **D 10** [contoh](https://github.com/google/osv-scanner/blob/7d97fe7fec8ba838f71c995101ddfbe621e332cb/README.md#L105) + [uji](https://github.com/google/osv-scanner/blob/7d97fe7fec8ba838f71c995101ddfbe621e332cb/cmd/osv-scanner/fix/command_test.go). **B 3** Perlu memperbarui data lokal.

### E1 · Menguji alur dan aturan

**Utama** kaji Playwright untuk perjalanan peserta. **Cadangan** ikuti sendiri [langkah demo](../PANDUAN-CODER.md#komputer-dan-codex-cloud). Untuk fungsi murni, bandingkan Vitest dengan pengujian bawaan sebelum menambah paket. Lewati uji beban pada halaman data contoh.

Keyakinan sedang. Browser otomatis menambah waktu dan lingkungan peramban. Nilainya seri. Untuk satu alur lintas layar, contoh klik dan periksa tujuan menghindari pembuatan tiruan tiap komponen. Bila hanya menguji rumus, browser tidak diperlukan.

#### microsoft/playwright · 78 (pakai) · tahan

- [README](https://github.com/microsoft/playwright/blob/39fbf06a2696f194d06ffa611b2d990293d43445/README.md) · [Apache-2.0](https://github.com/microsoft/playwright/blob/39fbf06a2696f194d06ffa611b2d990293d43445/LICENSE) · [v1.66.1 · 2026-12-18](https://github.com/microsoft/playwright/releases/tag/v1.66.1)
- **K 30** Klik tautan berdasarkan peran dan cek judul tujuan. **P 14** Menguji dari browser di luar Vite, perlu browser uji.
- **R 20** [push 2026-12-30](https://api.github.com/repos/microsoft/playwright) · [≥2](https://api.github.com/repos/microsoft/playwright/contributors?per_page=10) · [masalah terbuka](https://github.com/microsoft/playwright/issues?q=is%3Aissue+is%3Aopen) [#45162](https://github.com/microsoft/playwright/issues/45162) · [balasan](https://github.com/microsoft/playwright/issues/44954#issuecomment-7958338906)
- **A 0** Rekaman browser dibatasi ke profil dan isi rekaan. **D 10** [contoh](https://github.com/microsoft/playwright/blob/39fbf06a2696f194d06ffa611b2d990293d43445/README.md#L40) + [uji](https://github.com/microsoft/playwright/blob/39fbf06a2696f194d06ffa611b2d990293d43445/examples/mock-battery/tests/show-battery-status.spec.js). **B 4** Terpisah dari bundel, perlu biner.

#### vitest-dev/vitest · 75 (pakai) · tahan

- [README](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/README.md) · [MIT](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/LICENSE) · [v5.1.2 · 2026-11-25](https://github.com/vitest-dev/vitest/releases/tag/v5.1.2) + [v5.2.0-beta.3 · 2026-12-16](https://github.com/vitest-dev/vitest/releases/tag/v5.2.0-beta.3) · [inti MIT dan lisensi dependensi](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/packages/vitest/LICENSE.md)
- **K 26** Pola pengujian fungsi dengan hasil pasti untuk rumus progres. **P 14** Manifest menerima Vite 8, konfigurasi perlu ditinjau. [manifest](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/packages/vitest/package.json)
- **R 20** [push 2026-12-30](https://api.github.com/repos/vitest-dev/vitest) · [≥2](https://api.github.com/repos/vitest-dev/vitest/contributors?per_page=10) · [masalah terbuka](https://github.com/vitest-dev/vitest/issues?q=is%3Aissue+is%3Aopen) [#12456](https://github.com/vitest-dev/vitest/issues/12456) · [balasan](https://github.com/vitest-dev/vitest/issues/9751#issuecomment-3970156883)
- **A 0** Uji mengeksekusi modul, pisahkan konfigurasi data asli. Dependensi bawaan punya lisensi tersendiri, gerbang kuning sampai diperiksa. **D 10** [contoh](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/docs/guide/index.md#L79) + [uji](https://github.com/vitest-dev/vitest/blob/872d4b586a3860f78e43c592ec7dcf7702c42cae/examples/basic/test/basic.test.ts). **B 5** Alat pengembangan saja.

### E2 · Pratinjau dan rilis

**Utama** pertahankan [deploy-pages yang ada](../../.github/workflows/pages.yml) untuk demo. **Cadangan** pratinjau lokal. Catat sendiri versi terakhir yang lolos. Tunda pemilihan hosting server sampai kebutuhannya jelas.

Keyakinan tinggi untuk demo. Pages tidak menjalankan Express. Tinjau ulang untuk rilis dengan login dan penyimpanan.

#### actions/deploy-pages · 76 (pakai) · tahan

- [README](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md) · [MIT](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/LICENSE) · [v5.0.1 · 2026-09-01](https://github.com/actions/deploy-pages/releases/tag/v5.0.1)
- **K 28** Menerbitkan hasil build yang sudah diunggah. **P 15** Versi v5.0.1 sudah dirujuk alur proyek.
- **R 15** [push 2026-09-07](https://api.github.com/repos/actions/deploy-pages) · [≥2](https://api.github.com/repos/actions/deploy-pages/contributors?per_page=10) · [masalah terbuka](https://github.com/actions/deploy-pages/issues?q=is%3Aissue+is%3Aopen) [#434](https://github.com/actions/deploy-pages/issues/434) · balasan ?
- **A 0** Izin menulis Pages dan identitas hanya pada pekerjaan terbit dari main. **D 10** [contoh](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md#L15) + [uji](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/src/__tests__/internal/deployment.test.js). **B 8** Tanpa paket atau pekerjaan tambahan pada PR ini.

## Pembelajaran, pelaporan dan pemantauan

### A1 · Dari penyusunan modul ke peserta

**Utama** buat sendiri peta peran dan progres berdasarkan [produk](../PRODUK.md). **Cadangan** pelajari urutan terbit, kelas dan pendaftaran di Torus sebagai pola saja. Jangan pindah LMS.

Keyakinan sedang. Peta sederhana bisa melewatkan perbedaan versi antara modul yang terbit dan yang sedang dikerjakan. Tinjau pola Torus bila ada lebih dari satu versi.

#### Simon-Initiative/oli-torus · 70 (cadangan) · tahan

- [README](https://github.com/Simon-Initiative/oli-torus/blob/324081c7b1d51f4c4f3d2feec5a90808635a08b3/README.md) · [MIT](https://github.com/Simon-Initiative/oli-torus/blob/324081c7b1d51f4c4f3d2feec5a90808635a08b3/LICENSE.md) · [v0.36.1 · 2026-12-12](https://github.com/Simon-Initiative/oli-torus/releases/tag/v0.36.1)
- **K 26** Skenario memisahkan kuis latihan, penerbitan dan pendaftaran peserta. **P 12** Urutan dapat dipelajari terpisah dari sistem Torus.
- **R 15** [push 2026-12-30](https://api.github.com/repos/Simon-Initiative/oli-torus) · [≥2](https://api.github.com/repos/Simon-Initiative/oli-torus/contributors?per_page=10) · [masalah terbuka](https://github.com/Simon-Initiative/oli-torus/issues?q=is%3Aissue+is%3Aopen) [#5906](https://github.com/Simon-Initiative/oli-torus/issues/5906) · balasan ?
- **A 0** Akses analitik dan integrasi layanan tidak diperlukan untuk membaca. **D 10** [contoh](https://github.com/Simon-Initiative/oli-torus/blob/324081c7b1d51f4c4f3d2feec5a90808635a08b3/.agents/skills/build_scenario/assets/examples/project_to_delivery_workflow.scenario.yaml#L34) + [uji](https://github.com/Simon-Initiative/oli-torus/blob/324081c7b1d51f4c4f3d2feec5a90808635a08b3/assets/automation/tests/torus/student_delivery/adaptive-deck-advance.spec.ts). **B 7** Baca pola saja, tanpa server tambahan.

### A2 · Aktivitas dan umpan balik

**Utama** buat sendiri status jawaban dalam komponen yang ada. **Cadangan** bandingkan dengan pengaturan umpan balik Numbas. Jangan tambah editor atau standar pembelajaran yang ditunda.

Keyakinan sedang. Jawaban majemuk dapat memerlukan aturan per bagian. Tinjau kembali jika hasil per bagian tidak dapat dijelaskan.

#### numbas/Numbas · 65 (cadangan) · tahan

- [README](https://github.com/numbas/Numbas/blob/2f3a0d33ead5b392626096f23fd2b887660d195f/README.md) · [Apache-2.0](https://github.com/numbas/Numbas/blob/2f3a0d33ead5b392626096f23fd2b887660d195f/LICENSE) · [v11.0 · 2026-10-01](https://github.com/numbas/Numbas/releases/tag/v11.0)
- **K 23** Contoh memisahkan nilai total, status jawaban dan izin melihat jawaban. **P 10** Rujukan saja, kompiler Python tidak menyatu dengan Vite.
- **R 15** [push 2026-12-22](https://api.github.com/repos/numbas/Numbas) · [≥2](https://api.github.com/repos/numbas/Numbas/contributors?per_page=10) · [masalah terbuka](https://github.com/numbas/Numbas/issues?q=is%3Aissue+is%3Aopen) [#622](https://github.com/numbas/Numbas/issues/622) · balasan ?
- **A 0** Jangan kirim soal internal ke editor publik. **D 10** [contoh](https://github.com/numbas/Numbas/blob/2f3a0d33ead5b392626096f23fd2b887660d195f/tests/stability-test.exam#L31) + [uji](https://github.com/numbas/Numbas/blob/2f3a0d33ead5b392626096f23fd2b887660d195f/tests/diagnostic_scripts.js). **B 7** Cukup pelajari bentuk soal.

### A3 · Pencarian, komunitas dan pencapaian

**Utama** pertahankan [pencarian menu](../../src/components/layout/MenuSearch.tsx) dan filter judul. **Cadangan** kaji Fuse bila salah ketik sering mengosongkan hasil. Buat sendiri status notifikasi dan pencapaian sesuai produk, tanpa papan peringkat.

Keyakinan tinggi untuk katalog kecil. Filter biasa tidak tahan salah ketik. Ubah bila pencarian judul gagal dalam uji pengguna.

#### krisk/Fuse · 71 (cadangan) · tahan

- [README](https://github.com/krisk/Fuse/blob/298c83769bca10b5785f7f0ac377b2ff2cf72a69/README.md) · [Apache-2.0](https://github.com/krisk/Fuse/blob/298c83769bca10b5785f7f0ac377b2ff2cf72a69/LICENSE) · [v7.5.0 · 2026-07-13](https://github.com/krisk/Fuse/releases/tag/v7.5.0) + [v7.6.0-beta.7 · 2026-12-12](https://github.com/krisk/Fuse/releases/tag/v7.6.0-beta.7)
- **K 22** Pencarian pada beberapa kolom meski ejaan tidak persis. **P 14** Contoh JavaScript pada daftar lokal, perlu menyelaraskan urutan hasil.
- **R 20** [push 2026-12-27](https://api.github.com/repos/krisk/Fuse) · [≥2](https://api.github.com/repos/krisk/Fuse/contributors?per_page=10) · [masalah terbuka](https://github.com/krisk/Fuse/issues?q=is%3Aissue+is%3Aopen) [#870](https://github.com/krisk/Fuse/issues/870) · [balasan](https://github.com/krisk/Fuse/issues/870#issuecomment-7658433871)
- **A 0** Indeks hanya boleh menerima judul yang boleh dilihat peserta. **D 10** [contoh](https://github.com/krisk/Fuse/blob/298c83769bca10b5785f7f0ac377b2ff2cf72a69/README.md#L63) + [uji](https://github.com/krisk/Fuse/blob/298c83769bca10b5785f7f0ac377b2ff2cf72a69/test/cache-invalidation.test.js). **B 5** Terpisah dari pengambilan data.

### B3 · Ringkasan laporan

**Utama** tabel HTML dan [progres yang ada](../../src/components/ui/progress.tsx). **Cadangan** kaji Recharts jika tren dua seri penting. Buat sendiri ringkasan teks. Lewati grafik dekoratif, editor kaya dan pembaca media tambahan bila kontrol bawaan cukup.

Keyakinan sedang. Tabel panjang dapat menyembunyikan tren. Nilai ulang ketika admin perlu membandingkan perkembangan mingguan.

#### recharts/recharts · 67 (cadangan) · tahan

- [README](https://github.com/recharts/recharts/blob/30734f3f4ebf1574b63e29948183a1dd98d8fc3e/README.md) · [MIT](https://github.com/recharts/recharts/blob/30734f3f4ebf1574b63e29948183a1dd98d8fc3e/LICENSE) · [v3.11.3 · 2026-11-29](https://github.com/recharts/recharts/releases/tag/v3.11.3)
- **K 23** Grafik dua garis dengan sumbu dan keterangan saat disorot. **P 11** React 19 didukung. Perlu memeriksa react-is dan lebar ponsel. [manifest](https://github.com/recharts/recharts/blob/30734f3f4ebf1574b63e29948183a1dd98d8fc3e/package.json)
- **R 20** [push 2026-12-30](https://api.github.com/repos/recharts/recharts) · [≥2](https://api.github.com/repos/recharts/recharts/contributors?per_page=10) · [masalah terbuka](https://github.com/recharts/recharts/issues?q=is%3Aissue+is%3Aopen) [#8951](https://github.com/recharts/recharts/issues/8951) · [balasan](https://github.com/recharts/recharts/issues/710#issuecomment-1469068212)
- **A 0** Batasi data yang terungkap di keterangan grafik. **D 10** [contoh](https://github.com/recharts/recharts/blob/30734f3f4ebf1574b63e29948183a1dd98d8fc3e/README.md#L27) + [uji](https://github.com/recharts/recharts/blob/30734f3f4ebf1574b63e29948183a1dd98d8fc3e/test/chart/LineChart.spec.tsx). **B 3** Tambahan kode pada laporan, bisa dipisah per halaman.

### D3 · Data pribadi dan audit

**Utama** buat sendiri daftar tujuan, masa simpan, pihak berwenang dan bukti tindak lanjut untuk dibahas dengan penanggung jawab. **Cadangan** prosedur manual terkontrol untuk permintaan data. Hindari perekaman isi baris lengkap.

Keyakinan rendah. Prosedur manual sulit dilacak. Tinjau kembali setelah aturan perusahaan dan kemampuan hosting diketahui. **Kekurangan satu repo** karena [enam baris D3](katalog.csv#L141-L146) seluruhnya cadangan. Tidak ada calon yang boleh dibaca dalam. Lisensi, rilis, contoh dan skor baru tidak berlaku.


### E3 · Mengetahui gangguan

**Utama** pemeriksaan respons dan catatan galat tanpa identitas. **Cadangan** kaji Uptime Kuma jika ada tempat terpisah. Buat sendiri daftar kontak tindak lanjut di luar repo publik. Lewati dasbor tambahan tanpa petugas.

Keyakinan sedang. Pemeriksaan dari host yang sama ikut mati saat host gagal. Tinjau ulang bila tersedia pemantau independen dengan biaya terkonfirmasi.

#### louislam/uptime-kuma · 62 (cadangan) · tahan

- [README](https://github.com/louislam/uptime-kuma/blob/f890e8941de7c53c782f225b5ed4012b097bd699/README.md) · [MIT](https://github.com/louislam/uptime-kuma/blob/f890e8941de7c53c782f225b5ed4012b097bd699/LICENSE) · [2.5.14 · 2026-12-30](https://github.com/louislam/uptime-kuma/releases/tag/2.5.14)
- **K 23** Pemeriksaan HTTP, status dan pemberitahuan. **P 9** Berdiri sendiri lewat Docker tetapi perlu host pemantau.
- **R 20** [push 2026-12-30](https://api.github.com/repos/louislam/uptime-kuma) · [≥2](https://api.github.com/repos/louislam/uptime-kuma/contributors?per_page=10) · [masalah terbuka](https://github.com/louislam/uptime-kuma/issues?q=is%3Aissue+is%3Aopen) [#8479](https://github.com/louislam/uptime-kuma/issues/8479) · [balasan](https://github.com/louislam/uptime-kuma/issues/8335#issuecomment-7398387012)
- **A 0** Pemberitahuan keluar bisa membawa alamat internal. **D 10** [contoh](https://github.com/louislam/uptime-kuma/blob/f890e8941de7c53c782f225b5ed4012b097bd699/README.md#L41) + [uji](https://github.com/louislam/uptime-kuma/blob/f890e8941de7c53c782f225b5ed4012b097bd699/test/e2e/specs/api-keys.spec.js). **B 0** Biaya mesin terpisah tidak ditemukan.
