# Peta sesi sampai siap dipakai

Daftar lengkap pekerjaan dari sekarang sampai aplikasi dipakai karyawan. Posisi terkini tetap di [STATUS.md](STATUS.md). Bila dokumen ini berbeda dengan `RENCANA.md`, dokumen ini yang berlaku untuk urutan dan nomor sesi.

## Garis akhir
| Garis | Artinya | Tercapai setelah |
|---|---|---|
| **K1 Bisa dicoba** | Semua halaman bisa dilihat dan diklik, isinya contoh | S19 |
| **K2 Siap uji coba** | Dipasang di internet dengan login terbatas. Satu karyawan bisa masuk, menyelesaikan satu modul, nilainya tersimpan, dan admin bisa melihatnya | S35 |
| **K3 Dipakai karyawan** | Uji coba selesai, masukannya diperbaiki, ada penanggung jawab dan cara mundur | S38 |

**K2 baru sah bila tiga celah ini tertutup dan diuji:** orang luar tidak bisa masuk (S21), database bisa dibuat dari nol (S20), karyawan bisa ditambah dan dinonaktifkan (S22).

"Mendekati sempurna" diukur dari kriteria lulus tiap sesi dan masukan uji coba, bukan dari banyaknya fitur. Jangan menambah fitur di luar daftar ini sebelum K3.

## Semua sesi
Tanda: **M** = harus ada manusia sebelum sesi itu dimulai. **Jenis** menentukan pagar merge di [OTOMASI.md](OTOMASI.md).

