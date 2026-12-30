# Status riset

Terpisah dari `docs/STATUS.md` supaya tidak bentrok dengan sesi pembuatan.

- **Tahap sekarang** · R4c, R5 dan R6 selesai. [M1](USULAN-M1.md) belum dijawab
- **Cabang:** `riset-s8` dari `9b7f2cc`
- **Baris katalog:** 215 dari 215

| Tahap | Status | Pengerja | Tanggal | Catatan |
|---|---|---|---|---|
| R0 | Selesai | Codex | 2026-12-30 | Empat jawaban tersimpan |
| R1 | Selesai | Dot | 2026-12-30 | A1 12/12, A2 13/13, A3 12/12, B1 18/18, B2 7/7, B3 12/12, B4 15/15; PR #6 digabung |
| R2 | Selesai | Codex | 2026-12-30 | C1 10, C2 11, C3 9, D1 9, D2 11, D3 6 |
| R3 | Selesai | Codex | 2026-12-30 | E1 10, E2 8, E3 7, F1 10, F2 35 |
| R4a | Selesai | Codex | 2026-12-30 | 22 repo A–E. D3 tanpa calon, enam cadangan tidak dinaikkan |
| R4b | Selesai | Codex | 2026-12-30 | F1 3, F2 17 (dua per subkelas dan satu standar F2h) |
| R4c | Selesai | Codex | 2026-12-31 | [Hasil](HASIL-VISUAL.md) 25/25 |
| R5 | Selesai | Codex | 2026-12-31 | [18 kelas](KERANGKA.md), tanpa paket baru |
| R6 | Selesai | Codex | 2026-12-31 | [Dua draf](SKILL-USULAN.md), belum dipasang |
| R7 | Menunggu persetujuan | | | |

