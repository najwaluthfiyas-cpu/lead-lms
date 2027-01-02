# Kesiapan serah terima

Pelengkap [antrean](OTOMASI.md) dan [peta sesi](PETA-SESI.md), sesuai arahan PO 31 Desember 2026. Satu sumber kerja aktif, `najwaluthfiyas-cpu/lead-lms`. Tidak ada pengembangan paralel. Jangan mengakses tujuan privat, memindahkan repo, mengubah infrastruktur atau menerbitkan uji coba tanpa persetujuan terpisah. Biaya Rp0 per bulan. Gunakan data rekaan sampai ada izin perusahaan. Uji coba maksimal 30 peserta. Rahasia, kredensial, data karyawan dan materi internal tidak masuk repo publik atau bukti uji.

## Hambatan yang masih terbuka pada S14

- [Workflow demo](../.github/workflows/pages.yml) menetapkan basis `/lead-lms/` dan [README](../README.md) menunjuk alamat Pages akun saat ini. Uji basis tujuan sebelum pindah. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) menyajikan berkas statis. Express dan PostgreSQL perlu lingkungan sendiri. Pages untuk repo privat tidak termasuk GitHub Free. Paket pemilik belum diketahui.
- Klien dan pemeriksa server masih merujuk konfigurasi contoh `firebase-applet-config.json`. [Templat lingkungan](../.env.example) belum menjelaskan penyiapan proyek Firebase milik PO. Ikuti [konfigurasi publik per proyek](https://firebase.google.com/docs/projects/learn-more#config-files-objects), pisahkan kredensial server dari konfigurasi klien dan buktikan keduanya memakai proyek yang sama. Belum diuji di akun PO.

## Bukti pada tonggak yang sudah ada

| Sesi | Bukti untuk PO |
|---|---|
| S19 | Bandingkan antarmuka dengan versi Stitch yang disetujui dan tersedia. Catat versi, tangkapan layar, selisih dan keputusan PO. Jangan menebak bagian yang belum tersedia. |
| S20–S21 | Dari basis data uji kosong, ulangi skema, migrasi dan seed rekaan. Catat versi, perintah dan hasil. Uji autentikasi serta penolakan akses dengan konfigurasi PO dan templat tanpa kredensial. |
| S33 | Cocokkan 103 ID persyaratan dari daftar resmi ke layar, [API](PETA-API.md), tes, bukti dan kekurangan. Lampirkan arsitektur, dependensi dan hasil regresi. Jangan membuat ID pengganti. |
| S34 dan M4 | Siapkan kode sumber beserta histori Git, SHA acuan, lockfile, panduan instalasi, deployment, pemulihan dan pemecahan masalah. Inventarisasi akun, URL, DNS, izin, konfigurasi dan biaya. Buktikan tidak ada ketergantungan wajib pada akun, repo atau infrastruktur pengembang. |
| Sebelum serah terima final | Lakukan checkout bersih dari SHA acuan di lingkungan testing yang dikendalikan PO. Ulangi instalasi, migrasi, seed, login, alur utama dan tes dari panduan. Lampirkan hasil tanpa rahasia dan minta PO memverifikasi. |

Setelah S34 sebelum S35 hanya waktu kandidat untuk menilai kesiapan aplikasi, desain, basis data, autentikasi dan hosting. Kesiapan teknis, izin transfer, dan izin deployment pilot adalah keputusan terpisah. Jika bukti belum lengkap, catat kekurangan dan penanggung jawab di [STATUS](STATUS.md). Titik M1–M6 tetap berlaku.

## S22 · Akun uji

[Enam jalur migrasi dan uji akses](UJI-S22.md) dijalankan dengan PostgreSQL 16 terisolasi. `bun run start` tidak memasang adaptor pemberian akun ataupun penggantian kata sandi. GitHub Pages hanya menyajikan simulasi lokal. Test runner menyuntikkan penyedia rekaan lewat kode. Aktifkan layanan asli hanya sesudah keputusan terpisah.

S34 dan M4 masih memerlukan checkout bersih di lingkungan PO, inventaris pasangan UID dan email lama yang disetujui, prosedur pemulihan dan rekonsiliasi bila layanan identitas berhasil tetapi COMMIT lokal gagal. Buktikan perubahan kata sandi, pencabutan sesi, distribusi dan pemulihan yang disetujui. Jangan memasukkan kredensial ke repo. Tanpa itu, pengujian ini belum membuktikan kesiapan transfer atau aktivasi.

## S23 · Konfigurasi lokal

[Uji checkout bersih dan variabel](UJI-S23.md) memakai PostgreSQL 16 dan browser di loopback. Klien dan pemeriksa server tidak lagi mengimpor berkas contoh Firebase lama. Start menyampaikan konfigurasi web publik dari lingkungan yang sama. Tidak ada adaptor Sample pada start. Jangan mengaktifkan penyedia atau menggunakan database lama.

S34/M4 tetap memerlukan checkout bersih milik PO, penyesuaian domain dan proksi, bukti login dan pengikatan akun lama, pemulihan database serta akun, distribusi yang disetujui dan rekonsiliasi kegagalan. Periksa perlindungan penyedia, ukuran penghitung dan advisori alat pengembangan sebelum aktivasi. Bukti lokal tidak memberi izin transfer, deployment, pemakaian data asli atau serah terima akhir.

## S24 · Jawaban dan posisi

Checkpoint aplikasi [762a792](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/762a792ded195ca8f72b93a68c54ad65c80a1453) · [prosedur uji](UJI-S24.md) · [kontrak peserta](PETA-API.md#s24--jawaban-dan-posisi). Setelah migrasi 0011, sertakan `activity_responses` dan `learning_positions` dalam cadangan bersama pengguna, kunci modul/tahap, progres, worksheet, peristiwa, penyelesaian, XP dan pencatat migrasi. Jangan memindahkan jawaban pribadi ke repo atau log. Akun Google lama dan tabel riwayat dipertahankan. Jawaban yang telah dibuang versi lama tidak dapat dipulihkan oleh migrasi.

Di S34, pulihkan salinan terisolasi dan cocokkan jumlah serta urutan percobaan per pemilik, posisi, status draf/kiriman, penyelesaian dan XP. Coba baca dari sesi baru milik peserta kemudian uji penolakan dari akun lain. Pengujian rollback transaksi S24 tidak membuktikan pemulihan cadangan. Bila ada masalah, hentikan penulisan dan pertahankan data serta SQL 0011. Versi S23 menerima jawaban kosong sehingga tidak aman untuk melanjutkan penulisan. Uji perbaikan di salinan terpisah. Checkout bersih milik PO, penyedia nyata dan pemulihan operasional masih menunggu tahap dan izin masing-masing.

## S25 · Nilai dan XP

[Prosedur dan bukti](UJI-S25.md) · [API](PETA-API.md#s25--nilai-dan-xp). Skema tetap sampai 0011. Di salinan uji terisolasi jalankan migrasi lalu seed, cocokkan enam ambang level dan aturan Base XP dengan [produk](PRODUK.md#xp-level-streak). Simpan definisi [zona waktu](../src/shared/streak.ts) dan versi kode saat membandingkan minggu. Seed menetapkan ambang 1–6. Periksa perbedaan konfigurasi di salinan sebelum mempertimbangkan data lama.

Saat uji pemulihan S34, cocokkan jumlah dan urutan usaha, nilai terbaik per orang dan modul, modul lulus, baris penyelesaian, kunci unik dan jumlah transaksi per jenis. Pertahankan referensi peristiwa dan aturan XP. Jangan membuat ulang XP dari nilai. Baca minggu dari peristiwa bertanggal lengkap, termasuk penanda lulus dalam metadata. Jangan mengubah baris lama untuk membetulkan tampilan. Uji Minggu 23.59 ke Senin 00.01 WIB dan jeda dengan jam tetap. Jika berbeda, hentikan penulisan dan selidiki di salinan. S24 masih menghitung kegagalan untuk streak. Jangan menghapus transaksi atau memundurkan skema.

Pertahankan kunci aktivitas, pengaturan tahap, peran pembuat aturan dan referensi transaksi bonus saat menguji pemulihan. Konfigurasi bonus hanya pada fixture terisolasi. Tanpa pemindahan akun Google, penyedia asli atau aktivasi hadiah. Data Sample di browser hilang saat dimuat ulang. Uji lintas lingkungan PO, pemulihan dan M4 masih menunggu.

## S26 · Penyunting modul

Jalankan [prosedur S20](UJI-S20.md) dengan Bun terkunci, PostgreSQL 16 terisolasi dan akun rekaan. Migrasi 0012 melepaskan dua CHECK lama yang memaksa false dan menambah module_edits. Migrasi 0013 menyimpan versi yang sudah diterbitkan dalam module_editions. Kolom feedback lama tetap false dan data penyelesaian tidak ditulis ulang. Untuk db:push S26 tanpa pencatat, migrator hanya mengakui sidik katalog lengkap yang cocok. Mengulang 0007 pada skema S26 akan menolak baris yang sudah memakai feedback wajib.

Saat S34, sertakan versi, draf, ID pengguna dan penerbit, audit, ID dan kunci tahap, aturan bonus, progres, jawaban dan transaksi dalam satu cadangan konsisten yang dibatasi aksesnya. Versi berisi kunci jawaban dan catatan hak. Uji pemulihan di lingkungan PO menggunakan pengaturan lokal, tanpa akun pengembang tetap. Cocokkan [alur S26](UJI-S26.md) sebelum mempertimbangkan perubahan layanan. Nama host Sample tidak untuk penggunaan operasional. Persetujuan penyimpanan tetap M4. Tidak ada unggah, aktivasi layanan atau uji pemindahan akun asli.

## S27 · Percobaan di satu komputer

1. Siapkan Linux, Node 24, Bun 1.5.0, Docker lokal dan citra PostgreSQL 16 Alpine seperti [S20](UJI-S20.md). Pakai checkout bersih khusus percobaan tanpa `.env`, kredensial, konteks Docker jarak jauh atau layanan lama. Jalankan `bun install --frozen-lockfile --ignore-scripts` lalu `bun --no-env-file run dev:local`. Opsi itu mencegah Bun memuat berkas lingkungan secara otomatis.
2. Buka `http://127.0.0.1:3270` di komputer tersebut. Catat ID kontainer dan simpan sandi Sample acak dari terminal pertama secara privat. Academy telah melalui penggantian sandi untuk menerbitkan kedua modul. Employee mengganti sandi sendiri, lalu masuk kembali. Gunakan sandi rekaan baru. Jangan sertakan terminal, cookie atau berkas sementara dalam bukti.
3. Hentikan aplikasi dengan Ctrl+C. Bila perlu hentikan kontainer S27 saja dengan `docker stop <ID-S27>`. Jalankan perintah yang sama dari direktori dan pengguna Linux yang sama. Server membuka kembali data yang sama dan meminta masuk lagi. [Langkah peserta dan bukti](UJI-S27.md).

[Peluncur](../tests/local/start.mjs) membuat direktori pribadi `/tmp/lead-s27-<uid>-<hash direktori>` dengan penanda ID dan sandi acak. Ia memeriksa pemilik, izin, identitas kontainer, label, citra dan port loopback sebelum migrasi. Lingkungan anak dibuat khusus. Port database dialokasikan Docker dan terpisah dari regresi S20. Build lokal sementara tidak membaca berkas env Vite. Tidak ada perintah reset.

Penyimpanan ini hanya untuk mencoba. Jika penanda hilang saat direktori sementara dibersihkan, sesi berikutnya dapat membuat kontainer baru. Jangan menunjuk ke kontainer atau database lama secara manual. Pertahankan data jika penyiapan terputus atau sandi hilang. Checkout di direktori baru membuat percobaan terpisah. Jangan pindahkan penanda, skema `sample`, sandi atau klien uji ke lingkungan PO. Pemulihan operasional tetap perlu pembuktian S34.

## S28 · Materi dan diskusi

Gunakan lingkungan S27 yang sama dan [langkah S28](UJI-S28.md). db:seed menambah E-book tanpa menulis ulang jenis lama. Migrasi 0014 mempertahankan baris sebelumnya. Bila aplikasi dihentikan, simpan kontainer dan penanda lokal. Pada pemindahan terkontrol kelak, cocokkan edisi, draf dan sumber hak, pemilik, relasi, bookmark, peristiwa, diskusi termasuk status tersembunyi atau ditarik, laporan, tindakan dan audit dalam satu keadaan konsisten. Jangan menyalin sesi atau kredensial. Penyedia file menunggu M4, kebijakan retensi menunggu S32. Belum ada pemindahan ke lingkungan PO.
