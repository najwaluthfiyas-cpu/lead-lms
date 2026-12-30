# Taksonomi LEAD LMS

Peta semua hal yang dibutuhkan sampai aplikasi ini aman dipakai karyawan. Setiap repo, alat, dan skill yang diriset wajib masuk ke tepat satu kelas. Kelas yang kosong berarti ada kebutuhan yang belum terjawab.

## 1. Kelas kebutuhan
Kolom "Sasaran" adalah jumlah repo yang dinilai ringan, total minimal **215**.

| Kode | Kelas | Pertanyaan yang harus terjawab | Sasaran | Perlu sejak |
|---|---|---|---:|---|
| **A** | **Produk dan belajar** | | | |
| A1 | LMS utuh sebagai rujukan | Bagaimana LMS yang sudah dipakai orang menyusun modul, kemajuan, dan peran? | 12 | K1 |
| A2 | Konten dan aktivitas belajar | Apa yang dipakai untuk 8 jenis aktivitas, video, kuis, dan standar seperti H5P atau xAPI? | 13 | K1 |
| A3 | Komunitas, pencarian, pencapaian, notifikasi | Apa yang cukup dibuat sendiri dan apa yang lebih baik memakai alat jadi? | 12 | K1 |
| **B** | **Pengalaman pengguna** | | | |
| B1 | Sistem desain dan komponen | Komponen apa yang cocok dengan Radix dan Tailwind 4 yang sudah ada? | 18 | K0 |
| B2 | Aksesibilitas dan bahasa | Bagaimana memeriksa keyboard, kontras, dan teks Indonesia? | 7 | K1 |
| B3 | Grafik, tabel, editor, media | Apa untuk laporan admin, penulis materi, pembaca PDF, dan video? | 12 | K1 |
| B4 | Teknik visual dan gerak | Efek kedalaman dan gerak mana yang membantu, ringan, dan aman? Lihat `TEKNIK-VISUAL.md` | 15 | K1 |
| **C** | **Teknik aplikasi** | | | |
| C1 | Front end | Alamat halaman, pengambilan data, formulir, dan data tiruan? | 10 | K0 |
| C2 | Server dan API | Validasi, pembatasan permintaan, tugas latar, unggah berkas? | 11 | K2 |
| C3 | Data | Migrasi, data awal, cadangan, dan pemulihan PostgreSQL? | 9 | K2 |
| **D** | **Kepercayaan** | | | |
| D1 | Identitas dan akses | Siapa boleh masuk dan siapa boleh melihat apa? | 9 | K2 |
| D2 | Keamanan aplikasi dan paket | Bagaimana menemukan rahasia bocor, paket rentan, dan celah umum? | 11 | K2 |
| D3 | Data pribadi dan audit | Bagaimana persetujuan, penghapusan, masa simpan, dan jejak perubahan? | 6 | K2 |
| **E** | **Mutu dan operasi** | | | |
| E1 | Uji | Uji unit, alur di browser, tampilan, dan beban? | 10 | K1 |
| E2 | Rilis dan hosting | Pratinjau, pemeriksaan otomatis, pemasangan, dan mundur ke versi lama? | 8 | K2 |
| E3 | Pemantauan dan pemulihan | Bagaimana tahu aplikasi bermasalah sebelum karyawan mengeluh? | 7 | K3 |
| **F** | **AI** | | | |
| F1 | Fitur AI di aplikasi | Menjawab dari materi, menampilkan sumber, membatasi biaya, menguji jawaban? | 10 | K3 |
| F2 | Skill dan cara kerja AI pembuat kode | Skill apa yang membuat hasil lebih baik dan lebih hemat kuota? | 35 | K0 |

### Subkelas F2
F2 diperbesar karena skill saat ini baru lima dan semuanya khusus proyek. Cari minimal 3 repo untuk tiap subkelas:

| Kode | Skill untuk |
|---|---|
| F2a | Merencanakan dan memecah tugas |
| F2b | Merancang antarmuka dan menulis teks layar |
| F2c | React, TypeScript, Tailwind |
| F2d | Menguji di browser dan mencari sebab galat |
| F2e | Meninjau kode dan keamanan |
| F2f | Database dan migrasi |
| F2g | Rilis dan pemeriksaan otomatis |
| F2h | Dokumentasi, ingatan proyek, serah terima |

## 2. Jenis aset
Satu repo punya satu jenis. Jenis menentukan cara memakainya.

| Jenis | Arti | Cara pakai |
|---|---|---|
| `rujukan` | Aplikasi jadi | Pelajari alur dan strukturnya. Kode tidak disalin |
| `pustaka` | Paket yang dipasang | Masuk `package.json` setelah izin |
| `komponen` | Potongan kode yang disalin | Salin seperlunya bila lisensi mengizinkan, cantumkan asalnya |
| `alat` | Berjalan di luar aplikasi | Dipakai saat membangun atau memeriksa |
| `layanan` | Dijalankan sendiri sebagai server | Perlu tempat dan orang yang merawat |
| `skill` | Petunjuk kerja untuk AI | Baca isinya dulu, lalu ringkas menjadi skill proyek |
| `standar` | Pedoman atau daftar periksa | Menjadi kriteria lulus |

## 3. Tingkat kesiapan
| Tingkat | Artinya | Syarat utama |
|---|---|---|
| K0 | Bisa dilihat | Tampilan jalan dengan data contoh |
| K1 | Bisa dicoba | Tiga alur di `PRODUK.md` selesai tanpa macet, bisa dengan keyboard dan ponsel |
| K2 | Uji coba tertutup | Login dibatasi, data tersimpan benar, cadangan pernah dipulihkan, tidak ada celah berat terbuka, ada pemberitahuan data pribadi |
| K3 | Dipakai karyawan | Ada pemantauan, cara mundur, orang yang bertanggung jawab, panduan pengguna, dan umpan balik uji coba sudah ditindaklanjuti |

Jangan mengerjakan syarat K3 sebelum K1 lulus, kecuali keputusannya mahal bila diubah belakangan, misalnya cara login.

## 4. Acuan
- Mutu produk: ISO/IEC 25010. Pakai sebagai daftar periksa kelengkapan. Teks resminya berbayar, jadi jangan mengutip isinya dari ingatan.
- Keamanan: [OWASP ASVS](https://github.com/OWASP/ASVS), versi stabil 5.0.0 (Mei 2025).
- Skill: [OWASP Agentic Skills Top 10](https://owasp.org/www-project-agentic-skills-top-10/). Baca dokumennya sebelum menilai F2.
- Aksesibilitas: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) tingkat AA.
- Data pribadi: [UU 27 Tahun 2022](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022).
