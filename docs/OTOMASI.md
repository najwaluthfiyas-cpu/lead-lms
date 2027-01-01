# Antrean otomatis (S5 sampai S38)

Akun Salwa mengerjakan S5 sampai akhir. Akun Fauzan berhenti setelah S4. Dua akun tidak boleh menjalankan antrean bersamaan. Daftar sesi, garis akhir, dan titik manusia ada di [PETA-SESI.md](PETA-SESI.md).

## Prompt untuk akun yang punya automasi (Dot atau tugas terjadwal)
```
Jadilah pengatur antrean untuk repo najwaluthfiyas-cpu/lead-lms, dari S5 sampai S38.

Sebelum mulai: ambil main terbaru, baca AGENTS.md, docs/STATUS.md, docs/PETA-SESI.md, docs/ITERASI.md, dan docs/OTOMASI.md. Pastikan akun GitHub saya bisa push. Cari sesi pertama yang belum digabung, lalu periksa cabang dan pull request yang sudah ada agar tidak mengulang. Bila akses ditolak, berhenti dan beri tahu saya caranya memperbaiki.

Untuk tiap sesi: satu tugas Codex baru, satu cabang, satu pull request, dan effort sesuai tabel bila tersedia. Kerjakan sampai semua "Lulus bila" di bagian sesi itu benar. Kamu boleh meningkatkan rencana sesuai docs/ITERASI.md. Setelah pull request jadi, periksa sebagai orang lain, perbaiki, dan ulangi sampai standarnya lulus, paling banyak 3 putaran. Lalu gabungkan hanya bila semua pagar merge di docs/OTOMASI.md benar. Setelah itu ambil main terbaru dan mulai sesi berikutnya.

Berhenti dan tanya saya di titik M1 sampai M6 pada docs/PETA-SESI.md. Tanyakan dalam satu pesan berisi hal yang diputuskan, tautan untuk dilihat, saranmu, dan jawaban singkat yang bisa saya kirim. Jangan menganggap diam sebagai setuju, dan jangan menjawab sendiri.

Berhenti juga bila: akses ditolak, ada konflik, pagar gagal dua kali karena sebab yang sama, perlu biaya, perlu rahasia, atau perlu menghapus data. Bila sisa kuota 5 jam 30% atau kurang, simpan, push, dan lanjutkan setelah reset. Jangan membeli kuota.

Laporkan tiap sesi selesai dalam paling banyak 5 baris dengan bahasa sehari-hari: apa yang sekarang bisa saya lihat, tautannya, apa yang belum beres, dan sesi berikutnya. Bila kamu tidak bisa menjadwalkan atau membuat tugas sendiri, katakan itu di awal.
```

## Prompt tanpa automasi
Buka percakapan Codex baru untuk tiap sesi, lalu tempel prompt yang sama.
```
Di repo najwaluthfiyas-cpu/lead-lms: ambil main terbaru, baca AGENTS.md, docs/STATUS.md, docs/PETA-SESI.md, docs/ITERASI.md, dan docs/OTOMASI.md. Kerjakan SATU sesi berikutnya yang belum digabung. Bila sesi itu bertanda M dan jawaban saya belum tercatat, jangan mengerjakannya; ajukan pertanyaan titik M itu dalam satu pesan. Selain itu, kerjakan dan ulangi sesuai docs/ITERASI.md sampai semua kriterianya lulus, commit dan push tiap bagian, buat pull request, periksa pagar merge, laporkan apa adanya dalam 5 baris, lalu berhenti tanpa menggabungkan.
```
Bila laporannya menyatakan semua pagar terpenuhi, buka pull request-nya dan klik **Merge pull request**.

## Pagar merge
Berlaku untuk semua jenis:
1. Pemeriksaan di GitHub Actions hijau, termasuk lint dan build. Sejak S20, `server-tests` juga hijau.
2. Semua "Lulus bila" di bagian sesi itu terbukti. Yang tidak bisa diuji ditulis "belum diuji". Bila yang belum diuji menyangkut login, hak akses, nilai, XP, atau data pribadi, jangan digabung.
3. Tidak ada rahasia, nama perusahaan, atau data orang asli.
4. Tidak ada konflik dan tidak ada pull request lain untuk sesi yang sama.
5. `docs/STATUS.md` diperbarui di pull request yang sama.
6. Tidak ada tes yang dihapus, dilewati, atau dilonggarkan supaya lulus.

| Jenis | Boleh berubah | Tidak boleh berubah |
|---|---|---|
| riset | `docs/` | Semua yang lain |
| pasang | Yang tertulis di jawaban M1, `.agents/skills/`, galeri, dokumen lisensi | `server.ts`, `src/db/`, `src/middleware/`, `drizzle/` |
| tampilan | `src/` selain server dan database, `docs/` | `server.ts`, `src/db/`, `src/middleware/`, `drizzle/`, paket baru |
| server | `server.ts`, `src/`, `drizzle/` berkas baru, tes, pekerjaan tes di `.github/`, `docs/` | Berkas migrasi lama, konfigurasi asli. Paket baru perlu izin pemilik |
| rilis | Dokumen, skrip, dan konfigurasi tanpa rahasia | Data sungguhan. Pemasangan ke internet perlu jawaban M4, M5, atau M6 |

## Jawaban R0 untuk S5
Ganti bila kenyataannya berbeda. Catat ke `docs/riset/STATUS.md`, jangan ditanyakan lagi.
| Pertanyaan | Jawaban |
|---|---|
| Peserta uji coba pertama | Sampai 30 orang |
| Tempat aplikasi | Layanan awan untuk uji coba dengan data contoh. Sebelum data karyawan asli, tanya tim IT |
| Biaya per bulan | Rp0 |
| Materi internal ke AI luar | Belum boleh |

## Jawaban titik manusia
AI mencatat jawaban pemilik di sini supaya akun lain tidak bertanya ulang. Jangan menulis rahasia, nama perusahaan, atau nama peserta.
| Titik | Tanggal | Jawaban |
|---|---|---|
| M1 | 31 Des 2026, 06.03 WIB | “ya semua” — [1–7](riset/USULAN-M1.md), hanya dua panduan dan lima uji galeri contoh. Rp0, tanpa paket baru, layanan luar, perubahan halaman asli, data asli, AI atau pengiriman materi. |
| M2 | 31 Des 2026, 10.08 WIB | “setuju, gabung dan lanjut” — arah Home datar S11 pada PR #12 disetujui. Gabungkan setelah pagar lulus dan lanjut S12, mengikuti arah Home. |
| M3 | 1 Jan 2027, 09.35 WIB | “visual setuju / teknis setuju / akun lama pertahnkan / database belum tahu / AI nonaktif / kebijakan setuju” · Ditegaskan 09.38 WIB untuk S20–S34, satu antrean, seluruh pagar tetap. [Batas persetujuan](KEPUTUSAN.md#ringkasan-m3). K1 diterima. K-01 per sesi, hanya database uji terisolasi dan akun rekaan. |
| M4 | | Belum dijawab |
| M5 | | Belum dijawab |
| M6 | | Belum dijawab |

31 Des 2026, 06.15 WIB · “perbaiki dan lanjut” untuk S9 sesudah dua kegagalan lint pada nama kategori kosong. Lingkup M1 tetap.