| Sesi | Hasil yang terlihat | Jenis | M | Effort | Rincian |
|---|---|---|---|---|---|
| S5 | Katalog repo 89 baris | riset | | Medium | [kartu](tugas/S5-riset.md) |
| S6 | Katalog 215 baris | riset | | Medium | [kartu](tugas/S6-riset.md) |
| S7 | Pilihan repo dan skill | riset | | High | [A](sesi/A-tampilan.md#s7) |
| S8 | Teknik visual, kerangka, daftar usulan | riset | | High | [A](sesi/A-tampilan.md#s8) |
| S9 | Skill terpilih terpasang, Galeri teknik | pasang | **M1** | Medium | [A](sesi/A-tampilan.md#s9) |
| S10 | Minimal 10 materi per jenis, bergambar | tampilan | | Medium | [A](sesi/A-tampilan.md#s10) |
| S11 | Home | tampilan | | High | [A](sesi/A-tampilan.md#s11) |
| S12 | Explore dan detail modul | tampilan | **M2** | Medium | [A](sesi/A-tampilan.md#s12) |
| S13 | Ruang belajar, satu modul sampai selesai | tampilan | | High | [A](sesi/A-tampilan.md#s13) |
| S14 | Knowledge Hub | tampilan | | Medium | [A](sesi/A-tampilan.md#s14) |
| S15 | My Learning, pencapaian, Profile | tampilan | | Medium | [A](sesi/A-tampilan.md#s15) |
| S16 | Community dan notifikasi | tampilan | | Medium | [A](sesi/A-tampilan.md#s16) |
| S17 | AI Companion, jawaban contoh | tampilan | | Medium | [A](sesi/A-tampilan.md#s17) |
| S18 | Semua halaman admin | tampilan | | High | [A](sesi/A-tampilan.md#s18) |
| S19 | Pemeriksaan tampilan, **K1** | tampilan | | High | [A](sesi/A-tampilan.md#s19) |
| S20 | Database dari nol dan tes otomatis | server | **M3** | High | [B](sesi/B-akun-data.md#s20) |
| S21 | Hanya karyawan terdaftar yang bisa masuk | server | | High | [B](sesi/B-akun-data.md#s21) |
| S22 | Admin menambah dan menonaktifkan karyawan | server | | High | [B](sesi/B-akun-data.md#s22) |
| S23 | Server aman dan berjalan dalam mode produksi | server | | High | [B](sesi/B-akun-data.md#s23) |
| S24 | Jawaban aktivitas tersimpan, belajar bisa dilanjutkan | server | | High | [C](sesi/C-belajar-admin.md#s24) |
| S25 | Nilai, XP, level, dan streak benar | server | | High | [C](sesi/C-belajar-admin.md#s25) |
| S26 | Admin menyusun modul berisi video, PDF, dan soal | server | | High | [C](sesi/C-belajar-admin.md#s26) |
| S27 | Alur belajar memakai data sungguhan | server | | High | [C](sesi/C-belajar-admin.md#s27) |
| S28 | Knowledge Hub dan Community sungguhan | server | | Medium | [C](sesi/C-belajar-admin.md#s28) |
| S29 | Admin melihat nilai, kemajuan, dan unduh laporan | server | | High | [C](sesi/C-belajar-admin.md#s29) |
| S30 | Notifikasi dan pencapaian otomatis | server | | Medium | [C](sesi/C-belajar-admin.md#s30) |
| S31 | Saklar AI, bawaannya mati | server | | Medium | [C](sesi/C-belajar-admin.md#s31) |
| S32 | Pemberitahuan data pribadi, ekspor, penghapusan | server | | High | [D](sesi/D-rilis.md#s32) |
| S33 | Uji menyeluruh, ringan, bisa dengan keyboard | server | | High | [D](sesi/D-rilis.md#s33) |
| S34 | Paket pemasangan, cadangan, perbandingan hosting | server | | High | [D](sesi/D-rilis.md#s34) |
| S35 | Aplikasi uji terpasang, **K2** | rilis | **M4** | High | [D](sesi/D-rilis.md#s35) |
| S36 | Uji coba berjalan dan masukan terkumpul | rilis | **M5** | Medium | [D](sesi/D-rilis.md#s36) |
| S37 | Masukan uji coba diperbaiki | server | | High | [D](sesi/D-rilis.md#s37) |
| S38 | Rilis, **K3** | rilis | **M6** | High | [D](sesi/D-rilis.md#s38) |

Bila satu sesi terlalu besar untuk satu percakapan, pecah menjadi S13a dan S13b. Jangan menggeser nomor sesudahnya.

## Titik manusia
Automasi **berhenti** di titik ini dan bertanya dalam satu pesan. AI tidak boleh menjawab sendiri, dan diam bukan persetujuan.

| Titik | Yang diputuskan | Siapa | Yang disiapkan AI |
|---|---|---|---|
| M1, sebelum S9 | Skill, paket, dan teknik visual mana yang dipasang | Pemilik | Daftar maksimal 12 barang: nama, guna, lisensi, risiko, saran ya atau tidak |
| M2, setelah S11 | Arah tampilan Home cocok atau tidak. Halaman lain mengikutinya | Pemilik | Tautan pratinjau dan 3 hal yang perlu dilihat |
| M3, setelah S19 | Persetujuan visual dan teknis, status database, P-05 dan batas kebijakan | Pemilik | [Ringkasan M3](KEPUTUSAN.md#ringkasan-m3) dengan keputusan bisnis P-01–04 yang sudah berlaku |
| M4, sebelum S35 | Tempat hosting, biaya, dan akun Firebase. Rahasia dimasukkan sendiri oleh orang itu | Pemilik dan tim IT | Perbandingan hosting dari S34 dan langkah klik |
| M5, sebelum S36 | Izin memakai data karyawan asli, daftar peserta maksimal 30 orang, dan modul asli yang dipakai | Pemilik dan perusahaan | Draf pemberitahuan peserta, contoh CSV kosong |
| M6, sebelum S38 | Aplikasi boleh dirilis, dan siapa penanggung jawab harian | Pemilik dan perusahaan | Hasil uji coba, daftar risiko tersisa |

Data karyawan asli, kunci rahasia, dan nama perusahaan tidak pernah masuk repo ini, juga setelah M5. Repo ini publik.

## Aturan mengerjakan
1. Baca bagian sesi aktif saja di `docs/sesi/`. Bagian itu berlaku sebagai kartu tugas, jadi kartu terpisah tidak wajib. Aturan "3 kartu berikutnya" sudah terpenuhi olehnya.
2. Satu sesi, satu cabang `sNN-nama`, satu pull request. Mulai hanya bila sesi sebelumnya sudah digabung.
3. Perubahan server, database, dan `drizzle/` hanya boleh di sesi berjenis **server** atau **rilis**.
4. Bila fakta di bagian sesi tidak cocok dengan kode, kode yang benar. Catat perbedaannya di `STATUS.md`, lalu sesuaikan dan lanjutkan.
5. Pembagian token: baca maksimal 8 berkas sebelum mulai menulis kode, jalankan tes yang terkait dulu, lalu seluruh pemeriksaan sekali di akhir.

## Memperbarui rencana tanpa kembali ke Claude
Hasil S5 sampai S8 dan uji coba bisa mengubah sesi berikutnya. ChatGPT sendiri yang memperbarui, dengan alur dan standar di [ITERASI.md](ITERASI.md):
- **Kapan:** perbaikan kecil di awal tiap sesi. Peninjauan seluruh sisa rencana di akhir S8, S19, dan S36.
- **Boleh langsung:** mengganti cara, menambah berkas rujukan, memecah sesi, dan memperjelas langkah.
- **Harus bertanya:** menghapus kriteria lulus, menambah fitur, mengganti teknologi, menambah biaya, atau memindahkan titik manusia.
- **Cara mencatat:** ubah bagian sesinya, lalu tambah satu baris di bawah.

| Tanggal | Sesi | Yang berubah | Sebab |
|---|---|---|---|
| 30 Des 2026 | S5 sampai S38 | Rencana lengkap dibuat | Permintaan pemilik |
| 30 Des 2026 | Semua | ChatGPT boleh meningkatkan rencana dan mengulang sampai standar lulus | Permintaan pemilik |
| 30 Des 2026 | S5 | Gunakan jawaban R0 yang tersedia dan kaitkan baris dengan pencarian | Hindari pertanyaan berulang dan mudahkan pemeriksaan sumber |
| 30 Des 2026 | S6 | Pertahankan 145 sebagai pemeriksaan R2, lanjutkan R3 hingga 215 dalam PR yang sama | Kartu lama berhenti sebelum E dan F yang diperlukan untuk S7 menurut peta dan panduan riset |
| 31 Des 2026 | S8, S11 sampai S19 | Bedakan telaah sumber dari pengukuran. Kaitkan [calon galeri](riset/HASIL-VISUAL.md#lima-calon-galeri) dengan versi datar, pemulihan fokus dan kesamaan angka | Efek belum teruji dan pilihan M1 harus bisa dilewati |
| 31 Des 2026 | S20 sampai S34 | Tambahkan contoh pemeriksaan data rekaan, akses, laporan, AI mati dan pemulihan dari [18 kelas](riset/KERANGKA.md) | Lengkapi bukti tanpa bergantung pada paket baru. S35–S38 tetap mengikuti M4–M6 |
| 31 Des 2026 | S9 | Ukur dua mode dan tiap contoh dengan pembanding | Pisahkan beban awal dari galeri yang dibuka kemudian |
| 31 Des 2026 | S10 | Pisahkan hitungan sumber terverifikasi dari kartu awal dan mulai dengan FAQ | Tujuh kartu awal belum memiliki tautan dan FAQ belum ada |
| 31 Des 2026 | S11 | Tampilan datar, satu sumber progres dan enam pemeriksaan tombol sampai tujuan | M1 hanya untuk galeri. Angka Home dan Profile sebelumnya terpisah dari katalog |
| 31 Des 2026 | S12 | Uji URL, urutan respons dan detail semua modul | Hanya M01 dan M02 punya detail saat mulai. Respons lambat bisa mengubah hasil. |
| 31 Des 2026 | S13 | Uji permintaan langsung dan bandingkan progres antarhalaman. Pisahkan pemutar contoh | S12 menaksir tahap dari persentase. Cara ini keliru jika tahap dilompati. Penilaian biasa wajib di server. |
| 31 Des 2026 | S14 | Pisahkan hasil kosong dan gagal, uji pemulihan di Saved | Hasil lama masih terlihat saat gagal. Menghapus filter sebelumnya juga menutup Saved. |
| 31 Des 2026 | S15 | Uji tahap per minggu, satu dashboard dan isolasi Saved serta minat | Streak contoh tetap tiga minggu dan bookmark bercampur antarprofil. |
| 31 Des 2026 | S16 | Uji tanda dibaca lintas profil dan pengulangan aksi | Semua profil memakai objek pesan yang sama. |
| 1 Jan 2027 | S17 | Uji dua pintu tutor, pemulihan posisi dan isolasi riwayat | Pemutar demo memakai StudyRoom terpisah. |
| 1 Jan 2027 | S18 | Pisahkan uji peran, periode laporan dan terbit ulang | Profil awal merangkap admin dan laporan belum ada. |
| 1 Jan 2027 | S19 | Uji en-US, pemulihan dan XP. Pisahkan keputusan teknis M3 dari P-01–04 | Arahan PO setelah Checkpoint B |
| 1 Jan 2027 | Tinjauan akhir S19 | Perjelas bukti S20–34, pemisahan akses, umpan balik, privasi dan portabilitas. S35–38 tetap | Menyelaraskan kartu dengan hasil demo dan keputusan PO tanpa memulai tahap server |
| 1 Jan 2027 | S20 | Periksa hasil db:push sebelum migrasi dan penolakan skema menyimpang | IF NOT EXISTS saja tidak menjamin struktur tabel lama cocok |
| 1 Jan 2027 | S21 | Uji pengikatan dan bootstrap serentak, sesi sebelum ganti kata sandi dan peningkatan skema S20 | Kode lama bisa menulis ulang identitas dan memberi peran otomatis. Token valid saja belum membuktikan penggantian. |
| 1 Jan 2027 | S22 | Validasi ulang baris pilihan dan urutkan kunci bersama S21 | Pratinjau bisa kedaluwarsa dan pergantian peran bisa melewati perlindungan admin terakhir |
| 1 Jan 2027 | S23 | Cocokkan daftar dengan Express, uji dua proses dan penghentian saat sibuk | Rute terpisah di middleware, penghitung lokal dan pemeriksaan saat sepi saja bisa memberi hasil keliru |
| 1 Jan 2027 | S24 | Uji byte UTF-8, pengulangan lintas proses serta posisi di sesi baru | Batas karakter dan satu tab tidak membuktikan batas ukuran atau keutuhan progres |
| 1 Jan 2027 | S25 | Uji pergantian tahun WIB dan enam tonggak XP | Sample memakai UTC dan hanya menampilkan tiga contoh lencana |
| 1 Jan 2027 | S25 | Uji Bonus XP terpisah, tahan ambang notifikasi streak, perjelas pembuktian S26–27 dan S29–30 | Keputusan PO untuk pengembangan. Konfigurasi feedback wajib dan publikasi Academy masih perlu dibuktikan |
| 2 Jan 2027 | S26 | Uji benturan revisi, peran penerbit dan migrasi feedback | Penyunting lama menimpa tahap. Aturan bonus membaca peran saat ini dan dua CHECK memaksa false |
| 2 Jan 2027 | S27 | Uji pergantian akun, respons pencarian terlambat dan daftar modul build | Gerbang masuk melepas formulir dan pencarian cepat hanya melihat menu. Memeriksa nama berkas keluaran saja tidak cukup |
| 2 Jan 2027 | S28 | Pisahkan hak per revisi, urutkan hasil seri dengan ID, kunci target moderasi | Penyunting menimpa versi aktif, filter di memori dan pemeriksaan sebelum transaksi membuka risiko balapan |
| 2 Jan 2027 | S29 | Periode WIB, edisi saat usaha dan pencabutan tim | Hindari pencampuran soal antarversi dan kebocoran setelah perubahan tim |
