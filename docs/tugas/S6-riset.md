# S6 — Lengkapi katalog menjadi 215 repo

- **Status:** R2 selesai, R3 selesai
- **Ukuran:** R2 (C–D) lalu R3 (E–F)
- **Bergantung pada:** 89 baris hasil R1 dan akses web
- **Cabang:** `riset-s6`

## Hasil
Di akhir R2 katalog berisi 145 repo unik beserta bukti dari GitHub. Penambahan 56 repo mencakup kebutuhan aplikasi, data dan perlindungan pengguna. R3 menambahkan 70 repo untuk mutu, operasi dan AI hingga 215.

## Baca dulu
- `docs/ANTREAN.md` bagian S6 dan aturan sesi riset.
- `docs/riset/STATUS.md` hasil R0–R1 dan jawaban pemilik.
- `docs/riset/PANDUAN.md` bagian R2 dan R3, cara mencari dan format katalog.
- `docs/riset/TAKSONOMI.md` bagian C sampai F.
- `docs/riset/CARA-MEMILIH.md` untuk penyaringan.

## Ubah
| Berkas | Perubahan |
|---|---|
| `docs/riset/katalog.csv` | Pertahankan baris R1. Tambah 56 lalu 70 baris sesuai skema R1. |
| `docs/riset/STATUS.md` | Catat hitungan, sumber pencarian dan kendala per kelas. |
| `docs/STATUS.md` dan kartu ini | Catat hasil per langkah dan posisi berikutnya. |

## Langkah
1. Periksa jumlah dan keunikan repo R1 di main. Bila sesi terputus, lanjutkan dari jumlah terakhir di cabang aktif. Jangan mengulang R0.
2. Pakai pencarian GitHub yang dibuka saat riset. Mulai dari dua pencarian per kelas. Target C1 front end 10, C2 server dan API 11, C3 data 9. Sesudah 30 tambahan, hitung 119 repo. Commit dan push bersama status.
3. Target D1 identitas dan akses 9, D2 keamanan aplikasi dan paket 11, D3 data pribadi dan audit 6. Nilai dokumentasi dan metadata publik. Hindari duplikasi dengan kelas A–C. Catat alasan bila kuota dipindahkan sesuai panduan.
4. Hitung 145 repo tanpa judul kolom. Perbarui kedua status, commit dan push.
5. Lanjutkan E1/E2/E3 (10/8/7) lalu F1/F2 (10/35). Periksa delapan subkelas F2, minimal tiga per subkelas bila tersedia. Simpan per kelompok.
6. Periksa 215 baris dan 10 sampel acak melalui API repo. Buka satu PR ke main, laporkan tiga temuan, keraguan dan posisi lanjut S7, lalu berhenti.

## Tiru contoh ini
Ikuti struktur baris hasil R1. Untuk kebutuhan C1, cocokkan fungsi yang ditawarkan dengan `applyLocation` di `src/App.tsx` agar kemampuan navigasi yang sudah ada ikut diperhitungkan.

## Jangan
- Jangan memasang atau menjalankan kandidat, menyentuh kode aplikasi atau mengubah standar R1.
- Jangan memasukkan fork, cermin, arsip, repo kosong atau daftar kurasi sebagai kandidat. Berhenti dan catat posisi jika akses dibatasi.

## Lulus bila
- [x] Ada 56 tambahan dengan 145 repo unik pada akhir R2. Setiap repo masuk satu kelas dan didukung data GitHub sesi risetnya.
- [x] R3 menambahkan 70 repo unik hingga 215. Semua 14 kolom lengkap dan sumber dapat ditelusuri.
- [x] Status dan katalog cocok. Tidak ada perubahan aplikasi. PR hanya mencakup S6.

## Catatan pengerja
215/215. Kelas selesai sesuai kuota tanpa pemindahan — C1, C2, C3, D1, D2, D3, E1, E2, E3, F1, F2. Lihat [hasil dan batas per kelas](../riset/STATUS.md#s6-r2-dan-r3).
