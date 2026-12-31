# Knowledge Hub · Uji S14

Kode aplikasi `104a800` di `s14-knowledge`, pembanding `ae8797a`. Buka demo sebagai Karyawan, pilih **Knowledge Hub**. Semua aktivitas memakai materi contoh. Bukti dari Chromium Linux 156.0.8078.79 dengan Playwright yang sudah tersedia, jaringan luar diblokir.

[Kisi 390 px](s14/kisi-390.png) · [Daftar 768 px](s14/daftar-768.png) · [Kisi 1.440 px](s14/kisi-1440.png) · [Latihan video 390 px](s14/latihan-390.png)

## Cara mengulang

1. Jalankan `bun install --frozen-lockfile --ignore-scripts`, lalu `bun run demo` sesuai [panduan](PANDUAN-CODER.md). Pilih **Knowledge Hub** dari Home. Delapan rak masing-masing berisi sepuluh materi. Kisi menampilkan sampul. Daftar meringkas isi. Ketik **Grafik**, ganti tampilan dengan Spasi atau Enter. Tiga judul dan urutannya tetap.
2. Hapus filter. Di ponsel tekan **Tampilkan filter**. Pilih E-book (10), lalu Soft Skills (5). Simpan buku pertama, pilih Saved (1), buka detail, tekan Esc. Fokus kembali ke buku. Di My Learning, Saved Resources (1) menampilkan judul yang sama. Buka dari sana, hapus dari Saved dan tutup. My Learning dan Saved masing-masing kosong. Simpanan demo berlaku selama halaman tidak dimuat ulang.
3. Buka materi ke-16 lewat Enter. Periksa alamat `#/knowledge-hub/{id}`, lalu Esc, klik, Kembali dan Maju. Fokus dan posisi kembali pada daftar. Muat ulang di detail lalu tutup. Jika tidak ada tombol asal, fokus masuk ke pencarian. Uji juga ID 99999, tombol kembali, Tab dan Shift+Tab dalam panel. Menghapus simpanan terakhir langsung di daftar memulihkan fokus ke pencarian.
4. Buka rak Video. Pada sepuluh panel, periksa Network sebelum dan sesudah **Putar video latihan**. Sebelum klik tidak ada elemen video atau permintaan WebM baru. Sesudah klik waktu video bergerak dan kontrol tersedia. Menutup panel melepas pemutar. Klip pertama juga diuji dengan menggeser ke detik 13,6 hingga selesai. Setiap klip adalah latihan teks orisinal LEAD selama 14 detik tanpa suara. Pertanyaan dan jawaban tersedia di **Teks latihan**. [Teks dan aset](../src/demo/knowledge/practice.ts) dibuat untuk topik S10, gambar teks dirender lokal dan dikodekan sebagai WebM VP9 dengan FFmpeg.
5. Sumber TED dan Microsoft tetap [tautan saja](SUMBER-CONTOH.md#video). Tidak ada salinan rekaman penerbit. Cocokkan alamat 10 e-book dan 10 video dengan daftar S10 menurut ID. Semua cocok, HTTPS, `target="_blank"` dan `rel="noopener noreferrer"`. Tidak ada iframe. Tidak membuka atau menguji ketersediaan situs penerbit.

## Tiga putaran pemeriksaan

1. **Katalog dan keadaan.** Tunda hasil Grafik pada pembacaan JSON di browser, cari `zzzzzzxxxxx` sampai kosong, lepaskan hasil lama. Tampilan tetap kosong. Gagalkan sekali pembacaan hasil pencarian data. Kartu lama dan pesan kosong tidak ikut tampil. Enter pada Coba lagi memulihkan hasil. Memuat, kosong, gagal, berhasil, serta hapus filter di Saved lulus pada tiga lebar. Filter ponsel diringkas agar rak lebih cepat terlihat.
2. **Panel dan sumber.** Tidak ada PDF dalam 80 materi. Di browser saja, pada satu balasan detail ganti format menjadi `pdf`, judul menjadi “Contoh uji PDF”, penerbit “Penerbit rekaan”, URL `https://example.invalid/demo.pdf` dan thumbnail `data:image/png;base64,AA==`. Ikon, judul dan tautan tetap tersedia dengan atribut tab baru di atas. Tidak ada embed, objek atau video. URL HTTP ditolak. Tidak ada fixture yang masuk ke katalog. Pada zoom CSS 200% beberapa tombol dan label meluap di layar sempit. Perbaikan pembungkusan dan fokus diuji kembali sampai tidak ada luapan pada katalog dan panel di 320, 390, 768, 1.440 px.
3. **Build demo di /lead-lms/.** Uji lintas halaman langkah 2 pada 320, 390, 768, 1.280 dan 1.440 px, sentuh simulasi di bawah 800 px. Home tetap 100 XP. Lanjutkan belajar membuka ruang belajar dan Kembali memulihkan Home. Explore → cari Grafik → M01 → Kembali memulihkan kata dan fokus. Tidak ada galat aplikasi atau permintaan API asli pada alur ini. Pemutaran dan sumber langkah 4–5 serta PDF rekaan lulus di 390 px. Gerak terbatas, nol animasi aktif pada tangkapan rak di tiga ukuran utama. Sampel kontras teks dari gaya terhitung pada latar solid antara 5,79 dan 16,27 banding 1.

## Pemeriksaan teknis

Bun tidak tersedia di cloud ini. Node 24.22.3, npm dan dependensi dari versi dan checksum `bun.lock` memakai berkas pemasangan sementara di luar repo, tanpa skrip pemasangan atau perubahan paket. Uji penelusuran memakai `npm run demo`. Untuk build akhir, gunakan direktori keluaran terpisah lalu `npm run preview -- --host 127.0.0.1 --base=/lead-lms/` dengan direktori build demo.

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint` | Lulus |
| `node --import tsx src/demo/check.ts` | 80 materi, 10 klip, 12 modul, profil contoh 0 / 100 / 1.250 XP |
| `node --import tsx --test src/demo/room.test.mjs src/lib/exploreUrl.test.mjs` | 9/9, termasuk akses tahap, nilai ambang dan pengulangan tanpa XP ganda |
| `npm run build` dan `npm run build -- --mode demo --base=/lead-lms/` | Lulus, peringatan bundel di atas 500 kB tetap ada |
| `git diff --check origin/main` | Lulus |

Dari dua build dengan dependensi sama, jumlah byte gzip Node zlib pada JS awal (index dan demo jika ada) berubah dari 213.274 ke 214.452 pada build biasa (+0,55%) dan 219.512 ke 221.549 pada demo (+0,93%). Build biasa tidak memuat WebM. Demo memiliki 10 latihan dan video S13. Ukuran tiap latihan 51–58 kB, dimuat setelah klik.

Belum diuji di HP fisik, pembaca layar, browser lain, koneksi produksi, login nyata atau lingkungan milik PO. Tidak ada pengukuran pengguna nyata atau verifikasi desain Stitch. Lihat [kesiapan serah terima](PORTABILITAS.md).

## Acuan

Tugas utama adalah menemukan materi dan menyimpannya. Rak datar mengikuti [DESAIN](DESAIN.md), dengan daftar ringkas untuk menelusuri judul. Pemeriksaan memakai [periksa-tampilan](../.agents/skills/periksa-tampilan/SKILL.md), [kerangka S8](riset/KERANGKA.md), [pola dialog WAI](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) dan [video HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video). Rujukan internal baca-saja melalui SMART-SKILL-ROUTER dan SKILL-REGISTRY revisi `961f0a07fa202d45357a98336066b88064fd9e6b` dengan `visual-product-design`, `web-quality` dan `project-handoff` v1.0.0. Tidak ada pemasangan toolbox.