## Jawaban pemilik
Sumber [OTOMASI.md](../OTOMASI.md#jawaban-r0-untuk-s5).

- Uji coba pertama sampai 30 orang.
- Gunakan layanan awan dengan data contoh. Tanya tim IT sebelum memakai data karyawan asli.
- Anggaran Rp0 per bulan.
- Materi internal belum boleh dikirim ke AI luar.

## Catatan untuk akun berikutnya
S5, S6 dan [S7](#s7-r4a-dan-r4b) sudah digabung (#6–#8). [S8](../sesi/A-tampilan.md#s8) siap ditinjau. [M1](USULAN-M1.md) belum dijawab. Berhenti sebelum S9.

## S8 R4c

- 30 Desember 2026 · [V01](HASIL-VISUAL.md#v01--25d-berlapis) selesai dinilai. Halaman demo, produk, video dan panduan dibuka. Isi video belum ditonton. Efek dan kinerja belum diuji. Tidak ada pemasangan atau penyalinan aset.
- `wc -c src/assets/images/hero_lms_navy_1798540183409.jpg` menghasilkan 504.133 byte. Lint dan build lokal belum diuji karena Bun tidak tersedia. Uji akun baru belum dilakukan.
- 31 Desember 2026 WIB · V02–V12, I01–I04 dan T01–T09 melengkapi 25 penilaian. Pencarian dari nama teknik, tugas layar dan contoh produk, termasuk penggeser waktu WAI, pengenalan alat H5P dan jaringan catatan Obsidian. Sembilan temuan di luar 16 butir awal. [Sumber per teknik dan batas pemeriksaan](HASIL-VISUAL.md#cara-membaca). Halaman rujukan dibuka. Isi video belum ditonton. Tidak ada uji perangkat, klaim ukuran paket atau persetujuan memasang.

## S8 R5

- Pemeriksaan CSV dengan Python. 215 nama unik, 14 kolom terisi, jumlah per kelas sesuai 18 sasaran. Sampel acak dengan benih 831, sepuluh dari sepuluh lisensi cocok dengan kolom SPDX di API asli dan semua tidak diarsipkan. NOASSERTION berarti belum ada kepastian izin.
- [sadmann7/diceui · MIT](https://api.github.com/repos/sadmann7/diceui) · [demarketed/view-transitions-polyfill · ISC](https://api.github.com/repos/demarketed/view-transitions-polyfill) · [expressjs/morgan · MIT](https://api.github.com/repos/expressjs/morgan) · [caprover/caprover · NOASSERTION](https://api.github.com/repos/caprover/caprover) · [radix-ui/primitives · MIT](https://api.github.com/repos/radix-ui/primitives) · [classroomio/classroomio · AGPL-3.0](https://api.github.com/repos/classroomio/classroomio) · [satnaing/shadcn-admin · MIT](https://api.github.com/repos/satnaing/shadcn-admin) · [github/tab-container-element · MIT](https://api.github.com/repos/github/tab-container-element) · [shieldfy/API-Security-Checklist · MIT](https://api.github.com/repos/shieldfy/API-Security-Checklist) · [heydamir/unslop · CC-BY-4.0](https://api.github.com/repos/heydamir/unslop)

## S8 R6

- Empat sumber skill dan empat lisensi MIT dibuka ulang pada versi di [draf](SKILL-USULAN.md). Tidak ada skrip yang dijalankan atau teks sumber yang dipindahkan. Pengujian manfaat menunggu M1.
- [Daftar M1](USULAN-M1.md) memuat tujuh nomor. Ukuran teks dihitung dari isi blok UTF-8 termasuk baris akhir, tanpa pagar Markdown. Belum ada jawaban. Peninjauan [S11–S34](../PETA-SESI.md#memperbarui-rencana-tanpa-kembali-ke-claude) menambah contoh pemeriksaan. Keputusan terkunci dan kriteria lama dipertahankan.

## Pemeriksaan S8

- Putaran 1 · Dari [status proyek](../STATUS.md) buka [M1](USULAN-M1.md). Nomor 1–7 punya tujuh kolom penjelasan. Memilih 1, 2, 3 tidak mengizinkan 4–7. Tidak ada keputusan yang tercatat di OTOMASI. Perbaikan pada rujukan video cincin, label video model 3D dan petunjuk serah terima.
- Pemeriksaan Python atas Markdown dan CSV memastikan 25 jumlah nilai sesuai enam bobot dan lima calon teratas cocok dengan M1. Ada tiga teknik V01–V12 di antaranya. Dua draf di bawah 60 baris. Tautan kelas mengarah ke PILIHAN, seluruh kriteria lulus lama tetap ada di kartu, perubahan hanya di docs. `git diff --check main` bersih.
- Putaran 2 · `pandoc --from=gfm --to=json` dari kedua halaman status mencapai satu tabel berisi tujuh pilihan. Tujuh tautan menuju bagian yang sesuai. Tabel visual memuat 25 baris dan kerangka 18. Tidak ada temuan berat atau sedang yang tersisa pada dokumen.
- `bun run lint` dan `bun run build` lokal berhenti sebelum berjalan karena Bun tidak ditemukan. Lihat **Lint and build demo** di PR. Build biasa belum diuji. Aplikasi tidak berubah sehingga uji layar aplikasi tidak berlaku untuk perubahan dokumen. Uji akun baru belum dilakukan. Tidak ada izin S9, pemasangan, biaya atau data karyawan.

## Pencarian R1 (data GitHub per 30 Desember 2026)
Tautan pencarian sesuai kode awal kolom catatan. Bintang, lisensi SPDX, tanggal push, arsip, fork dan ukuran diperiksa dari hasil Search API; penilaian kecocokan masih ringan, bukan persetujuan pemasangan. NOASSERTION berarti lisensi belum jelas.

- [A1a](https://api.github.com/search/repositories?q=lms+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A1b](https://api.github.com/search/repositories?q=%22learning+management+system%22+in%3Aname%2Cdescription%2Creadme+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A1c](https://api.github.com/search/repositories?q=%22e-learning+platform%22+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E25+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **A1 12/12:** pelajari pola navigasi, penyusunan modul, progres dan peran dari LMS terbuka. Tanpa paket baru: lanjutkan komponen LEAD LMS. Tidak perlu menulis ulang LMS atau meniru fitur komersial. Gerbang merah berarti rujukan pola saja, tidak menyalin kode; kandidat hijau belum disetujui.

- [A2a](https://api.github.com/search/repositories?q=quiz+video+learning+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E20+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A2b](https://api.github.com/search/repositories?q=h5p+OR+xapi+OR+question-bank+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E40+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A2c](https://api.github.com/search/repositories?q=interactive+content+quiz+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E20+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A2d](https://api.github.com/search/repositories?q=elearning+authoring+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E20+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A2e](https://api.github.com/search/repositories?q=quiz+assessment+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **A2 13/13:** Numbas sebagai rujukan kuis; H5P untuk pola aktivitas; xAPI dan SCORM sekadar riset, tidak perlu dibuat sebelum fitur dasar berjalan. Tanpa paket baru: gunakan komponen dan kontrak aktivitas yang sudah ada. Calon dengan gerbang merah hanya dipelajari polanya. Tidak ada kode kandidat yang dijalankan.

- [A3a](https://api.github.com/search/repositories?q=forum+community+discussion+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E200+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A3b](https://api.github.com/search/repositories?q=notification+center+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A3c](https://api.github.com/search/repositories?q=search+engine+OR+gamification+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E250+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A3d](https://api.github.com/search/repositories?q=javascript+fuzzy+search+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A3e](https://api.github.com/search/repositories?q=notification+infrastructure+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [A3f](https://api.github.com/search/repositories?q=gamification+badges+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E10+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **A3 12/12:** pencarian fuzzy JavaScript layak dibandingkan dengan pencarian yang sudah ada. Tanpa paket baru: gunakan pencarian, notifikasi, komunitas dan lencana LEAD LMS, ukur dulu kelemahannya. Tidak perlu server pencarian atau gamifikasi terpisah dan tidak boleh leaderboard. Kandidat layanan hanya rujukan; tidak mengirim data keluar.

- [B1a](https://api.github.com/search/repositories?q=react+tailwind+components+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E250+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B1b](https://api.github.com/search/repositories?q=react+accessible+headless+components+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B1c](https://api.github.com/search/repositories?q=react+design+system+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E200+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B1d](https://api.github.com/search/repositories?q=shadcn+in%3Aname%2Cdescription+stars%3A%3E1000+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **B1 18/18**: Button saat ini sudah memakai Radix Slot, CVA, cn, focus-visible dan ukuran sentuh 44 px. Pertahankan komponen dan token yang ada; shadcn dan Dice UI menjadi rujukan pola bila ada celah, bukan instalasi ulang. Dashboard Vite dapat dibandingkan untuk S18. Tidak perlu mengganti sistem desain.

- [B2a](https://api.github.com/search/repositories?q=accessibility+checker+wcag+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E25+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B2b](https://api.github.com/search/repositories?q=react+internationalization+i18n+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B2c](https://api.github.com/search/repositories?q=keyboard+accessibility+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B2d](https://api.github.com/search/repositories?q=axe+accessibility+testing+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **B2 7/7**: audit otomatis axe dan kontras dapat melengkapi uji keyboard manual. Tanpa paket baru: uji fokus, kontras dan navigasi yang sudah ada serta gunakan Intl bawaan untuk Bahasa Indonesia. Tidak perlu mesin penerjemahan jika hanya satu bahasa. Lisensi MPL/LGPL baru ditelaah saat baca dalam.

- [B3a](https://api.github.com/search/repositories?q=react+chart+library+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B3b](https://api.github.com/search/repositories?q=react+rich+text+editor+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B3c](https://api.github.com/search/repositories?q=react+pdf+viewer+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B3d](https://api.github.com/search/repositories?q=react+table+data+grid+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B3e](https://api.github.com/search/repositories?q=react+video+player+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **B3 12/12:** grafik, tabel, editor, PDF dan video masing-masing memiliki pembanding. Tanpa paket baru: pakai grafik CSS/SVG, tabel HTML, textarea, iframe PDF terkontrol dan video HTML dulu. Tidak perlu spreadsheet lengkap atau editor kolaboratif. Uji aksesibilitas, keamanan konten dan ukuran bundel sebelum pilihan final.

- [B4a](https://api.github.com/search/repositories?q=react+animation+motion+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4b](https://api.github.com/search/repositories?q=css+scroll+animation+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4c](https://api.github.com/search/repositories?q=webgl+parallax+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4d](https://api.github.com/search/repositories?q=react+three+3d+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4e](https://api.github.com/search/repositories?q=interactive+vector+animation+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E100+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4f](https://api.github.com/search/repositories?q=pixijs+in%3Aname+stars%3A%3E200+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4g](https://api.github.com/search/repositories?q=rive+wasm+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4h](https://api.github.com/search/repositories?q=scroll-driven-animations+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E20+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4i](https://api.github.com/search/repositories?q=vanilla-tilt+in%3Aname+stars%3A%3E50+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- [B4j](https://api.github.com/search/repositories?q=view+transitions+api+in%3Aname%2Cdescription%2Ctopics+stars%3A%3E30+is%3Apublic+archived%3Afalse+fork%3Afalse+-user%3Asaalwamohamad-rgb&per_page=60)
- **B4 15/15:** efek 2.5D, tilt, CSS scroll, paralaks kedalaman, WebGL dan vektor dikatalogkan untuk evaluasi S8. Tanpa paket baru: CSS perspective/transform, SVG, scroll dan View Transitions native dengan cadangan reduced-motion; tidak perlu WebGL bila hanya hiasan. Batas TEKNIK-VISUAL.md tetap berlaku; belum menguji atau memilih pemenang.

## Pemeriksaan R1 (putaran 1)
- Validasi CSV dengan Python `csv.DictReader`: 89/89 repo unik (tanpa duplikasi kapitalisasi), 14 kolom terisi; jumlah kelas 12/13/12/18/7/12/15. Setiap baris dicocokkan dengan hasil Search API: URL, bintang, SPDX, tanggal push, arsip, fork, publik, ukuran >0 dan skor rawat. Semua lulus.
- Pemeriksaan ulang 10 baris acak dengan `random.Random(20261230).sample(rows, 10)` terhadap API repo langsung: 10/10 lisensi sama, publik, bukan fork, bukan arsip dan tidak kosong.
  - [sallowayma-git/IELTS-practice](https://api.github.com/repos/sallowayma-git/IELTS-practice): GPL-3.0, lulus.
  - [videojs/video.js](https://api.github.com/repos/videojs/video.js): NOASSERTION, lulus.
  - [pdfme/pdfme](https://api.github.com/repos/pdfme/pdfme): MIT, lulus.
  - [demarketed/view-transitions-polyfill](https://api.github.com/repos/demarketed/view-transitions-polyfill): ISC, lulus.
  - [nextapps-de/flexsearch](https://api.github.com/repos/nextapps-de/flexsearch): Apache-2.0, lulus.
  - [micku7zu/vanilla-tilt.js](https://api.github.com/repos/micku7zu/vanilla-tilt.js): MIT, lulus.
  - [h5p/h5p-cli](https://api.github.com/repos/h5p/h5p-cli): MIT, lulus.
  - [github/tab-container-element](https://api.github.com/repos/github/tab-container-element): MIT, lulus.
  - [anaralabs/lector](https://api.github.com/repos/anaralabs/lector): MIT, lulus.
  - [ianstormtaylor/slate](https://api.github.com/repos/ianstormtaylor/slate): MIT, lulus.
- Katalog ini penyaringan ringan; lisensi berkas individual, kerentanan, kompatibilitas nyata dan ukuran bundel masih perlu baca dalam/uji sebelum persetujuan. Tidak ada paket baru atau isi repo kandidat yang dijalankan. Tidak ada perubahan tampilan, server, konfigurasi, atau data karyawan. Lint dan build menunggu GitHub Actions pada PR.

## S6 R2 dan R3

Per 30 Desember 2026, API GitHub publik. Cocokkan kode awal catatan untuk menelusuri hasil lewat tautan di bawah. Urutan pencarian mencakup teknik, masalah dan contoh produk. Hanya repo asli berisi data, bukan fork, bukan cermin dan belum diarsipkan. Angka bintang bisa berubah. Nilai rawat memakai selisih tanggal UTC. Calon untuk dibaca lebih dalam perlu kecocokan 3, rawat minimal 2 dan lisensi hijau. Sisanya cadangan untuk perbandingan atau gugur bila rawat 0. Merah hanya pola, kuning perlu pemeriksaan berkas. Belum ada persetujuan pemasangan.

### C1 · 10/10

`applyLocation` di [App.tsx](../../src/App.tsx) sudah membaca hash, memeriksa peran dan menangani tautan lama. Tanpa paket, pertahankan alur ini dan data contoh di src/demo. Tunda penggantian router sampai ada alur yang gagal. Kecocokan React 19 belum diuji.

[C1a](https://api.github.com/search/repositories?q=react+router+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C1b](https://api.github.com/search/repositories?q=react+form+validation+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C1c](https://api.github.com/search/repositories?q=tanstack+query+OR+swr+in%3Aname%2Cdescription+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C1d](https://api.github.com/search/repositories?q=mock+service+worker+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### C2 · 11/11

Express dan Zod sudah tersedia untuk memeriksa isian. Antrean berbasis PostgreSQL menghindari layanan Redis tambahan, tetapi pemulihan tugas gagal belum diuji. Tunda antrean untuk operasi singkat.

[C2a](https://api.github.com/search/repositories?q=express+middleware+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C2b](https://api.github.com/search/repositories?q=node+job+queue+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C2c](https://api.github.com/search/repositories?q=multer+OR+express-rate-limit+OR+express-validator+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### C3 · 9/9

Gunakan Drizzle untuk riwayat skema dan SQL untuk data awal rekaan. Tunda migrasi tanpa jeda untuk uji kecil. Cadangan baru terbukti berguna setelah berhasil dipulihkan ke basis data terpisah.

[C3a](https://api.github.com/search/repositories?q=postgres+migration+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C3b](https://api.github.com/search/repositories?q=postgres+backup+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [C3c](https://api.github.com/search/repositories?q=pgbackrest+OR+pg_dump+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### D1 · 9/9

Pertahankan Firebase Auth untuk identitas dan uji matriks peran di Express tanpa paket baru. Tunda layanan izin terpisah untuk 30 peserta. Menyembunyikan menu saja belum membuktikan akses server benar.

[D1a](https://api.github.com/search/repositories?q=rbac+authorization+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D1b](https://api.github.com/search/repositories?q=node+access+control+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D1c](https://api.github.com/search/repositories?q=casbin+OR+oso+OR+openfga+in%3Aname+stars%3A%3E300+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### D2 · 11/11

Tanpa paket, tinjau perubahan berkas kunci dan pemberitahuan dependensi di GitHub. Bedakan pemeriksaan versi, jejak paket dan pencegahan kebocoran. Tunda bot pembaruan kedua. Cakupan Bun dan syarat biaya layanan belum dipastikan.

[D2a](https://api.github.com/search/repositories?q=dependency+updates+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D2b](https://api.github.com/search/repositories?q=security+checklist+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D2c](https://api.github.com/search/repositories?q=scorecard+OR+gitleaks+OR+dependabot+OR+renovate+in%3Aname+stars%3A%3E500+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D2d](https://api.github.com/search/repositories?q=ASVS+OR+cyclonedx+OR+osv-scanner+in%3Aname+stars%3A%3E200+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### D3 · 6/6

Catat tujuan, penanggung jawab dan masa simpan per jenis data dalam tabel sederhana. Tunda platform persetujuan khusus kuki jika tidak dibutuhkan. Jejak audit jangan menyimpan ulang isi pribadi yang sudah dihapus. Aturan masa simpan perlu keputusan pemilik.

[D3a](https://api.github.com/search/repositories?q=consent+management+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D3b](https://api.github.com/search/repositories?q=audit+log+postgres+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D3c](https://api.github.com/search/repositories?q=data+privacy+GDPR+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D3d](https://api.github.com/search/repositories?q=fides+OR+pgaudit+OR+data-retention+in%3Aname+stars%3A%3E15+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [D3e](https://api.github.com/search/repositories?q=GDPR+deletion+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### E1 · 10/10

Gunakan uji bawaan Bun dan pemeriksaan manual tiga lebar layar tanpa paket baru. Pisahkan uji logika nilai dari alur peserta dan perbandingan gambar. Tunda simulasi beban besar sebelum ada lingkungan uji terisolasi.

[E1a](https://api.github.com/search/repositories?q=browser+testing+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E1b](https://api.github.com/search/repositories?q=load+testing+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E1c](https://api.github.com/search/repositories?q=vitest+OR+playwright+OR+testing-library+in%3Aname+stars%3A%3E500+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### E2 · 8/8

Alur GitHub Actions proyek sudah memeriksa PR dan membangun demo Pages. Pakai kembali alur itu tanpa paket tambahan. Tunda server sendiri sampai ada penanggung jawab. Mengembalikan versi aplikasi belum tentu mengembalikan skema basis data.

[E2a](https://api.github.com/search/repositories?q=github+actions+deploy+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E2b](https://api.github.com/search/repositories?q=self+hosted+deployment+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E2c](https://api.github.com/search/repositories?q=dokku+OR+coolify+OR+caprover+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E2d](https://api.github.com/search/repositories?q=deployment+rollback+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### E3 · 7/7

Mulai dengan catatan galat tanpa identitas dan pemeriksaan respons sederhana. Tunda dasbor lengkap bila tidak ada orang yang menindaklanjuti peringatan. Belum diuji apakah pemantauan tetap bekerja ketika host utama gagal.

[E3a](https://api.github.com/search/repositories?q=uptime+monitoring+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E3b](https://api.github.com/search/repositories?q=error+tracking+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [E3c](https://api.github.com/search/repositories?q=prometheus+OR+grafana+in%3Aname+stars%3A%3E1000+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### F1 · 10/10

Rp0 dan larangan mengirim materi internal ke AI luar tetap berlaku. Tanpa paket, cari judul materi dan tampilkan tautan sumber. Tunda jawaban generatif sampai tersedia pemrosesan lokal yang terverifikasi, batas panjang jawaban dan uji dengan pertanyaan rekaan. Lisensi model, kebutuhan mesin dan koneksi keluar belum diuji.

[F1a](https://api.github.com/search/repositories?q=local+rag+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F1b](https://api.github.com/search/repositories?q=rag+evaluation+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F1c](https://api.github.com/search/repositories?q=ollama+OR+llama.cpp+OR+localai+in%3Aname+stars%3A%3E1000+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F1d](https://api.github.com/search/repositories?q=local+rag+citations+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

### F2 · 35/35

Kode sebelum titik koma menunjuk pencarian. Kode sesudahnya menunjukkan subkelas. Tanpa paket, gunakan kartu, panduan dan catatan serah terima yang sudah ada. Tunda otomatisasi rilis dan agen tambahan. Mengacu [OWASP Agentic Skills Top 10](https://owasp.github.io/www-project-agentic-skills-top-10/), periksa asal, izin minimum, akses jaringan dan skrip sebelum mempercayai skill. Lisensi repo belum menjamin lisensi setiap skill.

[F2a](https://api.github.com/search/repositories?q=planning+skills+agent+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2b](https://api.github.com/search/repositories?q=ui+design+skills+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2c](https://api.github.com/search/repositories?q=react+skills+agent+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2d](https://api.github.com/search/repositories?q=browser+testing+skills+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2e](https://api.github.com/search/repositories?q=code+review+skills+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2f](https://api.github.com/search/repositories?q=database+skills+postgres+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2g](https://api.github.com/search/repositories?q=github+actions+skills+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2h](https://api.github.com/search/repositories?q=documentation+skills+agent+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2i](https://api.github.com/search/repositories?q=spec-kit+OR+superpowers+OR+agent-skills+in%3Aname+stars%3A%3E1000+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2j](https://api.github.com/search/repositories?q=tailwind+skill+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2k](https://api.github.com/search/repositories?q=playwright+skill+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2l](https://api.github.com/search/repositories?q=release+skill+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2m](https://api.github.com/search/repositories?q=handoff+skill+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2n](https://api.github.com/search/repositories?q=release+skill+claude+code+in%3Adescription+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40) · [F2o](https://api.github.com/search/repositories?q=code+review+skill+in%3Aname+is%3Apublic+fork%3Afalse+archived%3Afalse+size%3A%3E0+-user%3Asaalwamohamad-rgb&per_page=40)

## Pemeriksaan S6

- 51 pencarian publik, termasuk pencarian tambahan untuk mengisi bagian yang kurang terwakili. Contohnya F2g menghasilkan banyak latihan salinan. F2l juga memuat salinan sehingga F2n mempersempit pencarian ke deskripsi alur rilis. Tidak ada latihan salinan yang dihitung. Di tiap kelas lebih dari seperempat hasil terpilih berasal dari luar benih panduan.
- R1 89 baris tetap identik. C menambah 30 menjadi 119, D menambah 26 menjadi 145, E menambah 25 menjadi 170, F1 menambah 10 menjadi 180 dan F2 menambah 35 menjadi 215. Tidak ada kuota yang dipindah. Dari 126 tambahan, 68 calon baca dalam, 56 cadangan dan 2 gugur.
- F2a perencanaan 5, F2b desain 5, F2c React dan Tailwind 4 repo, F2d browser 5, F2e peninjauan 4, F2f basis data 4, F2g rilis 4 dan F2h serah terima 4.
- Putaran 1 dengan Python `csv.reader` dan `Counter` memeriksa 215 nama unik tanpa membedakan huruf besar, 14 kolom terisi, batas 15 kata, URL, kode sumber dan kuota 18 kelas. Semua 126 tambahan cocok dengan data pencarian untuk bintang, SPDX, tanggal push, rawat, ukuran dan status repo. `git diff --check main` bersih.
- `random.Random(6215).sample(rows, 10)` tanpa judul, dibaca ulang lewat API repo asli. Seluruhnya publik, berisi data, bukan fork, cermin atau arsip. Nama, SPDX, bintang dan tanggal push cocok 10/10. Angka API di kiri, nilai katalog di kanan.

- [richwrd/postgres-audit-log](https://api.github.com/repos/richwrd/postgres-audit-log) · MIT · 2 ★ · 2026-04-08 · katalog 2 ★ / 2026-04-08
- [sadmann7/tablecn](https://api.github.com/repos/sadmann7/tablecn) · MIT · 6412 ★ · 2026-12-30 · katalog 6412 ★ / 2026-12-30
- [raineorshine/npm-check-updates](https://api.github.com/repos/raineorshine/npm-check-updates) · Apache-2.0 · 10334 ★ · 2026-12-30 · katalog 10334 ★ / 2026-12-30
- [Simon-Initiative/oli-torus](https://api.github.com/repos/Simon-Initiative/oli-torus) · MIT · 119 ★ · 2026-12-30 · katalog 119 ★ / 2026-12-30
- [testing-library/dom-testing-library](https://api.github.com/repos/testing-library/dom-testing-library) · MIT · 3350 ★ · 2026-09-15 · katalog 3350 ★ / 2026-09-15
- [TanStack/db](https://api.github.com/repos/TanStack/db) · MIT · 4021 ★ · 2026-12-26 · katalog 4021 ★ / 2026-12-26
- [express-rate-limit/express-rate-limit](https://api.github.com/repos/express-rate-limit/express-rate-limit) · MIT · 3323 ★ · 2026-12-24 · katalog 3323 ★ / 2026-12-24
- [radix-ui/primitives](https://api.github.com/repos/radix-ui/primitives) · MIT · 19984 ★ · 2026-12-28 · katalog 19984 ★ / 2026-12-28
- [ueberdosis/tiptap](https://api.github.com/repos/ueberdosis/tiptap) · MIT · 39424 ★ · 2026-12-30 · katalog 39424 ★ / 2026-12-30
- [eakbulut/dolly](https://api.github.com/repos/eakbulut/dolly) · MIT · 34 ★ · 2026-12-26 · katalog 34 ★ / 2026-12-26

Bun 1.5.0 sementara dengan `bun install --frozen-lockfile --ignore-scripts` untuk dependensi proyek. `bun run lint`, `bun run build` dan `bun run build --mode demo --base=/lead-lms/` lulus. Kedua build memperingatkan ukuran bundel. Pengujian layar, ukuran JavaScript tambahan dan perilaku aplikasi tidak berlaku untuk perubahan dokumentasi ini. Uji akun baru belum dilakukan. Kuota lima jam tidak terlihat sehingga hasil disimpan per kelompok.

Belum menguji kompatibilitas, keamanan, biaya operasi atau isi skrip kandidat. Tidak ada kandidat yang dipasang atau dijalankan. Tidak ada materi internal dikirim ke AI luar. [S7](../sesi/A-tampilan.md#s7) baru dimulai setelah S6 digabung.

## S7 R4a dan R4b

[Indeks pilihan](PILIHAN.md#cari-berdasarkan-kebutuhan) · [Aturan](CARA-MEMILIH.md) · [Sesi](../sesi/A-tampilan.md#s7)

Cabang `riset-s7` dari `17dc4f3`, sesudah #7. Katalog tidak diubah. Sumber awal, sudut pencarian dan alternatif tanpa paket mengikuti R1–R3 di atas. Dari 215 repo, 98 berstatus calon. Baca lebih jauh 42 yang mewakili tugas kelas, terutama yang dekat dengan galeri dan pengujian. Sisanya tidak dinilai dalam S7.

| Lingkup | Repo | Batas |
|---|---:|---|
| B1, B2, B4, C1 | 8 | Dua per kelas. Utamakan komponen, formulir dan demo yang sudah ada. |
| C2, C3, D1, D2, E1, E2 | 9 | Satu per kelas, dua untuk C3, D2 dan E1 karena fungsi berbeda. |
| A1, A2, A3, B3, D3, E3 | 5 | Satu per kelas kecuali D3. Enam cadangan, nol calon. Tidak ada yang dinaikkan. |
| F1 | 3 | Semua gugur untuk penggunaan sekarang. Mesin, biaya dan pemisahan data belum terbukti. |
| F2a–h | 17 | Dua repo skill per subkelas dan satu standar tambahan di F2h. F2g tanpa pilihan luar yang lolos. |

- 29 ditahan, 13 gugur. Tidak ada persetujuan pemasangan. Enam skor mencapai 75, tetapi bukti keamanan operasional belum ada. Lisensi per berkas bisa berbeda dari GitHub SPDX. Ada 29 rilis GitHub, dua tanggal publikasi npm untuk repo tanpa rilis GitHub dan 11 tanpa tanggal rilis yang ditemukan. Rilis lama tetap ditulis apa adanya.
- Pemeriksaan statis membaca teks lengkap 16 SKILL.md pilihan dan 15 skrip terkait, termasuk kait dan berkas uji penganalisis. Dua SKILL.md pendukung alur rilis juga diperiksa. Pemeriksaan meliputi pemanggilan alat, jaringan, izin, teks tersembunyi dan penulisan berkas. Bagian terkait ditinjau dalam konteks. Bukan audit menyeluruh atas semua koleksi, dependensi, instalasi atau lingkungan eksekusi. Lihat nama skill, contoh, berkas dan jumlah baris per entri. `ibelick/ui-skills` tidak dihitung karena pohon repo tidak memuat SKILL.md statis.
- Putaran 1, baca ulang sebagai penerus. Indeks per kelas dan nama skill ditambahkan agar pembaca tidak perlu membuka setiap sumber. Keterangan lisensi diperbaiki khusus untuk dokumen Agent Skills, paket Motion, Vitest dan pilihan lisensi Squawk. Periksa dengan Python `csv.DictReader`, `Counter` dan data GitHub. Ada 215 nama unik, 14 kolom terisi, 42 pilihan unik hanya dari calon. Jumlah tiap skor dan ambangnya cocok. Semua 169 berkas sumber unik di tautan GitHub terbaca pada revisi yang dicantumkan. Semua nomor baris contoh berada dalam berkas. `pandoc -f gfm -t html docs/riset/PILIHAN.md` menghasilkan 42 judul repo.
- Putaran 2, periksa hasil tampilan Markdown dari GitHub Contents API (`application/vnd.github.html+json`). Ke-26 tujuan indeks (18 kelas dan 8 subkelas) ada, 42 judul repo tampil, tautan ke bagian dokumen panduan dan bukti cocok. Tambahkan pintasan langsung dari status proyek. Tidak ada temuan berat atau sedang yang tersisa untuk dokumen. Ulasan dilakukan sendiri, tanpa percakapan atau agen baru.
- Sampel `random.Random(7215).sample(range(215), 10)`, indeks 0 mulai baris data pertama. Lisensi dan status tidak diarsipkan cocok 10/10 pada API sumber. NOASSERTION tetap berarti lisensi tidak pasti.

[comet-ml/opik Apache-2.0](https://api.github.com/repos/comet-ml/opik) · [mochajs/mocha MIT](https://api.github.com/repos/mochajs/mocha) · [vibrantlabsai/ragas Apache-2.0](https://api.github.com/repos/vibrantlabsai/ragas) · [m31coding/fuzzy-search MIT](https://api.github.com/repos/m31coding/fuzzy-search) · [ostikwhy-blip/claude-code-handoff-skill MIT](https://api.github.com/repos/ostikwhy-blip/claude-code-handoff-skill) · [veolms/veolms AGPL-3.0](https://api.github.com/repos/veolms/veolms) · [pa11y/pa11y LGPL-3.0](https://api.github.com/repos/pa11y/pa11y) · [cypress-io/cypress MIT](https://api.github.com/repos/cypress-io/cypress) · [seeden/rbac MIT](https://api.github.com/repos/seeden/rbac) · [bugsink/bugsink NOASSERTION](https://api.github.com/repos/bugsink/bugsink)

`git diff --check main` bersih. `bun run lint` dan `bun run build` lokal belum diuji karena `bun: command not found` dan tidak ada dependensi lokal. Tidak memasang perangkat lunak. Lihat pekerjaan **Lint and build demo** pada PR untuk lint dan build demo. Layar, keyboard, ukuran JavaScript, nilai dan hak akses tidak berubah sehingga uji aplikasi tidak berlaku pada perubahan dokumen ini. Uji akun baru belum dilakukan. Tidak ada kandidat yang dipasang atau dijalankan untuk evaluasi. Tidak ada materi internal dikirim ke AI luar. Kuota lima jam tidak terlihat, hasil didorong per bagian.
