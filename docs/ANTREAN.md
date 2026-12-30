# Antrean sesi

Satu sesi berarti satu percakapan Codex baru, satu cabang, dan satu pull request. Kerjakan berurutan. Rincian tugas ada di kartu `docs/tugas/`, `docs/RENCANA.md`, dan `docs/riset/PANDUAN.md`.

## Cara pemilik memakainya
1. Lihat sisa kuota di Settings, Usage. Mulai sesi baru hanya bila sisa jendela 5 jam lebih dari 30%. Angka ini saran awal, sesuaikan dengan pemakaian sesi sebelumnya.
2. Tempel satu prompt. Bila kuota menipis, tulis "simpan dan berhenti".
3. Merge pull request-nya, lalu buka percakapan baru untuk sesi berikutnya.

## Aturan yang berlaku untuk semua sesi
- Baca `AGENTS.md`, `docs/STATUS.md`, `docs/PANDUAN-CODER.md`, lalu bagian sesi itu saja.
- Commit dan push setiap bagian yang lulus lint. Ikuti `docs/SERAH-TERIMA.md` di akhir.
- Jangan mengerjakan sesi berikutnya, walaupun kuota masih ada.
- Bila pull request sesi sebelumnya belum digabung, berhenti dan beri tahu pemilik.

S5 sampai S8 dikerjakan akun Salwa. Pembagian, pagar merge, dan prompt otomatisnya ada di [OTOMASI.md](OTOMASI.md).

## Urutan
| Sesi | Hasil yang terlihat | Tugas | Perlu |
|---|---|---|---|
| S2 | Tombol, kartu, dan keadaan kosong seragam | Sisa T2 | |
| S3 | Menu rapi di laptop dan HP, tiap halaman punya alamat | T4 | Persetujuan tampilan setelahnya |
| S4 | Aplikasi contoh bisa dibuka dari tautan | Pratinjau | Pemilik menyalakan Pages |
| S5 | Katalog repo 89 baris | R0, R1 | Web, jawaban 4 pertanyaan |
| S6 | Katalog menjadi 215 baris | R2, R3 | Web |
| S7 | Pilihan repo dan skill | R4a, R4b | Web |
| S8 | Penilaian teknik visual, kerangka, usulan skill | R4c, R5, R6 | Web |
| S9 | Skill terpasang dan Galeri teknik | R7 | Daftar yang disetujui pemilik |
| S10 | Minimal 10 materi per jenis dengan thumbnail | T3 | Web |
| S11 dst. | Home, Explore, ruang belajar, dan seterusnya | T5 sampai T12 | Satu tugas per sesi |

Riset didahulukan sebelum halaman supaya skill dan teknik visual yang terpilih dipakai sejak T5.

## Prompt

### S2 sampai S4, S6 sampai S8, S10, dan seterusnya
Ganti `S2` dengan nomor sesinya.
```
Kerjakan sesi S2 di docs/ANTREAN.md, repo najwaluthfiyas-cpu/lead-lms. Ambil main terbaru dan ikuti aturan di dokumen itu. Sebutkan dulu dalam 3 baris apa yang akan saya lihat hasilnya, lalu langsung kerjakan sampai pull request jadi dan berhenti. Bertanya hanya bila akses ditolak atau keputusan saya benar-benar diperlukan.
```

### S5
```
Kerjakan sesi S5 di docs/ANTREAN.md, repo najwaluthfiyas-cpu/lead-lms. Ambil main terbaru, lalu ikuti docs/riset/PROMPT.md bagian "Mulai". Ajukan 4 pertanyaan R0 sekaligus dengan saran Anda. Setelah saya jawab, kerjakan R1, push, buat pull request, lalu berhenti.
```

### S9
```
Kerjakan sesi S9 di docs/ANTREAN.md, repo najwaluthfiyas-cpu/lead-lms. Saya menyetujui: [tulis nama skill, paket, dan teknik visualnya]. Ikuti bagian "Menanamkan" di docs/riset/PANDUAN.md hanya untuk daftar itu, uji satu per satu, buat pull request, lalu berhenti.
```

## Rincian yang belum ada di dokumen lain

### S3
Setelah T4 selesai, buat 3 tangkapan layar (390, 768, 1.440 px) bila alatnya tersedia, dan tampilkan di laporan. Jangan simpan gambarnya di repo.

### S4. Pratinjau
**Hasil:** `https://najwaluthfiyas-cpu.github.io/lead-lms/` membuka mode contoh.
1. Tambah alur GitHub Actions yang memasang dengan Bun, menjalankan lint, membangun dengan `vite build --mode demo --base=/lead-lms/`, lalu menerbitkan `dist` ke GitHub Pages. Penerbitan hanya dari `main`. Pull request cukup lint dan build.
2. Perbaiki alamat gambar `/src/assets/...` supaya tetap benar di subfolder. Gunakan `import` atau `import.meta.env.BASE_URL`. Jangan menghapus plugin `copy-unbundled-src-assets`.
3. Pakai izin sekecil mungkin di alur itu, dan aksi resmi dari GitHub bila tersedia.
4. Situs ini publik. Pastikan hanya berisi data rekaan, pita "Mode contoh" terlihat, dan ada `noindex`.
5. Tulis untuk pemilik: Settings, Pages, Source pilih **GitHub Actions**. Hanya akun pemilik repo yang bisa menekannya.
- **Lulus bila:** build dengan alamat dasar itu, disajikan lokal, menampilkan Home beserta semua gambar.
- **Bila push berkas alur ditolak** karena izin, simpan bagian lain dan jelaskan izin yang kurang. Jangan mencari jalan memutar.

### S5 sampai S8
Pakai cabang baru untuk tiap sesi, misalnya `riset-s6`, karena pull request sebelumnya sudah digabung. Ini menggantikan nama cabang tunggal `riset-repo`.
