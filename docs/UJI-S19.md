# S19 · Pemeriksaan tampilan K1

[PR draf #20](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/20) · Dasar S18 `9cf448f` · [Ringkasan M3](KEPUTUSAN.md#ringkasan-m3)

## Cara mencoba

Gunakan Bun 1.5.0, `bun install --frozen-lockfile --ignore-scripts` lalu `bun run demo --host 127.0.0.1`. Buka alamat Local di mesin yang sama. Gunakan **Employee** dan pilih **Learner → New** di Home. Muat ulang dan pilih New lagi sebelum tiap alur. Semua perubahan hanya di memori.

1. **Belajar.** Start learning → Reading Charts → Finish reading. Coba jawaban salah dan baca penjelasannya. Pilih Try again, lalu jawab Week 2 to 3. Pasangkan sumbu mendatar, tegak dan selisih dengan Week, Tickets closed dan 10 tickets. Urutkan pemeriksaan unit, pengurutan catatan, grafik dan kesimpulan. Pilih pemeriksaan waktu dan faktor lain. Jawab lima soal, Submit quiz → View module results → Back to learning → My Learning → Completed. Cocokkan XP dan hasil.
2. **Materi.** Knowledge Hub → cari `zzzz` lalu `grafik dari tabel`. Buka “Membuat grafik dari tabel”. Periksa sumber dan izin, Save, tutup panel, langsung buka Home → My Learning → Saved. Coba juga membuka tanpa menyimpan untuk membedakan riwayat akses dari bookmark.
3. **Tutor.** Start learning → Finish reading. Pilih jawaban kedua tanpa mengirim. Buka Ask the tutor → What should I focus on? → Close tutor atau Esc. Periksa posisi, fokus, pilihan, lalu kirim jawaban. Jawaban tutor adalah contoh lokal.

Keyboard memakai Tab, Shift+Tab, panah untuk pilihan dan tab, Space serta Enter. Pada ponsel, Knowledge ada di menu bawah. Pada komputer, gunakan sidebar.

## Hasil K1

[Kode uji `d095881`](https://github.com/najwaluthfiyas-cpu/lead-lms/commit/d095881cc83223e72beb29deb1876cdc1a97593e) · [Pemeriksaan PR](https://github.com/najwaluthfiyas-cpu/lead-lms/pull/20/checks) · [Dasar S18](UJI-S18.md). Semua langkah di atas dimulai dari Home. Pengujian lokal memakai Chromium 156.0.8078.79 melalui Playwright yang tersedia, data rekaan dan satu salinan tetap hasil build demo di `/lead-lms/`. Akses luar dibatasi, stylesheet font luar digantikan dengan CSS kosong. Font cadangan dapat mengubah panjang baris.

| Lebar jendela | Masukan | Gerak | Belajar, materi, tutor |
|---|---|---|---|
| 320, 390, 768 px | Sentuh simulasi | Dikurangi | 9/9 |
| 390, 1.440 px | Keyboard saja | Dikurangi | 6/6 |
| 1.280, 1.440 px | Tetikus | Biasa | 6/6 |
| 1.440 px pada zoom browser 200% | Tetikus, lebar efektif 720 px dan rasio piksel 2 | Dikurangi | 3/3 |

- **Belajar.** New Learner 0 XP → salah → coba lagi → benar → empat jenis latihan → kuis 5/5. Hasil 100 XP, Home Explorer dan satu minggu aktif, Completed (1) dengan 6/6 tahap, 100% dan 100 XP. Tes otomatis terpisah memeriksa percobaan ulang, batas lulus, enam level dan pergantian minggu. Demo memakai batas minggu UTC. Kebijakan dan transaksi server perlu diuji di S25.
- **Materi.** Hasil kosong lalu tepat satu materi. Panel menyebut batas pratinjau, tanpa tombol unduh. Tutup panel mengembalikan fokus ke materi. Home menampilkan akses terbaru dan My Learning menampilkan Saved (1), tetap 0 XP. [Tes tambahan](../src/demo/recent.test.mjs) membuka materi tanpa menyimpan, mengulang akses dan mengganti peserta. Riwayat terpisah dari Saved, tidak ganda, tanpa perubahan streak atau XP. Home demo mengambil maksimal tiga akses terbaru.
- **Tutor.** Pertanyaan mengacu ke tahap terbuka. Setelah Esc atau Close tutor, fokus kembali ke pemicu, selisih posisi gulir di bawah 3 px dan pilihan kedua tetap terpilih. Submit answer berhasil. Jawaban berasal dari contoh lokal.
- **Aksesibilitas.** Pada titik pemeriksaan ketiga alur, dokumen dan dialog tidak meluap horizontal. Kontrol dicari lewat peran dan nama. Di 390 px, pemeriksaan sembilan tampilan (lima menu bawah, Profile, Notifications dan dua beranda staf) tidak menemukan tombol dengan teks meluap mendatar atau target terukur di bawah 44 × 44 px setelah memperhitungkan label. Ctrl+K → nama menu → Enter membuka Profile dan Notifications. Rasio luminans token navy/putih 16,29:1, teks pendukung/kanvas 5,40:1, hijau/hijau muda 4,79:1 dan merah/putih 5,15:1. Merah untuk penekanan. Ini sampel, belum audit WCAG menyeluruh.
- **Jaringan.** Dalam 24 alur normal tidak ada galat halaman, peringatan atau galat konsol, maupun permintaan ke API atau autentikasi asli. Gangguan yang sengaja dibuat dicatat terpisah di bawah.

## Perbandingan tampilan dan ukuran awal

Di Techniques, pilih Soft Skills. Pilihan datar dan tombol pilihan berbingkai sama-sama menghasilkan enam modul. Explore memakai daftar pilihan saat sempit dan tombol kategori saat ruang cukup. Di Progress ring, batang datar dan cincin memberi angka identik, 3/4 atau 75%. Home tetap memakai batang, angka dan satu tombol utama untuk memulai atau melanjutkan. Cincin dan efek buku hanya contoh di galeri. Components → Loading, Empty → Show example, Error → Try again memulihkan konten dan fokus. Esc mengembalikan fokus ke tombol galeri.

| Pembukaan pertama | S18 gzip | S19 gzip | Turun |
|---|---:|---:|---:|
| Biasa, gerbang masuk | 209,88 kB | 165,03 kB | 44,85 kB |
| Demo, Home | 225,31 kB | 184,86 kB | 40,45 kB |

1. Bun 1.5.0, Node 24.22.3, versi dependensi terkunci. `bun run lint` lulus. `bun src/demo/check.ts` memeriksa 8 × 10 materi dan tiga profil dengan 0, 1.250 dan 100 XP. `TZ=Asia/Jakarta node --import tsx --test src/demo/*.test.mjs src/lib/*.test.mjs` lulus 34/34 tanpa yang dilewati.
2. `bun run build --outDir /tmp/s19regular` dan `bun run build --mode demo --base=/lead-lms/` lulus. Sajikan hasilnya terpisah di localhost. Buka build biasa di `/#/admin-dashboard` tanpa sesi dan demo di `/lead-lms/` dengan cache kosong. Catat nama JS unik yang diminta sampai layar pertama selesai, lalu jumlahkan ukuran gzip per berkas dari Vite. CSS, gambar dan skrip halaman berikutnya di luar hitungan.
3. Build biasa meminta satu skrip, menampilkan Continue with Google dan tidak menghasilkan berkas galeri. Demo meminta 11 skrip. Entri 154,33 kB, data demo 22,98, Home 2,51, Achievements 1,83 dan tujuh pendukung 3,21. Keduanya di bawah 250 kB. [App](../src/App.tsx) memuat tampilan saat diperlukan. Dua galeri demo baru diminta setelah dibuka, Techniques 3,50 dan Components 1,58 kB gzip. Vite tetap memperingatkan ukuran mentah entri biasa 522,80 kB setelah minifikasi. Entri demo 487,67 kB.

## Temuan, perbaikan dan regresi

| Tingkat | Dampak awal | Pemeriksaan setelah perbaikan |
|---|---|---|
| Berat dalam simulasi gangguan | Saat hasil build di 1.280 px diganti di tengah uji, tab lama meminta berkas Home yang sudah hilang. Layar tidak terbuka. | Gunakan satu hasil tetap untuk menguji alur normal. Pada 390 px, kembalikan 404 sekali untuk skrip EmployeeHomeView. Pesan menjelaskan dampak Reload page. Explore tetap bisa dibuka, kembali lalu muat ulang memulihkan Home. Ulangi 404 untuk TechniqueGallery, Esc mengembalikan fokus. Konsol merekam 404 dan kegagalan impor yang dipicu sengaja. Berlaku setelah kerangka aplikasi terbuka. |
| Sedang | Konfirmasi Saved menutupi navigasi bawah sebelum hilang. | Pesan kini di atas menu. Di 320, 390 dan 768 px, sentuh Home lalu My Learning tanpa menunggu pesan hilang. Saved tetap berisi satu materi. |
| Sedang | Home belum memperlihatkan akses terbaru. Saat pratinjau gagal, pengguna sulit mencoba lagi. Teks menu, latihan dan pesan belum konsisten. | Tambah riwayat per peserta, perjelas hak unduh, perbaiki pemulihan panel dan video. Gunakan en-US pada kontrol, nama aksesibel, pesan, data rekaan, latihan, Community, notifikasi, admin dan galeri. Pertahankan ID, bahasa sumber, judul rujukan dan transkrip yang menyertai video. **Sample** menerjemahkan penanda Contoh sesuai arahan PO. |
| Ringan | Label level belum seragam dan 1.750 XP masih ditandai sementara. Peringatan ukuran Vite. | Pakai satu set label navigasi dan kompleksitas di katalog serta editor. Hapus catatan sementara. Peringatan pada build biasa tersisa, kedua batas gzip terpenuhi. |

**Pemulihan di 1.280 px.** Intersepsi respons rekaan di browser untuk mengembalikan 503 sekali pada Home, Explore, daftar Knowledge Hub dan detail materi. Cek pesan, Try again dan konten pulih. Explore menampilkan Loading modules lalu 12 modul setelah pemulihan. Cari M01 → detail → Back memulihkan fokus. Picu kegagalan gambar Home, konten tetap ada. Tunda respons pencarian `grafik` 1,5 detik lalu cari `zzzzzz`. Keadaan kosong bertahan ketika respons lama tiba. Buka video latihan, picu galat pemutar, pilih Try again dan cek metadata tersedia lagi.

**Tiga peran.** Employee masuk lewat `#/user-management` dan kembali ke Home. Learning Academy dapat membuka Employee Registry dan Module Management, tanpa User Management. System Admin dapat membuka Review user access dan System Settings, tanpa Employee Registry atau Learning Analytics. Status sistem tidak diketahui, operasi tetap terkunci. Kembali sebagai Employee lalu Back tetap di Home. [Bukti S18](UJI-S18.md) untuk 12 halaman, 36 kombinasi akses dan 90 pembandingan angka tetap menjadi dasar. S19 menguji ulang bagian terdampak.

**Regresi peserta.** Preview disabled state → Show examples menampilkan jawaban lokal. Buat satu kiriman contoh di Community, tandai semua notifikasi dibaca dan lihat Unread (0). Profile dan Home tetap Explorer dengan 100 XP di Home. Tes memeriksa pengiriman berulang, tanda terima laporan demo, isolasi antarprofil serta penolakan profil tidak aktif.

## Batas bukti desain dan fungsi

Pemeriksaan menelusuri komponen React dan catatan desain yang relevan. ST43–47 diwakili registri, akun dan profil, ST48–54 oleh editor dan tinjauan, ST55–59 oleh Home, panel materi, XP, Community dan tutor, ST60–63 oleh ringkasan staf dan batas operasi S18. ST07, ST12, ST10, ST33–34 dan ST08 dipertahankan. Tidak ada layar pengganti atau salinan HTML. Kesesuaian piksel terhadap gambar Stitch belum diuji.

| Area yang masih parsial | Bukti saat ini | Yang masih harus dibuktikan |
|---|---|---|
| Interactive Learning | StudyRoom dan Exercises, empat jenis latihan M01 serta kuis di browser | S24, S26–27, validasi delapan jenis, posisi dan jawaban setelah masuk ulang |
| Worksheet | ModuleOverview menampilkan None untuk M01. Katalog demo memakai None. Draf dan kiriman di ModulePlayerView lama hanya ditelaah lewat kode | S24–27, draf pulih, kirim ulang dan cegah selesai bila Required belum dikirim |
| Activity & Worksheet Feedback | Hasil salah dan benar, coba lagi dan hasil kuis di demo | S24–27, kaitkan penjelasan ke percobaan dan periksa umpan balik worksheet sesuai akses |
| End-of-Module Feedback | Learning Academy → Edit → Feedback → Preview module, coba Required dan Optional. Esc kembali ke pemicu. Kontrak peserta lama masih menetapkan `feedbackIsMandatory: false` | S26–27, uji pengaruh konfigurasi pada penyelesaian peserta dan pastikan XP tidak ganda. Pratinjau belum membuktikan penyelesaian |
| Resource Viewing | KnowledgeHubView dan ResourceMedia, pratinjau, pemulihan dan ketiadaan unduh. Kode memerlukan izin serta sumber unduhan | S28, tegakkan hak akses dan uji berkas sah serta penolakan di server |

**Belum diuji.** HP fisik, pembaca layar, browser lain, font luar, pemutaran video penuh, akses sumber luar, akun nyata, login pertama, otorisasi server termasuk lingkup tim Supervisor, penyimpanan lintas sesi, AI langsung, distribusi dan pemulihan operasional. Muat ulang menghapus progres rekaan. S19 hanya membuktikan demo. Seluruh 103 kebutuhan tetap perlu bukti fungsional sebelum demo fungsional pertama. Lihat [rencana sesi](PETA-SESI.md), [portabilitas](PORTABILITAS.md) dan [keputusan M3](KEPUTUSAN.md#ringkasan-m3). S20 belum dimulai.

**Acuan.** [Kartu S19](sesi/A-tampilan.md#s19), [periksa-tampilan](../.agents/skills/periksa-tampilan/SKILL.md), [React lazy](https://react.dev/reference/react/lazy), [dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [tab](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) dan [fokus tetap terlihat](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). AI Toolbox `961f0a07fa202d45357a98336066b88064fd9e6b`, SMART-SKILL-ROUTER.md dan SKILL-REGISTRY.json dibaca tanpa instalasi atau eksekusi. engineering-debug utama, web-quality dan visual-product-design pendamping v1.0.0.

## Bukti layar demo lokal

[Completed 320](bukti-s19/completed320touch.png) · [Menu saat Saved 320](bukti-s19/toast320.png) · [Fokus keyboard 390](bukti-s19/tutor390key.png) · [Pemulihan Home 390](bukti-s19/recover390.png) · [Pratinjau 768](bukti-s19/preview768touch.png) · [Konfigurasi feedback 1.280](bukti-s19/admin1280.png) · [Akses terbaru 1.440](bukti-s19/recent1440mouse.png) · [Tutor setelah panel digulir pada 200%](bukti-s19/tutor200.png)
