# S5 — Katalog 89 repo untuk belajar dan tampilan

- **Status:** menunggu pemeriksaan
- **Ukuran:** besar, bagi menjadi R0 dan R1 per kelas
- **Bergantung pada:** akses web dan jawaban pemilik di R0
- **Cabang:** `riset-s5` sesuai aturan cabang per sesi di `docs/ANTREAN.md`

## Hasil
Pemilik bisa membaca jawaban R0 dan menyaring 89 repo unik kelas A dan B. Tampilan aplikasi tetap sama.

## Baca dulu
- `docs/riset/PROMPT.md` bagian Mulai.
- `docs/riset/PANDUAN.md` bagian R0, R1 dan aturan katalog.
- `docs/riset/STATUS.md` bagian Jawaban pemilik.
- `docs/riset/TAKSONOMI.md` bagian A dan B.
- `docs/riset/CARA-MEMILIH.md` sebelum R1.

## Ubah
| Berkas | Perubahan |
|---|---|
| `docs/riset/STATUS.md` | Jawaban R0, cabang, jumlah dan posisi lanjut. |
| `docs/riset/katalog.csv` | Lengkapi data kelas A dan B sesuai skema panduan. |
| `docs/STATUS.md` dan kartu ini | Hasil tiap bagian, hambatan dan giliran S6. |

## Langkah
1. Gunakan empat jawaban R0 dari [OTOMASI.md](../OTOMASI.md#jawaban-r0-untuk-s5). Catat jawaban lalu commit dan push.
2. Cek `package.json` dan `docs/KEPUTUSAN.md`. Pakai hasil pencarian GitHub yang dibuka saat riset. Mulai dua pencarian per kelas. Target A1/A2/A3 masing-masing 12/13/12, B1/B2/B3/B4 masing-masing 18/7/12/15. Saat B4 baca `docs/riset/TEKNIK-VISUAL.md`.
3. Periksa duplikasi dan kelayakan. Catat alasan pemindahan kuota jika kelas kehabisan kandidat. Simpan tiap kelompok bersama status dan tautan pencarian yang bisa dicocokkan dengan tiap baris. Bila akses dibatasi, catat hitungan dan berhenti.
4. Buat PR, lapor maksimal delapan baris meliputi jumlah, tiga temuan utama, keraguan dan tahap berikutnya. Berhenti sebelum R2.

## Tiru contoh ini
Gunakan tabel tahap dan bagian Jawaban pemilik di `docs/riset/STATUS.md`. Cocokkan kebutuhan B1 dengan `Button` di `src/components/ui/button.tsx`.

## Jangan
- Jangan memasang, menyalin atau menjalankan kode kandidat. Jangan mengubah aplikasi atau paket.
- Jangan hitung fork, cermin, daftar awesome, repo kosong atau arsip.

## Lulus bila
- [x] Empat jawaban tercatat. Katalog memuat 89 repo unik yang dapat ditelusuri ke pencarian GitHub sesi ini.
- [x] Hitungan tiap kelas dan status kedua berkas sesuai. S6 menunggu penggabungan PR.

## Catatan pengerja
R0 selesai dari jawaban pemilik. R1 selesai: A1 12/12, A2 13/13, A3 12/12, B1 18/18, B2 7/7, B3 12/12, B4 15/15 (89/89). Validasi 89 baris dan pemeriksaan ulang 10/10 sampel lulus; lint/build menunggu Actions. Sumber dan batas pemanfaatan di docs/riset/STATUS.md.
