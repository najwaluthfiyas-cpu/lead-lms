---
name: buat-halaman
description: Pakai saat membuat atau merapikan halaman antarmuka LEAD LMS. Jangan pakai untuk server atau database.
---

1. Baca baris halaman itu di `docs/DESAIN.md`, `docs/PRODUK.md`, dan kode halaman yang sudah ada.
2. Tulis satu kalimat: apa yang ingin dilakukan pengguna di halaman ini. Itu menjadi tombol utama.
3. Susun urutan isi dari yang paling penting. Buang bagian yang tidak membantu pengguna memutuskan sesuatu.
4. Pakai komponen di `src/components/ui/`. Buat yang baru hanya bila dipakai minimal dua kali atau terlalu panjang.
5. Kerjakan ukuran 390 px dulu, lalu 1.440 px.
6. Lengkapi keadaan memuat, kosong, dan gagal.
7. Data lewat `authFetch`. Tambah jawaban tiruannya di `src/demo/` dengan bentuk yang sama seperti `docs/PETA-API.md`.
8. Lanjutkan dengan skill `periksa-tampilan`.

Tanda hasil kurang baik: semua kartu sama besar, terlalu banyak lencana, gradasi ungu, angka rekaan, atau dua tombol utama bersebelahan.
