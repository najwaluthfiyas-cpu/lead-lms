# Status riset

Terpisah dari `docs/STATUS.md` supaya tidak bentrok dengan sesi pembuatan.

- **Tahap sekarang:** R1 berjalan: A1 12/12 dan A2 13/13, berikutnya A3
- **Cabang:** `riset-s5`
- **Baris katalog:** 25 dari minimal 215 (25/89 S5)

| Tahap | Status | Pengerja | Tanggal | Catatan |
|---|---|---|---|---|
| R0 | Selesai | Codex | 2026-12-30 | Empat jawaban tersimpan |
| R1 | Dikerjakan | Dot | 2026-12-30 | A1 12/12, A2 13/13; lanjut A3 |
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
Lanjutkan A3 di cabang yang sama.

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
