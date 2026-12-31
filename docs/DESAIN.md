# Desain

Arah: modern, ramah, rapi. Seperti produk kerja yang nyaman dibuka tiap hari, bukan poster promosi.

## Token
| Nama | Nilai | Dipakai untuk |
|---|---|---|
| navy | `#041562` | Judul, sidebar aktif, tombol utama |
| blue | `#11468F` | Tautan, ikon, progres, hover tombol utama |
| red | `#DA1212` | Tenggat, galat, penanda belum dibaca. Maksimal satu titik fokus per layar |
| white | `#FFFFFF` | Kartu dan latar dominan |
| canvas (usulan) | `#F5F7FB` | Latar halaman |
| line (usulan) | `#E3E8F1` | Garis |
| text (usulan) | `#172033` | Teks utama |
| muted (usulan) | `#5B667A` | Teks pendukung |

Nilai bertanda usulan boleh disesuaikan di T2. Status selesai boleh memakai hijau `#15803D`, selalu bersama ikon atau teks.

- Huruf: Plus Jakarta Sans (judul) dan DM Sans (isi), sudah disebut di `src/index.css`.
- Ukuran: 28/22/18/16/14/12 px. Isi bacaan 16 px dengan tinggi baris 1,6 dan lebar maksimal 72 karakter.
- Jarak kelipatan 4 px. Radius: kartu 14 px, tombol 10 px.
- Bayangan tipis hanya untuk lapisan mengambang. Kartu biasa cukup garis.
- Sidebar 256 px, menjadi 72 px saat diciutkan. Isi maksimal 1.280 px.
- Lebar uji: 390, 768, dan 1.440 px. Di ponsel, sidebar menjadi menu bawah 5 item: Home, Explore, Knowledge, Community, My Learning. Sisanya lewat menu profil.
- Area sentuh minimal 44 px. Kontras teks minimal 4,5:1. Semua bisa dipakai dengan keyboard.
- Gerak 150 sampai 200 ms, mati bila pengguna memilih *reduced motion*.

## Setiap halaman wajib punya 4 keadaan
Memuat (skeleton), ada isi, kosong (dengan ajakan yang jelas), dan gagal (dengan tombol coba lagi).

## Pola per halaman
Nomor R merujuk ke 42 gambar yang diunggah pemilik langsung ke ChatGPT, diurutkan dari jam paling awal. Gambarnya tidak disimpan di repo karena milik orang lain. Bila gambar tidak ada di percakapan, uraian ini sudah cukup.

| Halaman | Ambil pola ini | Dari | Jangan ikuti |
|---|---|---|---|
| Kerangka menu | Sidebar putih berkelompok, pencarian di atas, profil di kanan | R2, R6, R10 | Menu 15 item lebih tanpa kelompok |
| Home | Satu kartu besar "Lanjutkan belajar", kartu ringkas, kolom kanan untuk streak dan aktivitas | R4, R10, R14 | Angka pendapatan, grafik tanpa makna |
| Explore | Tab kategori, kartu bergambar dengan durasi dan level | R7, R9 | Harga, rating rekaan, jumlah siswa rekaan |
| Detail modul | Judul, ringkasan progres, daftar materi dengan durasi | R31 | Judul terlalu besar sampai menutup isi |
| Ruang belajar | Isi di tengah, daftar tahap di samping, panel bantuan yang bisa dibuka | R16, R26 | Kontrol rapat video |
| Kuis | Satu soal per layar, progres di atas, Sebelumnya dan Berikutnya | R13 | Hitung mundur, kecuali kuis memang berbatas waktu |
| Daftar latihan | Kartu ringkas dengan progres | R11, R12 | Ilustrasi 3D besar |
| Knowledge Hub | Rak sampul, pencarian, panel detail di kanan | R41, R27, R28 | Tema gelap |
| Community | Tab, kotak tulis, kartu diskusi, balasan bertingkat maksimal dua | R19, R20, R21 | Daftar kontributor teratas |
| Notifikasi | Panel geser, tab Semua dan Belum dibaca, waktu relatif | R35 | |
| Streak | Titik per minggu dan kalimat penyemangat singkat | R40 | Hitungan harian |
| Pencapaian | Lencana berwarna bila didapat, abu-abu bila belum, dengan syaratnya | R22, R23 | Podium dan peringkat (R17, R32) |
| Admin | Kartu angka, satu grafik utama, tabel dengan filter | R1, R2, R6, R25 | Pendapatan dan penjualan |
| Pembuat modul | Daftar tahap di kiri, isi di tengah, pilihan blok di kanan | R15, R16 | |

Ditunda, jadi referensinya belum dipakai: R3 dan R39 (tema gelap), R5, R8, R24, R18 (pohon keahlian), R29, R30, R34 (kalender dan booking), R33 (flashcard), R36, R37 (fokus), R38 (portofolio), R42 (graf pengetahuan).

## Tulisan di layar
- Gunakan en-US untuk antarmuka dan data rekaan, termasuk label aksesibilitas. Pertahankan judul dan bahasa sumber asli.
- Tombol memakai kata kerja: "Continue learning", "Save", "Submit answer".
- Pesan galat menyebut apa yang terjadi dan apa yang bisa dilakukan.
- Hindari jargon, kalimat promosi, dan emoji sebagai ikon.
