# Sesi 1: fondasi

**Tujuan:** setelah sesi ini, akun ChatGPT mana pun bisa mengambil repo, menjalankan satu perintah, melihat aplikasinya, dan melanjutkan tanpa bertanya apa yang sudah terjadi.

**Hasil akhir:** `bun run demo` membuka aplikasi tanpa login dan tanpa server, warnanya sudah benar, tiga halaman terisi data contoh, dan `docs/STATUS.md` menjelaskan langkah berikutnya.

**Lingkup:** T0, T1, dan bagian token warna dari T2. Tidak lebih, walaupun kuota masih ada.

## Aturan hemat
- Pakai satu cabang: `sesi-1-fondasi`.
- Setelah tiap langkah lulus: commit, lalu push. Kalau kuota habis mendadak, yang hilang paling banyak satu langkah.
- Baca hanya berkas yang disebut di langkah itu. Untuk berkas besar, cari kata kuncinya, jangan baca seluruhnya. `EmployeeViews.tsx` berisi 2.550 baris.
- Jangan mencari di web, jangan memakai subagent, dan jangan memproses gambar referensi. Itu untuk tugas sesudahnya.
- Jalankan lint setiap langkah. Jalankan build hanya di L2 dan L5.
- Anda mungkin tidak bisa melihat sisa kuota. Pemilik yang memantaunya. Bila ia menulis **"simpan dan berhenti"**, langsung kerjakan L5 dengan keadaan apa adanya.

## Langkah

### L0. Kondisi awal
1. Pastikan Git dan Bun tersedia. Bila belum ada, minta izin pemilik sebelum memasang.
2. Pastikan akun Git bisa push ke repo ini, dengan membuat cabang dan push tanpa perubahan kode. Bila ditolak, **berhenti** dan jelaskan apa yang harus diklik pemilik.
3. Jalankan `bun install --frozen-lockfile`, `bun run lint`, dan `bun run build`. Catat hasilnya di `docs/STATUS.md`.
- **Lulus bila:** ketiganya berhasil. Pada 30 Desember 2026 ketiganya berhasil di Linux, dengan `--ignore-scripts` saat memasang.

### L1. Aplikasi terbuka tanpa login
Berkas: `package.json`, `src/App.tsx`, `src/lib/firebase.ts`, `src/shared/types.ts`, folder baru `src/demo/`.
1. Tambah skrip `"demo": "vite --mode demo"`. Mode contoh aktif bila `import.meta.env.MODE === 'demo'`. Cara ini dipilih karena berjalan sama di Windows, Mac, dan Linux, tanpa berkas `.env`.
2. Di mode contoh, `authFetch` mengembalikan `Response` dari `src/demo/` dan tidak menyentuh Firebase atau jaringan. Muat `src/demo/` lewat `import()` dinamis supaya data contoh tidak ikut di versi biasa.
3. Di mode contoh, `App.tsx` melewati `onAuthStateChanged` dan `LoginPage`, lalu memakai profil rekaan dari jawaban `/api/auth/me`.
4. Tambah pita kecil "Mode contoh" dan pilihan peran Karyawan atau Admin.
5. Tiru `/api/auth/me`, `/api/employee/home-dashboard`, dan semua alamat lain yang dipanggil saat Home dibuka. Ambil bentuk balasannya dari tipe dan dari cara halaman memakainya, bukan dari tebakan.
6. Alamat yang belum ditiru membalas status 501 dengan pesan "Data contoh untuk bagian ini belum dibuat", dan mencatat alamatnya di konsol.
- **Lulus bila:** `bun run demo` menampilkan Home berisi, tidak ada permintaan ke `/api` atau Firebase, dan kode mode biasa tetap melewati login seperti semula.

