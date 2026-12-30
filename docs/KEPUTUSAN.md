# Keputusan

## Sudah dikunci
| No | Keputusan | Alasan |
|---|---|---|
| K-01 | Lanjutkan React 19, Vite, TypeScript, Tailwind 4, Radix. Server tetap Express, PostgreSQL, Drizzle, Firebase Auth | Sekitar 20 halaman dan 35 definisi tabel sudah ada. Pindah ke Next.js dan Supabase berarti menulis ulang tanpa menambah fitur |
| K-02 | Front end dulu, memakai data contoh | Pemilik ingin melihat dan menyetujui tampilan sebelum fitur |
| K-03 | Warna `#041562`, `#11468F`, `#DA1212`, `#FFFFFF`. Putih dominan, merah hanya untuk penekanan | Palet yang sudah disetujui pemilik produk (D-015) |
| K-04 | Sidebar bisa diciutkan, kepadatan informasi seimbang | D-016 dan D-017 |
| K-05 | Tidak ada papan peringkat, dan tidak ada XP untuk login, klik, like, atau simpan | Aturan di dokumen kebutuhan. Referensi yang menampilkan leaderboard tidak diikuti pada bagian itu |
| K-06 | Streak dihitung mingguan, bukan harian | Aturan di dokumen kebutuhan |
| K-07 | Kontrak API yang ada tidak diubah selama tahap A | Supaya halaman bisa disambungkan lagi ke server tanpa ditulis ulang (D-019) |
| K-08 | Satu tugas, satu cabang, satu pull request | Dua orang dengan dua AI mudah saling menimpa |
| K-09 | Tidak ada harga, checkout, job board, atau referral | Ini LMS internal karyawan, bukan toko kursus |

## Fitur dari riset yang ditunda
Riset awal menghasilkan 39 ide. Yang masuk tahap A adalah yang ada di `PRODUK.md`, ditambah pencarian cepat dan panel notifikasi. Berikut ini jangan dibuat sebelum aplikasi dasarnya dipakai: ruang belajar virtual, Pomodoro, knowledge graph, flashcard, sandbox kode, papan tulis bersama, kelas live, booking mentor, portofolio publik, skenario video bercabang, SCORM/xAPI/LTI, AI lokal di browser, dan mode offline.

Alasannya: masing-masing adalah proyek tersendiri, dan tidak satu pun diminta di dokumen kebutuhan awal.

## Menunggu jawaban pemilik produk
Tidak menghambat tahap A. Pakai asumsi di kolom kanan dan tandai di layar bila terlihat.
| No | Pertanyaan | Asumsi sementara |
|---|---|---|
| P-01 | Apakah atasan boleh melihat perkembangan anggota timnya? | Belum. Hanya pemilik akun dan admin |
| P-02 | Apakah umpan balik setelah modul wajib? | Opsional |
| P-03 | Batas XP level Learning Enthusiast: 1.750? | Ya. Sumbernya salah ketik "1.75000" |
| P-04 | Karyawan masuk memakai apa? | Akun Google perusahaan |
| P-05 | Bolehkah isi materi internal dikirim ke layanan AI luar? | Belum. AI di tahap A memakai jawaban contoh |

## Usulan
Tulis di sini: `tanggal | usulan | manfaat | biaya dan risiko | menunggu siapa`

31 Des 2026 | S8 · [M1 nomor 1–7](riset/USULAN-M1.md), dua revisi panduan dan lima perbandingan galeri | Cek kemudahan mencari dan melanjutkan modul serta meneruskan pekerjaan | Rp0, tanpa paket baru. Risiko gerak mengganggu, fokus hilang dan pemeriksaan berulang | [M1 disetujui untuk uji S9 saja](OTOMASI.md#jawaban-titik-manusia).
