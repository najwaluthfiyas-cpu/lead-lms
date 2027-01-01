# S26 · Penyunting modul Academy

## Premis dan kritik sebelum perubahan

- S18 memakai editor Sample terpisah. PATCH server mengganti semua tahap dan langsung mengubah versi peserta. Tombol tinjauan di browser belum melindungi API. S24 dan S25 bergantung pada kunci tahap tetap. Dua CHECK lama dan beberapa respons mengunci feedback ke false.
- [Zod 4](https://zod.dev/api) mendukung objek ketat dan pilihan berdasarkan tipe. Bentuk JSON saja belum membuktikan bahwa kriteria bonus sesuai tahap, pilihan berbeda, isi lengkap atau hak materi jelas. Bedakan draf yang aman dari syarat terbit.
- [React DOM](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) menjelaskan bahaya HTML mentah. Batasi format ke struktur blok dan gaya teks yang dikenal. Tolak markup pada masukan baru dan tampilkan teks lama sebagai anak React. Menghapus tag dengan pola teks tidak cukup aman untuk menerima HTML.
- [URL](https://developer.mozilla.org/en-US/docs/Web/API/URL) memisahkan asal, jalur dan kredensial. Awalan https atau kecocokan sebagian nama situs belum cukup. Batasi asal dan jalur, tanpa memuat sumber eksternal otomatis. Izin teknis situs tidak membuktikan hak pemakaian.
- [If-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match) membahas pembaruan yang saling menimpa. Bandingkan revisi dari badan permintaan di bawah [kunci PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html#LOCKING-ROWS). Kunci saja tetap memungkinkan tab lama menimpa tulisan baru. [Identitas daftar React](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key) juga relevan bagi soal dan tahap. Nomor urut berubah saat dipindah, sehingga tidak cocok sebagai identitas jawaban atau bonus.

## Cara mencoba

[Draf #27](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/27) · [Kontrak dan batas teknis](PETA-API.md#s26--penyunting-modul) · [Keputusan hak](KEPUTUSAN.md) · [CI revisi terbaru](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/27/checks).

1. Buka **Module Management** sebagai Learning Academy. Di server uji, masuk melalui Sign in memakai identitas Sample yang sudah disiapkan dalam proses uji. Untuk simulasi tanpa server jalankan `bun run demo`, lalu pilih **Demo role → Learning Academy**. Perubahan demo disimpan manual di memori tab. Memuat ulang menghapusnya dan katalog peserta demo terpisah.
2. Pilih **Create Module**, isi kode unik, judul dan tujuan. Di server, draf mulai tersimpan otomatis setelah kode valid dan jeda 800 ms. Periksa nomor revisi. Gunakan **Save draft** untuk kembali ke daftar. Jika simpan gagal, periksa isian lalu gunakan **Try again**. Saat ada revisi baru di tab lain, salin perubahan yang belum tersimpan sebelum membuka ulang dan menyatukannya secara manual.
3. Di tahap Content, isi teks, pilih Bold, tambahkan video dan PDF dengan judul. Gunakan `https://example.invalid/sample.mp4` dan `https://example.invalid/sample.pdf`. Tambahkan image dan callout. Tambahkan tahap Activity untuk refleksi, Worksheet dengan instruksi, Evaluation wajib dengan lima soal dan Feedback wajib. Tentukan pilihan benar dan pembahasan, lalu pindahkan soal kelima ke atas. Bonus opsional dimulai mati, tanpa nominal bawaan.
4. Catat semua sumber dan hak. Jika belum pasti, simpan draf. Izin unduh mati secara bawaan. **Preview module** hanya menampilkan bacaan dan soal. Tekan Esc, lalu **Save and return → Review draft**. Cocokkan akurasi, relevansi, urutan, kunci, pembahasan, bonus dan hak. Centang konfirmasi dengan Space sebelum **Publish**. Satu peninjau Academy dapat menyetujui revisinya sendiri. Server mengikat publikasi ke peninjau dan revisi yang sama.
5. Di server Sample, masuk sebagai Employee. Buka Explore Learning, cari judul dan pilih Start → Start Learning. Bandingkan isi tahap pertama. Kembali sebagai Academy dan pilih Edit untuk revisi terpisah. Peserta tetap melihat versi terakhir yang diterbitkan.

## Hasil dan kritik

- Sebelum perubahan, tes baru mengirim blok dengan alamat javascript dan mendapat 201 karena validator lama membuang properti blok yang tidak dikenalnya. Kini 400. Skrip di judul atau teks, domain tiruan dan kredensial pada URL ditolak. Tidak ada pemrosesan HTML. Hak situs eksternal belum diberikan, sehingga daftar teknis hanya memuat example.invalid. Kartu media memakai ikon dan alamat Sample tanpa pemutaran, pengambilan berkas, unggahan atau tombol unduh.
- [Uji melalui API](../tests/authoring.mjs) membuat modul dari Academy. Revisi yang sama dikirim dari dua identitas Academy melalui dua proses. Satu mendapat 200, satu 409. Employee dan System Admin ditolak. Tinjauan kosong, revisi lama, hak yang tidak dikonfirmasi, izin tanpa hak, tahap wajib atau tujuan kosong, jawaban kembar dan evaluasi wajib tanpa soal ditolak. Perubahan apa pun sesudah tinjauan mengharuskan tinjauan baru. Tidak ada progres peserta sebelum pendaftaran.
- Uji memaksa kegagalan saat menulis versi sesudah perubahan tahap dan aturan. Respons 500, isi draf dan urutannya tetap sama, peserta tetap melihat versi lama. Setelah diulangi, urutan ID berbalik tanpa mengganti ID atau stageKey. Jawaban, evaluasi, nilai terbaik, worksheet, feedback, posisi, progres, riwayat selesai dan transaksi XP peserta sebelumnya tetap utuh. Mengganti kunci atau membuang tahap terbit mendapat 409.
- Nilai berikut khusus fixture tes. Aktivitas opsional dan worksheet opsional memberi 7 dan 11. Draf perubahan 19 tidak memengaruhi peserta. Evaluasi lulus masih memberi nol Base XP hingga feedback wajib dikirim, lalu 50. Setelah terbit ulang dengan feedback opsional, 50 tidak menunggu feedback. Penerbit kehilangan peran dan akses editor, peserta baru masih menerima 19. Mengaktifkan ulang aturan worksheet sesudah peserta mengirimkannya tidak memberi bonus surut. Tahap dan worksheet wajib tidak memberi bonus. Keduanya tetap diuji bersama [regresi S25](../tests/bonus.mjs).
- Tinjauan menemukan permintaan langsung feedback tanpa tahap masih mendapat 200. Kini 400 dan tahap terkunci tetap 409. Perbaikan lain menjaga posisi, menghindari penguncian akun eksklusif selama penerbitan, dan memisahkan izin aktif dari perubahan draf. Angka kredit tidak disalin ke seed.
- ST48–54 mengikuti komponen S18 dan warna proyek. Tidak ada pembandingan piksel atau penyalinan dokumen internal. Pada 320, 390, 768, 1280, 1440 px dan simulasi 200% (640 CSS px, skala 2), Chromium 156 melalui menu Academy membuat modul lima tahap di atas tanpa kode. Enter untuk menambah tahap memindahkan fokus ke judul. Esc dari pratinjau mengembalikan fokus. Tombol Publish terkunci sebelum konfirmasi. Tidak ada luapan dokumen atau galat konsol pada alur berhasil.
- Di 390 px, pratinjau dan pemutar peserta cocok pada blok baru dan materi lama dengan tag strong yang ditampilkan secara literal. Di 1280 px, dua tab membuka modul sama. Setelah tab satu menyimpan, tab dua menerima konflik dan tetap menampilkan ketikannya. Muat ulang memulihkan versi pertama. Simulasi 503 saat menyimpan berhasil dipulihkan dengan Try again. Untuk daftar, 503 → Try again → kosong → Refresh mengembalikan modul tersimpan. Hanya 409 dan dua 503 yang disengaja pada alur gangguan. Demo 390, 768 dan 1440 px lulus untuk pengurutan, pratinjau, fokus, izin, simpan dan terbit tanpa permintaan API.

## Bukti visual dan lingkungan uji

[Editor 1440](bukti-s26/editor1440.png) · [Pratinjau 390](bukti-s26/preview390.png) · [Tinjauan 320](bukti-s26/review320.png) · [Peserta 390](bukti-s26/live390.png) · [Konflik 1280](bukti-s26/conflict1280.png)

Pada 2 Januari 2027 WIB, pengujian memakai [kode 39915f6](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/39915f6a62a0a62087d92cf244e5538b881dc627), Bun 1.5.0, Node 24.22.3 dan PostgreSQL 16.16 terisolasi di loopback. Playwright memakai build biasa dengan verifikator identitas Sample pada aplikasi uji dan simulasi login di browser. Permintaan modul dan peserta menuju API serta database uji. Gangguan 503 dan daftar kosong disimulasikan. Konflik 409 berasal dari server. Skenario browser dijalankan terpisah dari CI.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run lint
bun src/demo/check.ts
TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs
bun run build --mode demo --base=/lead-lms/
bun run build
TZ=Asia/Jakarta bun test --isolate
git diff --check origin/main
```

- Lint, 80 materi, 37 tes Node dan dua build lulus. JavaScript awal terkompresi berubah dari 154,74 ke 154,82 kB untuk demo dan 168,11 ke 168,16 kB untuk build biasa. Peringatan ukuran berkas 534,58 kB sebelum kompresi tetap ada. Advisori esbuild S23 belum ditangani.
- 46 tes Bun terisolasi lulus dengan 5.186 pemeriksaan. Katalog hasil migrasi dan db:push cocok pada 43 tabel, 370 kolom, 123 kunci, 40 batas CHECK dan 112 indeks. Dua belas jalur awal meliputi database kosong, db:push dan riwayat S20–24. Tes juga meliputi 615 permintaan HTTP pada 85 operasi, dua proses Node, SIGTERM dan tiga konfigurasi produksi tidak sah dengan batas lima detik yang sama.
- [CI server](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53213794603) dan [CI demo](https://github.com/najwaluthfiyas-cpu/lead-lms/actions/runs/53213794529) lulus pada revisi aplikasi. [Pemeriksaan terakhir PR](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/27/checks) mencakup bukti dan dokumentasi. Publikasi demo dilewati.
- Batas uji mencakup simulasi layar dan keyboard. Pembaca layar, perangkat fisik, akun dan materi asli, penyedia identitas serta [lingkungan PO](PORTABILITAS.md) belum diuji. Penggabungan konflik dilakukan manual. Penulisan ke tabel draf diurutkan dalam transaksi untuk semua modul. Belum diuji dengan beban produksi. Alur peserta lengkap menunggu S27, penegakan akses unduh S28 dan unggahan M4. Tidak ada aktivasi layanan eksternal. P-05 dan 103 kebutuhan tetap berlaku.
