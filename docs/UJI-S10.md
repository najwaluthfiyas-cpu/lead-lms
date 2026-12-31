# Uji S10 · 31 Desember 2026 WIB

## Cara mencoba

Jalankan `bun run demo`, pilih Karyawan dan buka Knowledge Hub. Pilih salah satu dari delapan jenis, misalnya FAQ. Cari “Riwayat tim”, buka kartunya lalu pilih **Open Resource**. Di Explore Learning buka **Contoh Membaca Grafik** atau **Contoh Menyusun Laporan** untuk melihat isi tahap. Buka Community, Notifications dan Profile untuk melihat data rekaan.

## Hasil

- Lingkungan Linux, Node 24.22.3, Bun 1.5.0 sementara. `bun install --frozen-lockfile --ignore-scripts` memakai 405 paket terkunci. Tidak ada perubahan paket. `bun run lint`, `bun run build`, `bun run build --mode demo --base=/lead-lms/` dan `git diff --check` lulus. Build biasa terakhir memakai direktori keluaran terpisah agar pratinjau demo tetap tersedia. Peringatan bundel di atas 500 kB masih ada.
- `bun src/demo/check.ts` memeriksa ID, URL, kecocokan dengan [daftar sumber](SUMBER-CONTOH.md), panjang ringkasan, detail materi dan jumlah. 80 materi dengan 80 tautan unik. Tiap jenis memiliki 5 Soft Skills dan 5 Supporting Technical Skills. Terdapat 41 halaman bahasa Indonesia. Simulasi menggandakan satu ID di memori ditolak pemeriksa.
- 12 modul dengan enam per kategori. Masing-masing kategori memiliki L1 sampai L4 dan tiga cara belajar. M01 dan M02 masing-masing berisi bacaan, cek pemahaman, memasangkan, mengurutkan, skenario dan evaluasi lima soal. Waktu tahap berjumlah 20 menit per modul. Kunci dan pembahasan tidak ikut dalam respons detail. M03 memakai Standard agar 100 XP penyelesaiannya sama dengan Home dan profil.
- Delapan diskusi, sepuluh notifikasi, satu profil contoh. Uji `demoFetch` mencocokkan profil dan XP, lalu menandai semua pesan dibaca dua kali. Jumlah belum dibaca di Home tetap nol.
- Chromium lokal melalui `bun run preview --host 127.0.0.1 --base=/lead-lms/`, font cadangan, gerak terbatas, ukuran 390, 768 dan 1.440 px. Home → Knowledge Hub, delapan filter jenis masing-masing 10 hasil, pencarian beruntun, kosong dan reset, pasang dan lepas bookmark, fokus dan Enter membuka detail, tombol kembali, ID 9999 dan pemulihan lulus. Setiap lebar memuat 70 sampul materi dan 12 sampul modul yang dapat didekode. Sepuluh FAQ memakai ikon. Simulasi kegagalan gambar mempertahankan ikon dan latar kartu.
- Explore, M01, M02, Community, detail diskusi, Notifications, tandai dibaca dan Profile tampil tanpa luapan horizontal, galat konsol atau permintaan API asli. Pada 1.440 px, Ctrl+K dan Esc mengembalikan fokus ke pencarian. Navigasi dengan Enter ke Explore dan klik M02 berhasil.
- Filter yang awalnya menyebut tujuh jenis kini menghitung dari daftar. Pada pembesaran isi 200% dengan CSS di lebar 1.440 px, luapan 154 px hilang sesudah kolom mengikuti ruang tersedia. Teks putih tombol sumber di atas biru memiliki kontras 9,14 banding 1. Tombol sumber ID 12 membuka halaman Google berbahasa Indonesia di tab baru. Uji tab luar memakai profil Chromium sementara yang mengabaikan galat sertifikat lingkungan. Tidak ada perubahan TLS aplikasi.

## Ukuran awal

Ukuran byte gzip memakai metode [uji S9](riset/UJI-S9.md). JS awal demo bertambah 5,66%. Isi contoh tidak masuk berkas JS biasa.

| Berkas | S9 | S10 |
|---|---:|---:|
| Index biasa | 214717 | 215105 |
| Index demo | 203803 | 203987 |
| Data demo | 2696 | 14205 |
| Total awal demo | 206499 | 218192 |

## Batas uji

Pemeriksaan sumber mencakup halaman asli, judul dan akses bacaan. Video belum ditonton penuh. Fitur berakun seperti penyalinan templat atau penyimpanan nilai di situs sumber belum diuji. Belum ada uji perangkat fisik, akun baru, pembaca layar, seluruh kombinasi kontras, atau pemulihan pencarian dengan jaringan lambat. Uji lokal memakai data rekaan. Bookmark dan tanda dibaca hilang saat dimuat ulang. Pengiriman latihan dan penilaian menunggu S13, perubahan profil dan interaksi diskusi menunggu sesi masing-masing. Hanya dua modul yang mempunyai isi tahap.
