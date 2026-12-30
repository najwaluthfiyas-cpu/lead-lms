# Status riset

Terpisah dari `docs/STATUS.md` supaya tidak bentrok dengan sesi pembuatan.

- **Tahap sekarang:** R1 selesai (89/89); R2 menunggu S5 digabung
- **Cabang:** `riset-s5`
- **Baris katalog:** 89 dari minimal 215 (89/89 S5)

| Tahap | Status | Pengerja | Tanggal | Catatan |
|---|---|---|---|---|
| R0 | Selesai | Codex | 2026-12-30 | Empat jawaban tersimpan |
| R1 | Selesai | Dot | 2026-12-30 | A1 12/12, A2 13/13, A3 12/12, B1 18/18, B2 7/7, B3 12/12, B4 15/15; PR menunggu pemeriksaan |
| R2 | Belum | | | |
| R3 | Belum | | | |
| R4a | Belum | | | |
| R4b | Belum | | | |
| R4c | Belum | | | |
| R5 | Belum | | | |
| R6 | Belum | | | |
| R7 | Menunggu persetujuan | | | |

## Jawaban pemilik
Sumber [OTOMASI.md](../OTOMASI.md#jawaban-r0-untuk-s5).

- Uji coba pertama sampai 30 orang.
- Gunakan layanan awan dengan data contoh. Tanya tim IT sebelum memakai data karyawan asli.
- Anggaran Rp0 per bulan.
- Materi internal belum boleh dikirim ke AI luar.

## Catatan untuk akun berikutnya
Setelah S5 digabung, lanjutkan S6 dari main terbaru. Jangan mulai R2 sebelum merge.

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
