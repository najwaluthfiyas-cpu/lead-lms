# Dua draf panduan kerja

R6 · 31 Desember 2026 WIB. Usulan berikut memperbarui dua dari lima panduan proyek. **[Hasil perbandingan dan pemasangan S9](UJI-S9.md#dua-pembanding-panduan).** Tidak ada skrip atau koleksi luar yang ikut. Teks ditulis sendiri berdasarkan aturan proyek dan [perbandingan S7](PILIHAN.md#f2--bantuan-untuk-pengerja). Tautan dalam draf mengunci sumber dan lisensi yang diperiksa. Tidak ada izin memindahkan isi sumber.

## 1. Periksa tampilan

Gabungkan pemeriksaan pemulihan, urutan respons dan nama kontrol ke [periksa-tampilan](../../.agents/skills/periksa-tampilan/SKILL.md). Tidak perlu skill tambahan untuk setiap layar. Uji pembanding pada pencarian contoh S12. Catat apakah pemeriksa menemukan hasil lama yang salah tampil atau fokus yang hilang setelah Kembali.

```md
---
name: periksa-tampilan
description: Uji alur peserta atau admin pada perubahan layar sebelum PR. Lewati bila hanya dokumentasi atau server.
---

1. Mulai dari kartu sesi. Catat tindakan utama, keadaan akhir dan satu cara untuk pulih bila gagal.
2. Jalankan `bun run lint` dan `bun run build`. Catat hasil dan ukuran awal dibandingkan versi sebelumnya.
3. Buka demo berlabel Contoh dari menu yang dipakai peserta pada 390, 768 dan 1.440 px. Gunakan alat lingkungan yang tersedia dan diizinkan. Jangan memasang alat atau mengirim layar ke luar.
4. Periksa warna, satu tombol utama, kontras 4,5 banding 1, pembesaran 200%, gerak terbatas, gambar gagal, teks terpotong, luapan dan konsol.
5. Dengan keyboard, cari kontrol berdasarkan peran dan nama. Periksa fokus, Enter, Esc, tombol Kembali dan posisi setelah dialog ditutup.
6. Uji memuat, kosong, gagal, pulih dan berhasil. Jika ada pencarian, ubah kata dua kali dan pastikan jawaban lama tidak menimpa hasil terbaru. Jangan nyatakan draf sudah tersimpan.
7. Perbaiki temuan sesuai ITERASI dan ulangi bagian terdampak. Catat langkah, harapan, hasil dan keterbatasan di PR tanpa identitas atau isi pribadi.

Lulus bila alur utama selesai, keadaan gagal punya tindakan pemulihan, dan semua standar yang berlaku terbukti. Tulis “belum diuji” bila bukti tidak ada.

Rujukan proyek · docs/DESAIN.md, docs/ITERASI.md dan docs/sesi/A-tampilan.md.
Sumber pola · [oil-ux](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/SKILL.md) · [MIT](https://github.com/oil-oil/oil-ui/blob/38950fa93346c9f60abde8e774b3a67da6fb3332/skills/oil-ux/LICENSE) untuk pemulihan.
[review-react](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/skills/review-react/SKILL.md) · [MIT](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/LICENSE) untuk hasil pencarian yang datang terlambat.
[playwright-frontend](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/frontend/SKILL.md) · [MIT](https://github.com/testdino-hq/playwright-skill/blob/0560e624476a14b9e5de2a25ebc71a22cdc8a3fc/LICENSE) untuk nama dan peran kontrol.
```

## 2. Lanjutkan proyek

Gabungkan pemeriksaan bukti dengan [lanjutkan-proyek](../../.agents/skills/lanjutkan-proyek/SKILL.md). Versi lama mengarahkan ke RENCANA, cabang T dan tugas lain secara paralel. Bandingkan dengan panduan baru memakai satu situasi nyata saat serah terima. Penerus harus menyebut cabang yang sama, PR yang sudah ada, satu langkah tersisa dan titik berhenti yang benar.

```md
---
name: lanjutkan-proyek
description: Temukan posisi sesi dan siapkan serah terima ketika melanjutkan pekerjaan. Lewati untuk pertanyaan biasa atau pengaturan jadwal.
---

1. Pastikan origin cocok dengan repo kerja yang ditunjuk. Cek akses tulis, main terbaru, cabang tugas, perubahan lokal dan PR. Hentikan bila akses ditolak atau konflik.
2. Baca AGENTS.md, docs/STATUS.md, PETA-SESI, ITERASI, OTOMASI dan kartu aktif di docs/sesi. Periksa status di cabang sesi yang belum digabung dan status riset bila relevan.
3. Hormati titik M dan izin tertulis. Jangan mulai sesi baru bila PR sebelumnya belum digabung. Jika sesi sedang dikerjakan, tetap pada tugas dan cabang itu bersama pengatur antrean. Jangan membuat antrean lain.
4. Sebutkan tujuan, hasil dan berkas dalam tiga baris. Ikuti nama cabang dari kartu. Kerjakan hanya ruang lingkup sesi. Jangan memasang apa pun tanpa persetujuan.
5. Untuk tiap syarat lulus, tulis langkah dari titik masuk pengguna, hasil yang diharapkan, hasil nyata dan lokasi bukti. Pisahkan yang belum diuji dan yang tidak berlaku beserta alasannya.
6. Catat temuan menurut dampak, lokasi dan cara mengulang. Ikuti batas tiga putaran di ITERASI. Patuhi batas kuota dan kondisi berhenti dalam OTOMASI.
7. Perbarui status, papan dan langkah tersisa sesuai SERAH-TERIMA. Simpan dan push per bagian yang valid. Periksa ulang commit jarak jauh. Hanya satu PR setelah lengkap. Serahkan ke pengatur antrean.

Lulus bila penerus dapat menemukan sesi, cabang, hasil terakhir, batas izin dan langkah berikutnya dari repo. Jangan menjawab titik M atau menggabungkan PR sendiri.

Rujukan proyek · docs/SERAH-TERIMA.md, docs/PETA-SESI.md dan docs/OTOMASI.md.
Sumber pola · [ln-52-delivery-reviewer](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/plugins/quality-assurance-suite/skills/ln-52-delivery-reviewer/SKILL.md) · [MIT](https://github.com/levnikolaevich/claude-code-skills/blob/5f3cf525f393579c6e4b06de8779b2cda2bfa7d0/LICENSE) untuk pembuktian lingkup dan hasil.
[review-react](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/skills/review-react/SKILL.md) · [MIT](https://github.com/suleimanodetoro/skills/blob/390a7cc2c55c77f27cd28f3c38953e24d3676883/LICENSE) untuk laporan temuan dengan bukti.
```

## Yang tetap dipertahankan

Tidak ada skill yang dihapus. [buat-halaman](../../.agents/skills/buat-halaman/SKILL.md) mengatur rancangan, [cari-sumber-belajar](../../.agents/skills/cari-sumber-belajar/SKILL.md) memeriksa hak dan materi, [riset-repo](../../.agents/skills/riset-repo/SKILL.md) menyaring kandidat. Ketiganya punya pemicu berbeda. Tidak perlu menggabungkan perancangan dengan pemeriksaan hasil.

Jika diizinkan, baca ulang teks lengkap dan sumber saat S9. Satu perubahan per commit. Bandingkan dengan panduan lama pada tugas yang sama, catat temuan yang benar dan langkah yang terlewat. Bila tidak ada perbaikan atau ada pemeriksaan yang hilang, pulihkan versi lama. Ikuti kartu dan izin pemilik meski draf ditolak.
