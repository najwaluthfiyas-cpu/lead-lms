# S9 · Bukti galeri dan panduan

[Jawaban M1](../OTOMASI.md#jawaban-titik-manusia) berlaku untuk tujuh uji ini. Biaya Rp0. Tidak ada paket baru, layanan tambahan, AI, kiriman materi atau perubahan halaman belajar asli.

## Dua syarat kartu

Linux cloud, Bun 1.5.0 sementara, Node 24.22.0, Vite 8.4.5. Dengan dependensi terkunci (`bun install --frozen-lockfile --ignore-scripts`), `bun run lint`, `bun run build` dan `bun run build --mode demo --base=/lead-lms/` berhasil. Peringatan lama berkas di atas 500 kB tetap ada. Bandingkan keluaran masing-masing build dari ac49576 dan a6eefd6 sebelum menimpa dist. Ukuran byte gzip memakai `require('node:zlib').gzipSync(require('node:fs').readFileSync(path)).length` untuk setiap JS di dist/assets.

| JS | ac49576 | S9 | Selisih |
|---|---:|---:|---:|
| index biasa | 214717 | 214717 | 0 |
| index demo | 203667 | 203803 | +136 |
| data demo | 2696 | 2696 | 0 |
| total awal demo | 206363 | 206499 | +136 |
| Teknik saat diminta | 0 | 3639 | +3639 |

- **Ukuran lulus.** Kenaikan awal demo 0,066%, di bawah 10% dan 50 kB. Bahkan jika membuka Teknik, kenaikan hanya 3775 byte. Pembulatan dan pengompres Vite memberikan angka sedikit berbeda (index demo 205,16 → 205,30 kB, biasa 216,32 → 216,32 kB).
- **Pemisahan lulus.** Buka build biasa di server statis lokal. Chromium menampilkan login, nol tombol Komponen atau Teknik. Hanya index JS, tanpa nama kedua galeri, “Pilihan kategori” atau “Sampul menuju detail”. Di demo tidak ada permintaan TechniqueGallery sebelum tombol dipakai. Kelas utilitas Tailwind bersama tetap di CSS (11,48 → 11,79 kB gzip versi Vite).

## Uji dari Home

Jalankan `bun run demo --host 127.0.0.1` atau setelah build demo gunakan `bun run preview --host 127.0.0.1 --base=/lead-lms/` dan buka /lead-lms/. Mode contoh → Komponen → Esc → Tab → Teknik → Enter. Pilih teknik dari daftar. Bandingkan dua kolom, bertumpuk di HP.

Chromium 156 dengan Playwright yang tersedia, build demo pada 390, 768, 1440 dan 320 px. Font cadangan dengan akses luar disimulasikan kosong. Pemeriksaan sendiri, satu putaran. Tidak ada luapan horizontal pada dialog, bagian, kontrol dan daftar, galat konsol atau permintaan jaringan /api. Fokus terlihat, Esc kembali ke Teknik. Setiap pasangan memakai data sama.

| M1 dan sumber pola | Uji dan hasil | Byte TSX khusus | Commit GitHub |
|---|---|---:|---|
| 2 [I03](HASIL-VISUAL.md#i03) | Spasi pada Analisis → Komunikasi → Semua. Kedua daftar berisi 2 → 2 → 6 modul. Kategori mengikuti katalog yang ada. | 1992 | 94d8ab1 |
| 3 [T03](HASIL-VISUAL.md#t03) | 3 dari 4 = 75%. Uji 0, 4 dan total kosong menghasilkan 0%, 100% dan teks tanpa persentase pada keduanya. | 2069 | 5f54ba4 |
| 4 [V11](HASIL-VISUAL.md#v11) | Pilih kategori kedua. Aksen di bawah gradien berganti 180 md, lalu 0 md dengan Tanpa gerakan. Label terpisah dari warna. | 1844 | 979b58e |
| 5 [V02](HASIL-VISUAL.md#v02) | Bandingkan buku dan bidang datar. Ilustrasi sama, judul di luar bidang miring. Keduanya diam. | 1546 | 16db328 |
| 6 [V12](HASIL-VISUAL.md#v12) | Enter di kartu kedua → ringkasan Menyusun Laporan di kedua sisi → Enter lagi. Fokus kembali ke tombol kedua. Dua transisi normal, nol tambahan dengan sakelar, preferensi perangkat atau API tidak tersedia. | 2576 | 5c7346a |

Ukuran sumber dari `wc -c src/components/techniques/*.example.tsx`, tanpa kerangka bersama. Perbarui angka di berkas terkait bila teks berubah. Kode dan SVG lokal buatan proyek, tidak menyalin aset atau kode rujukan. Gambar gagal dari jaringan tidak berlaku untuk SVG sebaris. Hanya satu teknik aktif. Tidak ada animasi otomatis atau gerak lebih dari 180 md pada contoh.

Di 390 px, simulasi respons katalog tertunda lalu gagal → Coba lagi → kosong → Muat ulang → isi. Nama null dan spasi muncul bersama dalam Tanpa kategori, dua modul tiap sisi. Label Supporting Technical Skills muat. Zoom CSS 200% memberi lebar dialog 195 dari 195 px. Warna teks dari token, termasuk muted pada canvas 5,40 banding 1. Satu pengamatan lokal dengan PerformanceObserver menghasilkan LCP 1496 md, CLS 0 dan durasi interaksi terlama tercatat 72 md. INP lapangan dan 50 bingkai/detik pada HP kelas menengah **belum diuji**. Tidak ada perangkat fisik. Login, izin server, XP dan penyimpanan nilai tidak berubah dan tidak berlaku untuk galeri ini.

## Dua pembanding panduan

Teks proyek versi S9. Seluruh empat SKILL.md dan lisensi MIT yang ditautkan dalam [dua draf](SKILL-USULAN.md) dibaca pada revisi yang dikunci di sana. Hanya pola pemeriksaan yang dipakai. Tidak menjalankan instruksi atau skrip luar, membaca rahasia atau mengirim isi materi.

- **1 · [Periksa tampilan](../../.agents/skills/periksa-tampilan/SKILL.md), 465ca67.** Pada ac49576, Home → Explore Learning → Grafik → Rapat. Alur lama menemukan satu hasil benar untuk setiap kata. Draf meminta pembuktian respons terbalik. Tunda pembacaan JSON hasil tunggal modul 1 selama 900 md di peramban uji, ganti kata setelah 350 md. Rapat Efektif muncul, lalu diganti Membaca Grafik meski input tetap Rapat. Temuan lama di loadModules pada EmployeeViews.tsx untuk S12, di luar izin perubahan S9. Pertahankan revisi karena menemukan masalah tambahan dan menjaga pemeriksaan lama.
- **7 · [Lanjutkan proyek](../../.agents/skills/lanjutkan-proyek/SKILL.md), a6eefd6.** Saat melanjutkan setelah lint gagal, kedua versi meminta status cabang. Versi ac49576 juga mengarahkan ke RENCANA, cabang tN dan pekerjaan paralel. Revisi menuntun ke kartu S9, pengecekan PR (belum ada), checkpoint 9ca93d5 dan dua berkas lokal. Langkah berikutnya memperbaiki kategori setelah izin 06.15, tetap pada s9-tanam lalu berhenti setelah satu PR untuk Dot. Pertahankan revisi karena mencegah cabang ganda. Uji akun baru belum dilakukan.

## Membatalkan

Untuk satu contoh, balikkan penambahan berkas bernomor di src/components/techniques dari commit tabel. Daftar dibaca otomatis. Untuk satu panduan, pulihkan hanya SKILL.md terkait dari ac49576. Pertahankan riwayat keputusan dan perbarui status, lalu uji kedua build lagi. Untuk seluruh galeri, pulihkan juga src/App.tsx dan kerangka techniques dari keadaan sebelum S9. Tidak ada migrasi atau paket untuk dibatalkan.
