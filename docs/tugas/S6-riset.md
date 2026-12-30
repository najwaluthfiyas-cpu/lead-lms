# S6 — Lengkapi katalog menjadi 145 repo

- **Status:** siap setelah S5 digabung
- **Ukuran:** sedang, satu bagian untuk kelas C dan satu untuk D
- **Bergantung pada:** 89 baris hasil R1 dan akses web
- **Cabang:** `riset-s6`

## Hasil
Katalog berisi 145 repo unik beserta bukti dari GitHub. Penambahan 56 repo mencakup kebutuhan aplikasi, data dan perlindungan pengguna.

## Baca dulu
- `docs/ANTREAN.md` bagian S6 dan aturan sesi riset.
- `docs/riset/STATUS.md` hasil R0–R1 dan jawaban pemilik.
- `docs/riset/PANDUAN.md` bagian R2, cara mencari dan format katalog.
- `docs/riset/TAKSONOMI.md` bagian C dan D.
- `docs/riset/CARA-MEMILIH.md` untuk penyaringan.

## Ubah
| Berkas | Perubahan |
|---|---|
| `docs/riset/katalog.csv` | Pertahankan baris R1. Tambah 56 baris sesuai skema R1. |
| `docs/riset/STATUS.md` | Catat hitungan, sumber pencarian dan kendala per kelas. |
| `docs/STATUS.md` dan kartu ini | Catat hasil per langkah dan posisi berikutnya. |

## Langkah
1. Periksa jumlah dan keunikan repo R1 di main. Bila sesi terputus, lanjutkan dari jumlah terakhir di cabang aktif. Jangan mengulang R0.
2. Pakai pencarian GitHub yang dibuka saat riset. Mulai dari dua pencarian per kelas. Target C1 front end 10, C2 server dan API 11, C3 data 9. Sesudah 30 tambahan, hitung 119 repo. Commit dan push bersama status.
3. Target D1 identitas dan akses 9, D2 keamanan aplikasi dan paket 11, D3 data pribadi dan audit 6. Nilai dokumentasi dan metadata publik. Hindari duplikasi dengan kelas A–C. Catat alasan bila kuota dipindahkan sesuai panduan.
4. Hitung 145 repo tanpa judul kolom. Perbarui kedua status, commit dan push. Buka satu PR ke main, laporkan tiga temuan, keraguan dan posisi lanjut S7, lalu berhenti.

## Tiru contoh ini
Ikuti struktur baris hasil R1. Untuk kebutuhan C1, cocokkan fungsi yang ditawarkan dengan `applyLocation` di `src/App.tsx` agar kemampuan navigasi yang sudah ada ikut diperhitungkan.

## Jangan
- Jangan memasang atau menjalankan kandidat, menyentuh kode aplikasi atau mengubah standar R1.
- Jangan memasukkan fork, cermin, arsip, repo kosong atau daftar kurasi sebagai kandidat. Berhenti dan catat posisi jika akses dibatasi.

## Lulus bila
- [ ] Ada 56 tambahan dengan 145 repo unik total. Setiap repo masuk satu kelas dan didukung data GitHub sesi risetnya.
- [ ] Status dan katalog cocok. Tidak ada perubahan aplikasi. PR hanya mencakup S6.

## Catatan pengerja
Belum dimulai. Catat penyimpangan kuota dan alasannya.
