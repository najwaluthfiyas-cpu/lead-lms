---
name: periksa-tampilan
description: Uji alur peserta atau admin pada perubahan layar sebelum PR. Lewati bila hanya dokumentasi atau server.
---

1. Mulai dari kartu sesi. Catat tindakan utama, keadaan akhir dan satu cara untuk pulih bila gagal.
2. Jalankan `bun run lint` dan `bun run build`. Catat hasil dan ukuran awal dibandingkan versi sebelumnya.
3. Buka demo berlabel Contoh dari menu yang dipakai peserta pada 390, 768 dan 1.440 px. Gunakan alat lingkungan yang tersedia dan diizinkan. Jangan memasang alat atau mengirim layar ke luar.
4. Periksa warna dari token, merah hanya untuk penekanan, satu tombol utama, kontras 4,5 banding 1, pembesaran 200%, gerak terbatas, gambar gagal, teks terpotong, luapan dan konsol.
5. Dengan keyboard, cari kontrol berdasarkan peran dan nama. Periksa fokus, Enter, Esc, tombol Kembali dan posisi setelah dialog ditutup.
6. Uji memuat, kosong, gagal, pulih dan berhasil. Jika ada pencarian, ubah kata dua kali dan pastikan jawaban lama tidak menimpa hasil terbaru. Jangan nyatakan draf sudah tersimpan.
7. Perbaiki temuan sesuai ITERASI dan ulangi bagian terdampak. Catat langkah, harapan, hasil dan keterbatasan di PR tanpa identitas atau isi pribadi.

Lulus bila alur utama selesai, keadaan gagal punya tindakan pemulihan, dan semua standar yang berlaku terbukti. Tulis “belum diuji” bila bukti tidak ada.

Versi S9 · Teks sendiri untuk LEAD LMS. Lisensi MIT hanya untuk rujukan di bawah.

Rujukan proyek · docs/DESAIN.md, docs/ITERASI.md dan docs/sesi/A-tampilan.md.
Sumber pola · [oil-ux](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/SKILL.md) · [MIT](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/LICENSE) untuk pemulihan.
[review-react](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/skills/review-react/SKILL.md) · [MIT](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/LICENSE) untuk hasil pencarian yang datang terlambat.
[playwright-frontend](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/frontend/SKILL.md) · [MIT](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/LICENSE) untuk nama dan peran kontrol.
