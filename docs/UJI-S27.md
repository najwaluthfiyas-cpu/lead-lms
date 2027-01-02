# S27 · Belajar sampai XP tercatat

[Draf #28](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/28) · [Kartu S27](sesi/C-belajar-admin.md#s27) · [Alur 1](PRODUK.md) · [Kontrak](PETA-API.md#s27--alur-peserta) · [CI terkini](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/28/checks)

**Hasil peserta pertama** · Dua modul selesai, 168 XP, Explorer. PostgreSQL menyimpan empat transaksi. Peserta kedua memperoleh 118 XP dari modul pertama saja. Akun ketiga disediakan untuk mencoba dari awal.

## Cara mencoba

1. Ikuti [penyiapan lokal](PORTABILITAS.md#s27--percobaan-di-satu-komputer). Jalankan `bun --no-env-file run dev:local`. Buka `http://127.0.0.1:3270`. Empat akun Sample memakai domain `example.invalid`. Pilih employee1, employee2 atau employee3 dengan sandi lokal dari terminal pertama. Ganti sandi awal, keluar dan masuk kembali sesudah detik autentikasi berubah.
2. Sebagai Academy, **Module Management** menampilkan kedua modul. [Penyiapan](../tests/local/modules.mjs) memakai API Academy S26 untuk membuat draf, meninjau dan menerbitkan masing-masing versi. Sumber rekaan, hak dikonfirmasi, unduh mati. Tiap modul punya lima tahap. Pilih **Explore Learning** sebagai Employee dan cari S27-A. Buka **Sample handover essentials → Start**. Tandai bacaan selesai, kirim refleksi, simpan draf worksheet, keluar dan masuk lagi. Periksa posisi dan isinya sebelum **Submit Worksheet**.
3. Pada evaluasi pilih opsi nomor 1, 2, 2, 2, 2 untuk 60%. Ubah pilihan keempat menjadi 1 untuk 80%. Kembali ke Home sebelum mengirim feedback. Periksa 18 XP, lalu **Continue learning** dan kirim feedback dari dua tab. Buka My Learning dan Profile.
4. Hentikan aplikasi dan jalankan perintah yang sama dari direktori semula. Masuk ulang. Tekan Ctrl+K, cari S27-B dan tekan Enter. Selesaikan **Sample follow-up practice**. Coba kedua aktivitas opsional, lulus evaluasi dan biarkan feedback kosong. Ulangi permintaan dari tab yang masih memegang percobaan lama. Muat ulang dan bandingkan hasil berikut.

| Peristiwa di Chromium | Tambahan | Hasil yang diperiksa |
|---|---:|---|
| A, refleksi opsional lalu worksheet opsional | 7 + 11 | Dua kriteria berbeda dari Academy. Menyimpan draf tidak memberi bonus. |
| A, gagal 60% kemudian lulus 80% | 0 | Belum selesai. Home peserta kedua menunjukkan New Learner dengan 18 XP. |
| A, feedback wajib | 100 lalu 0 | Dua tab, satu Base XP. Selesai, Explorer, 118 XP. Nilai terbaik 80%. |
| A, keluar, masuk, muat ulang dan restart | 0 | Refleksi, worksheet, feedback dan riwayat yang sudah disimpan pulih. |
| B, aktivitas dan worksheet tanpa konfigurasi bonus | 0 | Bonus tetap mati. |
| B, lulus 100% tanpa mengirim feedback | 50 | Selesai. Tab kedua mendapat 409. Sesudah muat ulang tetap 168 XP. |

Pemeriksaan baca saja di `xp_transactions` mengelompokkan `xp_delta` per peserta dan modul menurut ID transaksi. Hasil peserta pertama A [7, 11, 100], B [50]. Peserta kedua A [7, 11, 100]. My Learning memisahkan 100 Base dan 18 Bonus untuk A. Home serta Profile menunjukkan Explorer pada 168 dan dua modul selesai. Profile menunjukkan keempat transaksi pribadi. Streak mingguan konsisten dan terpisah dari XP.

[Uji dua proses](../tests/learning-flow.mjs) mengulang alur pada database regresi, dengan 60% lalu 80% **di kedua modul** agar jumlah percobaan bisa dibandingkan. Dua penulis bersaing untuk refleksi, worksheet, evaluasi dan feedback. Satu percobaan lulus tercatat per pasangan, satu penolakan usang, total tetap 168. [Uji aturan XP](../tests/gamification.mjs), [bonus](../tests/bonus.mjs) dan [versi Academy](../tests/authoring.mjs) mencakup 50/100/150, WIB, syarat wajib, aturan tidak sah, perubahan draf, pengulangan, kegagalan transaksi dan tanpa bonus surut saat aturan worksheet diaktifkan kembali. Angka 7 dan 11 khusus dua contoh uji di A. Tidak ada perubahan ambang, bonus global atau pemberian XP dari login, klik, AI, Knowledge maupun Community.

## Gangguan, privasi dan tampilan

- Putus jaringan Chromium saat mengirim refleksi B menghasilkan pesan koneksi. Teks bertahan dan pengiriman berhasil ketika tersambung. Saat worksheet, rencana tindakan, pilihan evaluasi, rating dan komentar masih diedit, cookie uji dicabut. Penyimpanan menerima 401. Formulir hilang di gerbang masuk. Sesudah masuk kembali sebagai pemilik yang sama di tab itu, kelima isian pulih. Penanda teks uji tidak ada di localStorage, sessionStorage maupun history.state.
- [RoomDraft](../src/lib/roomDraft.ts) di memori tab memeriksa UID, ID modul dan pendaftaran. Masuk sebagai employee2 setelah sesi employee1 habis memperlihatkan kolom refleksi kosong. Baik draf maupun jawaban tersimpan employee1 tidak muncul. Keluar biasa membersihkan draf. Menutup atau memuat ulang tab dapat menghilangkan ketikan yang belum disimpan. Saat konflik, periksa versi tersimpan sebelum melanjutkan. Tidak ada penggabungan otomatis.
- Permintaan tanpa sesi mendapat 401. Asal lain dan akses sebelum penggantian sandi ditolak 403. Permintaan keluar dengan penanda sesi lama tidak mencabut sesi baru, lalu `auth/me` tetap 200. Sesi Sample memakai cookie HttpOnly SameSite Strict dan penanda per login di memori, berlaku 30 menit. Kedaluwarsa disimulasikan dengan pencabutan cookie, tanpa menunggu 30 menit.
- Pencarian lambat tidak menimpa istilah baru. Uji 503 pada pencarian, kategori dan detail diikuti **Try again** berhasil. Hasil kosong dan penghapusan filter mengembalikan dua publikasi. Ctrl+K memindahkan fokus ke kolom, panah mengubah opsi aktif, Enter membuka modul dan Esc mengembalikan fokus ke pemicu.
- Chromium 156 dengan pengurangan gerak, 320, 390, 768, 1280, 1440 piksel dan 640 × 425 CSS untuk simulasi 200%. Home, Explore, ringkasan modul, evaluasi, feedback, Completed dan Profile diperiksa di enam ukuran. Tidak ada luapan horizontal dokumen. Uji tambahan Completed memakai skala perangkat 2. Layar berubah tetap memakai komponen, warna dan bahasa en-US yang ada. [Pemeriksaan tampilan S9](../.agents/skills/periksa-tampilan/SKILL.md) mengikuti [batas S19](UJI-S19.md#batas-bukti-desain-dan-fungsi) untuk ST55 Home dan ST57 XP.

| Bukti | Tangkapan dari aplikasi lokal |
|---|---|
| Home dan katalog | [390](bukti-s27/home-390.png) · [1280](bukti-s27/home-1280.png) · [Explore 768](bukti-s27/explore-768.png) |
| Ruang belajar | [80% sebelum feedback](bukti-s27/await-feedback.png) · [Evaluasi 320](bukti-s27/evaluation-320.png) · [1440](bukti-s27/evaluation-1440.png) · [Feedback 390](bukti-s27/feedback-390.png) |
| Hasil | [Completed 1280](bukti-s27/completed-1280.png) · [Simulasi 200%](bukti-s27/completed-640.png) · [Profile 768](bukti-s27/profile-768.png) |

Tangkapan halaman panjang sebelum feedback mempertahankan posisi bilah tetap saat digulir. Bukti ukuran kecil untuk evaluasi, feedback dan simulasi zoom memakai area layar. Skrip pengamatan browser lokal mengoreksi asumsi awal tentang perpindahan tahap otomatis, pemilihan Profile dalam menu, tab yang dituju dan rute setelah masuk kembali. Verifikasi keluar usang memakai status sesi langsung.

Saat JPG sengaja diblokir, konsol mencatat kegagalan sumber. Home menampilkan ikon pengganti, Enter membuka Completed dan tombol kembali browser memulihkan Home. Rasio lima pasangan [warna proyek](../src/index.css) berdasarkan luminansi relatif adalah 16,29 untuk primary di atas putih, 8,40 untuk brand-blue di atas brand-blue-soft, 5,40 untuk muted-foreground di atas background, 4,79 untuk success di atas success-soft dan 15,17 untuk foreground di atas background. Ini sampel warna, bukan audit seluruh kombinasi layar.

## Audit dan keputusan teknis

- S20–S26 sudah menyediakan migrasi, autentikasi, otorisasi, transaksi, tahap stabil, versi publikasi, hak, bonus dan evaluasi. Halaman peserta sudah memanggil sebagian besar jalur. Kekurangan yang ditemukan adalah pencarian cepat terbatas ke menu, pilihan kategori cadangan statis, riwayat akses, perbedaan balasan evaluasi serta kehilangan isian ketika formulir dilepas. Uji setelah kedua modul selesai juga menemukan Home masih menawarkan pemilihan modul. Kini status dihitung dari seluruh publikasi dan Profile memperlihatkan transaksi.
- React menjelaskan kapan keadaan formulir hilang saat komponen dilepas. Simpan sementara di tingkat App dan gunakan identitas pemilik serta modul sebagai kunci. [React](https://react.dev/learn/preserving-and-resetting-state). Hindari penyimpanan lintas sesi untuk jawaban. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).
- Periksa status HTTP sekalipun permintaan selesai dan hentikan pencarian usang. [MDN Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch). Mode build memungkinkan penghapusan kode demo. Periksa juga graf modul, hasil jadi dan jalur HTTP yang dilayani. [Vite](https://vite.dev/guide/env-and-mode).
- [Smart Skill Router](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SMART-SKILL-ROUTER.md) dan [registri](https://github.com/najwaluthfiyas-cpu/ai-toolbox/blob/961f0a07fa202d45357a98336066b88064fd9e6b/SKILL-REGISTRY.json) dibaca pada pin `961f0a07fa202d45357a98336066b88064fd9e6b`. Utama engineering-debug, pendamping secure-release dan web-quality, ketiganya v1.0.0. Tanpa memasang atau menjalankan Toolbox.

## Perintah dan hasil

Linux, Node 24.22.3, Bun 1.5.0, Docker 29.9.2, PostgreSQL 16.16. [Revisi kode d9a811b](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/d9a811be66b9c988043edd60c875d38dd6be3fa2) lulus [demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53247185035) dan [server](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53247185046). Publish dilewati pada PR.

| Perintah lokal | Hasil |
|---|---|
| `bun install --frozen-lockfile --ignore-scripts` | Dependensi terkunci. Tidak ada perubahan lockfile. |
| `bun run dev:local` dan `bun --no-env-file run dev:local` | Satu kontainer khusus, 14 migrasi pertama, 0 pada dua restart aplikasi. Nilai SQL tiruan dari lingkungan induk tidak mengganti tujuan. |
| `bun run lint` dan `bun src/demo/check.ts` | Lulus, 80 materi, tiga profil pada 0, 100 dan 1.250 XP. |
| `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` | 39 lulus, 0 dilewati, isolasi Node per berkas. |
| `bun run build --mode demo --base=/lead-lms/ --outDir=/tmp/s27/demo` | Lulus. Berkas JS masuk 155,49 kB gzip. |
| `bun run preview --host 127.0.0.1 --base=/lead-lms/ --outDir=/tmp/s27/demo` | Chromium 390, 768 dan 1440. Home, Explore, My Learning dan Profile terbuka. Pencarian Reading Charts melanjutkan tahap 4. Nol permintaan HTTP API, sesi lokal atau Firebase. Permintaan CSS Google Fonts yang sudah ada diblokir saat pengamatan. |
| `node tests/production.mjs` dan `bun run build` | 234 modul dan 30 aset diperiksa. JS masuk 169,01 kB gzip, sebelumnya 168,16 kB pada main, naik 0,51%. Vite tetap memperingatkan ukuran 536,68 kB sebelum gzip. |
| `TZ=Asia/Jakarta bun test --isolate` | 48 lulus, 0 gagal, 5.286 pemeriksaan dalam 99,25 detik. Termasuk 12 jalur migrasi, 85 operasi, 615 pemeriksaan HTTP termasuk HEAD, batas peran, pemilik, dua proses, rollback, startup dan SIGTERM. |

**Diagnosis PostgreSQL.** Percobaan awal regresi mendapat `Connection terminated unexpectedly` saat membuka koneksi ke kontainer tes yang baru dinyalakan. Belum ada penantian kesiapan TCP. Dengan konfigurasi database khusus [S20](UJI-S20.md) di port 5432, jalankan `docker exec s27-ci-local pg_isready -h 127.0.0.1 -U s20_runner -d s20_test` lalu koneksi pg dari host dengan `SHOW server_version`. Setelah jawaban accepting connections dan 16.16, 47 tes saat itu lulus. Regresi akhir di atas mencakup tes tambahan untuk pemulihan. Peluncur Sample juga menunggu TCP, pada port lain. [Tes startup](../tests/start.mjs) tetap membatasi setiap konfigurasi tidak sah sampai 5.000 ms. Ketiga kasus tanpa instrumentasi dan pemeriksaan urutan keluar dengan kode 1. Build biasa selesai sebelum tes dan Chromium tidak berjalan bersamaan.

**Batas produksi.** [Pemeriksaan build](../tests/production.mjs) menemukan klien Firebase biasa, tanpa modul `src/demo` atau `tests/local`, dan tanpa penanda sesi uji di keluaran JS, HTML, JSON atau peta sumber. Server produksi memberi 404 untuk `/sample-session`, `/tests/local/client.mjs` dan `/src/demo/index.ts`, 401 untuk identitas anonim, `samplePassword:false` pada metode autentikasi. Klien Sample hanya dipilih oleh [build terpisah](../tests/local/build.mjs). [Kontrak Zod](../tests/learning-contract.mjs) memeriksa bentuk bersama dan menolak kunci soal tambahan. Demo memakai contoh latihan dalam memori. Worksheet serta feedback wajib diuji pada API dan browser fungsional.

**Belum diuji** · Perangkat fisik, pembaca layar, zoom asli per browser, kecocokan piksel Stitch, perpindahan lingkungan PO dan penyedia asli. Akun dan isi seluruhnya Sample. Google lama tetap pada jalur aplikasi biasa tanpa koneksi nyata. AI eksternal mati. Peringatan esbuild S23 tetap dicatat. [103 kebutuhan](PRODUK.md) tetap dalam lingkup, verifikasi keseluruhan menunggu S33. Implementasi izin akses dan unduh lanjutan tetap di S28. Tidak ada unggahan, perubahan layanan atau rilis.