### L2. Warna yang disetujui
Berkas: `src/index.css`, lalu tempat yang memakai warna lama.
1. Di `:root`, ganti: `--primary` menjadi `#041562`, `--accent` dan `--ring` menjadi `#11468F`, `--destructive` menjadi `#DA1212`, `--background` menjadi `#F5F7FB`, `--border` menjadi `#E3E8F1`, `--foreground` menjadi `#172033`, `--muted-foreground` menjadi `#5B667A`. Ganti `--secondary` dari krem menjadi biru sangat muda, misalnya `#EAF0F9`.
2. Cari pemakaian `brand-orange`, `brand-lime`, `warm-cream`, `#f97316`, `#a3d977`, dan `#3b82f6`. Ganti menurut maknanya, bukan cari-ganti buta. Status selesai memakai hijau `#15803D`.
3. Jangan merapikan sekitar 150 tulisan `#041562` dan `#11468F` di komponen. Warnanya sudah benar, dan perapiannya dilakukan per halaman pada T5 sampai T12.
- **Lulus bila:** pencarian `f97316` dan `brand-orange` di `src/` kosong, teks tombol utama terbaca, dan lint serta build berhasil.

### L3. Dua halaman lagi terisi
1. Tiru alamat untuk Explore Learning: `/api/learning/categories`, `/api/learning/modules`.
2. Tiru alamat untuk Knowledge Hub: `/api/knowledge/categories`, `/api/knowledge/resource-types`, `/api/knowledge/topics`, `/api/knowledge/resources`, dan simpan (`/bookmark`).
3. Isi 6 modul dan 7 materi, satu per jenis. Boleh memakai tiga tautan OpenStax dan e-book di `docs/KONTEN-CONTOH.md`. Sisanya diberi judul "Contoh ..." tanpa tautan luar, dan diganti pada T3.
4. Filter dan pencarian harus benar-benar menyaring data contoh.
- **Lulus bila:** kedua halaman terbuka tanpa galat dan filternya berfungsi.

### L4. Peta API
Buat `docs/PETA-API.md`: halaman, alamat, metode, dan status data contoh (sudah atau belum). Susun dari pencarian `authFetch(` di `src/`; ada 77 baris yang cocok, termasuk definisinya. Jangan menulis ulang isi balasannya, cukup tunjuk tipe atau berkasnya.
- **Lulus bila:** semua alamat yang dipanggil tampilan ada di tabel.

### L5. Serah terima
Ikuti `docs/SERAH-TERIMA.md`. Belum pasti kapan akun lain meneruskan, jadi repo harus siap diteruskan begitu sesi ini berakhir.

1. Jalankan lint, build, dan `bun run demo` sekali terakhir.
2. Perbarui `docs/STATUS.md`: papan tugas, cabang, nomor pull request, yang belum beres, dan tugas berikutnya. Tulis untuk AI yang belum pernah melihat percakapan ini.
3. Tulis kartu `docs/tugas/T2.md`, `T3.md`, dan `T4.md` dari `docs/tugas/_CONTOH.md`, lalu `docs/PANDUAN-CODER.md`.
4. Buat pull request ke `main`. Bila tidak bisa, beri pemilik tautan untuk membuatnya.
5. Laporkan ke pemilik paling banyak 10 baris: yang bisa dilihat, cara membukanya, yang belum beres, dan tombol yang harus ia tekan.
6. **Berhenti.** Jangan mulai T3.

## Larangan
| Jangan | Karena |
|---|---|
| Mengubah `server.ts`, `src/db/`, `src/middleware/`, `drizzle/` | Tahap ini hanya tampilan |
| Memasang paket baru | Tidak ada langkah yang membutuhkannya |
| Mendesain ulang halaman | Itu T5 sampai T12, dan pemilik harus menyetujui kerangkanya dulu |
| Memecah berkas besar | Menghabiskan kuota dan mudah merusak yang sudah jalan |
| Memakai data atau nama orang asli | Repo ini publik |

## Kapan berhenti lebih awal
Push ditolak, lint awal gagal, atau dua percobaan gagal dengan sebab yang sama. Simpan yang ada, tulis sebabnya di `STATUS.md`, lalu lapor.

Bila menemukan cara, alat, atau skill yang lebih baik, tulis di `docs/KEPUTUSAN.md` bagian "Usulan". Jangan memasangnya di sesi ini.
