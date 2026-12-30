---
name: periksa-tampilan
description: Pakai sebelum membuka pull request yang mengubah antarmuka. Memeriksa build, ukuran layar, keyboard, dan keadaan halaman.
---

1. Jalankan `bun run lint` dan `bun run build`. Simpan hasilnya.
2. Buka halaman dalam mode contoh pada lebar 390, 768, dan 1.440 px. Pakai Playwright bila sudah diizinkan; bila tidak, minta pemilik membuka dan sebutkan apa yang harus dilihat.
3. Periksa: tidak ada geser ke samping, teks tidak terpotong, gambar gagal punya cadangan, konsol tanpa galat.
4. Jalankan alur utama hanya dengan keyboard. Fokus harus terlihat, dan dialog bisa ditutup dengan Esc.
5. Coba keadaan memuat, kosong, dan gagal.
6. Bandingkan dengan `docs/DESAIN.md`: warna dari token, satu tombol utama, merah hanya untuk penekanan.
7. Perbaiki yang gagal, lalu ulangi hanya pemeriksaan yang gagal.
8. Tulis di pull request: yang diperiksa, hasilnya, dan yang tidak bisa diperiksa.
