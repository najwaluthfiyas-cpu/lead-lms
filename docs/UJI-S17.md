# S17 · AI Learning Companion

## Putaran 3 · en-US sesuai keputusan PO

Kode aplikasi `bafacac39bfa478d7e5950d19764aaed18fce6e0` · [CI kode](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53007263329) · [CI bukti terakhir di PR #18](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/18/checks).

- **Padanan kartu** — “Jawaban contoh” → **Example answer**, “AI belum diaktifkan” → **AI is not enabled**. Dari AI Learning Companion pilih **Preview disabled state**, kemudian **Show examples**. Di ruang belajar dan detail materi pilih **Ask the tutor**. Pertanyaan, jawaban, riwayat, bantuan dan status S17 memakai en-US. Judul rujukan, modul dan tahap mengikuti katalog asli agar cocok dengan halaman tujuan. Teks di luar S17 tidak berubah.
- **Regresi** — Perintah lint, data, 25 tes dan dua build seperti di bawah lulus. Build biasa diuji di folder sementara dengan `--outDir /tmp/regular`. Gzip awal biasa 210,12 kB dan demo 220,78 kB. Peringatan ukuran bundel tetap ada. Gerbang login tetap muncul untuk tautan langsung pada build biasa.
- **Chromium 156** — Semua delapan pilihan pada 390 px menampilkan label dan judul rujukan. Uji ulang alur empat mode, status mati, ketiga profil dan tutor pada 320/390/768/1280/1440 px lulus, termasuk draf, tahap, gulir, fokus dan 100 XP. Nol permintaan API atau layanan AI teramati. Uji Esc cepat, Kembali, sentuh, Tab, zoom CSS 200%, memuat, gagal 500, **Try again** dan daftar kosong lulus. Tidak ada perubahan pada izin P-05 atau batas pengujian sebelumnya.

[Desktop en-US](bukti-s17/en-US/mode1440.png) · [Tablet](bukti-s17/en-US/mode768.png) · [Ponsel](bukti-s17/en-US/mode390.png) · [Tutor](bukti-s17/en-US/tutor390.png) · [Nonaktif](bukti-s17/en-US/mati390.png)

## Arsip pengujian sebelum keputusan bahasa

**Premis.** Peserta bisa mencoba empat mode dan kembali belajar tanpa kehilangan draf. P-05 tetap terbuka. Semua interaksi memakai pilihan contoh lokal.

**Riset.** Pada [versi awal](https://github.com/najwaluthfiyas-cpu/lead-lms/tree/7a8d4902d9c817e96bda6ea641f8c2bf8da65c06/src/components), halaman dan tutor memanggil API percakapan, sedangkan StudyRoom tidak punya pemicu. [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) menjadi acuan untuk Tab, Esc dan pengembalian fokus. [AI Toolbox](https://github.com/najwaluthfiyas-cpu/ai-toolbox/tree/961f0a07fa202d45357a98336066b88064fd9e6b/01_SKILLS) hanya dibaca untuk engineering-debug, web-quality dan visual-product-design v1.0.0.

**Kritik.** Mengganti jawaban di halaman utama saja masih menyisakan jalur percakapan pada detail materi. Navigasi ke halaman terpisah juga bisa membuang draf.

**Prompt disempurnakan.** Gunakan dialog proyek di kedua pintu tutor, jaga posisi dan fokus, hubungkan jawaban ke katalog, pisahkan riwayat per peserta dan uji dua keadaan dari menu yang sama.

**Eksekusi.** [Delapan contoh](../src/demo/companion.ts) merujuk ke [katalog](../src/demo/sources.ts) nomor 22, 40 dan 49. Simulasi hanya memakai pilihan tetap. Tutor memakai tujuan modul atau deskripsi materi dan judul yang sedang dibuka. Riwayat menyimpan hingga sepuluh pilihan terakhir tanpa duplikat selama sesi halaman. Build biasa menampilkan keadaan nonaktif tanpa sakelar. Tidak ada penyedia baru, input bebas, penilaian atau perubahan server.

## Evaluasi dan cara mengulang

Kode aplikasi `20228af546c3e403e64e13c9df95713afb654e4b` · [CI lulus](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53006723759). Lihat [PR #18](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/18) untuk CI setelah penambahan bukti.

- Bun 1.5.0 sementara, Node 24.22.3. `bun install --frozen-lockfile --ignore-scripts` memasang 405 paket terkunci. Tiga postinstall tetap diblokir.
- `bun run lint`, `bun src/demo/check.ts`, `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` (25/25 termasuk akses tahap terkunci, pengulangan nilai dan XP serta [tes katalog](../src/demo/companion.test.mjs)) dan `git diff --check origin/main` lulus.
- `bun run build` dan `bun run build --mode demo --base=/lead-lms/` lulus. Gzip awal [S16](UJI-S16.md) → S17 biasa 214,47 → 210,03 kB dan demo 223,47 → 220,52 kB (index + demo, −1,32%). Peringatan bundel >500 kB tetap ada.
- Chromium 156.0.8078.79 melalui Playwright, gerak dikurangi, sentuh diaktifkan, font cadangan. Build biasa di 127.0.0.1 dengan hash #/ai-companion tetap meminta login Google. Demo melalui `bun run preview --host 127.0.0.1 --base=/lead-lms/` masuk langsung ke Home.
- Pada 320, 390, 768, 1280 dan 1440 px buka **AI Learning Companion** dari sidebar atau Menu profil. Pilih Learning Advisor, Learning Tutor, Ask Anything dan Practice Partner. Tekan Enter dua kali pada pilihan pertama setiap mode. Empat entri unik, jawaban berlabel **Jawaban contoh**. Pilih **Lihat keadaan nonaktif** lalu **Tampilkan contoh**. Riwayat tersembunyi saat mati. Buka rujukan Advisor ke detail nomor 22 dan tutor di dalamnya. Esc kembali ke detail. Tidak ada luapan horizontal pada layar yang diukur atau galat halaman.
- Dari Home ganti Peserta ke Baru, Semua modul selesai dan Sedang belajar. Jumlah riwayat 0, 0 dan 4. Pemeriksa data menunjukkan 0, 1.250 dan 100 XP. Pada profil Sedang belajar pilih **Lanjutkan belajar** lalu turunkan langkah pertama di tahap 4 M01. Buka **Tanya tutor**, Tab, Enter, Esc. Hash, judul tahap, urutan draf dan gulir sama sebelum dan sesudah. Fokus kembali ke pemicu. Posisi vertikal 64, 64, 44, 38 dan 38 px sesuai urutan lebar di atas. Kembali ke Home tetap 100 XP.
- Putaran 1 menemukan Esc sangat cepat kadang menutup panel induk. Putaran 2 setelah pengamanan panel lulus, termasuk tiga Esc langsung setelah buka pada lebar 720, Kembali browser, buka riwayat, tutor nonaktif dari ruang belajar dan tutup lewat sentuhan. Pada 1440 px enam Tab tetap dalam dialog. Zoom CSS 200% pada halaman pertanyaan menghasilkan lebar dokumen dan layar sama 1440 px. Kontras teks pendukung terhadap kanvas sekitar 5,4:1.
- Dengan `bun run demo`, intersepsi modul demo di browser uji saja menunda respons lokal, memberi status 500 lalu daftar kosong saat **Coba lagi**. Skeleton, galat, pemulihan dan ajakan memilih mode lain muncul. Jalur biasa memuat pilihan. Tidak ada gambar baru dalam fitur.
- Jaringan diamati melalui peristiwa request tanpa menyimpan URL, header, identitas atau isi. Koneksi luar diblokir, termasuk stylesheet font. Lima lebar menghasilkan nol permintaan API atau tujuan luar selain stylesheet. Sampel terpisah setelah Home pada 1440 px melalui dua mode dan ruang belajar mencatat satu script lokal dan tiga permintaan lokal jenis other, nol fetch/XHR, nol galat konsol. Pencarian `git grep '/api/ai/' -- src/components` kosong.

[Desktop](bukti-s17/mode1440.png) · [Tablet](bukti-s17/mode768.png) · [Ponsel](bukti-s17/mode390.png) · [Tutor](bukti-s17/tutor390.png) · [Nonaktif](bukti-s17/mati390.png)

Belum diuji pada perangkat fisik, pembaca layar, akun asli, otorisasi server atau metrik lapangan. Login diuji sampai gerbang saja. [Kendala portabilitas](PORTABILITAS.md) tetap terbuka. Tidak ada publikasi atau aktivasi AI.
