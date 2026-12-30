# S4 — Buka mode contoh lewat GitHub Pages

- **Status:** menunggu pemeriksaan
- **Ukuran:** sedang
- **Bergantung pada:** T4 (S3). Pemilik mengaktifkan Pages untuk penerbitan.
- **Cabang:** `s4-pratinjau`

## Hasil
Setelah penggabungan dan pengaktifan oleh pemilik, targetnya `https://najwaluthfiyas-cpu.github.io/lead-lms/` menampilkan Home dengan gambar, tulisan “Mode contoh” dan data rekaan. Di PR, buktikan dulu hasil lokal tanpa menerbitkan cabang.

## Baca dulu
- `docs/ANTREAN.md` bagian S4 dan aturan semua sesi.
- `package.json` bagian `scripts`, khususnya `lint`, `build`, `preview` dan `demo`.
- `vite.config.ts` bagian `copy-unbundled-src-assets`.
- `src/components/views/EmployeeViews.tsx` bagian `HomeHeroVisual`.
- `src/lib/firebase.ts` bagian `isDemo` dan `authFetch`.

## Ubah
| Berkas | Perubahan |
|---|---|
| `.github/workflows/pages.yml` (buat di S4 bila belum ada alur setara) | Periksa PR dan terbitkan hasil demo hanya dari push ke `main`. |
| `src/components/auth/LoginPage.tsx` dan `src/data/demoData.ts` | Rapikan alamat gambar yang diawali `/src/assets/`. Cari ulang pola ini di tampilan baru. |
| `index.html` atau `vite.config.ts` | Pastikan HTML demo yang diterbitkan memuat meta robots `noindex`. Pertahankan perilaku versi biasa. |
| `docs/STATUS.md` dan kartu ini | Catat perintah, hasil, langkah pemilik dan status penerbitan yang benar-benar diketahui. |

## Langkah
1. Cek alur yang sudah ada agar tidak membuat dua penerbitan. Di `LoginPage`, gambar kampus memakai alamat absolut dari akar domain. `DEMO_MODULES` di `src/data/demoData.ts` juga menyimpan `imageSrc` seperti itu. Gunakan impor gambar statis atau `import.meta.env.BASE_URL` diikuti `src/assets/...` tanpa garis miring awal. Biarkan impor `heroLmsNavy` dan plugin penyalinan aset tetap bekerja.
2. Batasi penambahan `<meta name="robots" content="noindex">` ke HTML demo, misalnya lewat transformasi HTML Vite menurut mode. Cek isi `dist/index.html`. Periksa berkas publik, termasuk gambar yang disalin. Jangan terbitkan rahasia, data karyawan atau data perusahaan. Pastikan mode contoh tidak menghubungi API atau autentikasi asli.
3. Siapkan pekerjaan pemeriksaan pada PR menuju `main` dan push ke `main`. Gunakan pelari Linux, aksi resmi untuk checkout, Node dan Bun yang sesuai. Acuan uji lokal Node 24 dan Bun 1.5.0. Pasang dengan `bun install --frozen-lockfile --ignore-scripts`, jalankan `bun run lint`, lalu `bun run build --mode demo --base=/lead-lms/`. Skrip terakhir menjalankan Vite dengan mode dan subfolder yang dituju.
4. Izin awal cukup `contents: read`. Batasi unggah artefak `dist` dan penerbitan ke peristiwa push pada `refs/heads/main` setelah pemeriksaan lulus. Pakai aksi resmi `actions/upload-pages-artifact` dan `actions/deploy-pages`. Beri `pages: write` dan `id-token: write` hanya ke pekerjaan penerbitan dengan lingkungan `github-pages`. Jangan gunakan token pribadi. PR cukup memeriksa, tanpa unggah atau publikasi.
5. Jalankan build biasa terlebih dahulu untuk memeriksa regresi. Lalu ulangi build demo di langkah 3 agar `dist` terakhir berisi demo. Jalankan `bun run preview --host 127.0.0.1 --base=/lead-lms/`. Buka alamat Local yang diakhiri `/lead-lms/`. Periksa gambar Home termuat sungguhan lewat lebar asli gambar, bukan hanya latar cadangan. Uji juga navigasi, muat ulang `#/explore`, pemilih peran dan kontrol demo.
6. Commit dan push tiap bagian bersama status. Jika push alur ditolak karena izin, simpan perubahan lain yang diizinkan, laporkan pesan dan izin yang kurang. Jangan mencari jalan memutar.
7. Tulis di PR untuk pemilik — buka **Settings → Pages → Build and deployment → Source**, pilih **GitHub Actions**. Setelah digabung, cek proses di **Actions** lalu buka alamat target. Bedakan hasil lokal, hasil pemeriksaan PR dan bukti situs terbit. Berhenti setelah membuat PR. Sesi riset S5 mengikuti `docs/ANTREAN.md`.

## Tiru contoh ini
`src/components/views/EmployeeViews.tsx` → `HomeHeroVisual` memakai gambar dari impor `heroLmsNavy` dan menampilkan cadangan saat gagal. `src/lib/firebase.ts` → `authFetch` membedakan mode lewat `import.meta.env.MODE`.

## Jangan
- Jangan mengaktifkan Pages atas nama pemilik, menerbitkan dari PR, mengubah visibilitas repo, menghapus `copy-unbundled-src-assets` atau mengunggah seluruh repo.
- Jangan memakai build biasa sebagai artefak publik. Itu menampilkan login. Jangan menyebut situs sudah aktif hanya karena pemeriksaan lokal lulus.

## Lulus bila
- [x] `bun run lint` dan `bun run build` berhasil.
- [x] Build demo di `/lead-lms/` membuka Home tanpa login, menampilkan “Mode contoh”, data rekaan dan semua gambar. HTML demo memuat `noindex`.
- [x] Rapi pada lebar 390, 768, dan 1.440 px. Tidak ada galat konsol aplikasi, gambar 404 atau permintaan API asli. Menu keyboard dan muat ulang tetap bekerja.
- [x] Di PR hanya lint dan build. Hanya push ke `main` yang dapat menerbitkan `dist` dengan izin terbatas. Alur lulus pemeriksaan statis dengan `actionlint`.
- [x] Status dan PR menyebut hasil uji, langkah pengaktifan oleh pemilik, apa yang belum bisa diperiksa dan sesi berikutnya.

## Catatan pengerja
- Di Linux cloud dengan Node 24.22.3 dan Bun 1.5.0, instalasi terkunci, lint, build biasa dan build demo lulus. Vite memberi peringatan ukuran JavaScript utama 795,66 kB pada build biasa dan 758,98 kB pada demo.
- Uji Chromium lewat `bun run preview --host 127.0.0.1 --base=/lead-lms/`. Pada tiga lebar, gambar utama Home terdekode dengan lebar asli 1.200 px. URL JPEG lain dan ikon tab juga terlayani dari subfolder. Pencarian keyboard, Esc dan pemulihan fokus, muat ulang Explore, empat keadaan galeri, peralihan peran dan cadangan gambar diuji.
- Profil memakai Nara Langit (Contoh). Artefak berisi HTML, JavaScript, CSS, ikon dan JPEG tanpa nilai konfigurasi Firebase. Permintaan font Google dilayani lewat klien uji yang mempercayai sertifikat lingkungan. Konsol mencatat peringatan yang sudah ada untuk data tiruan Admin Dashboard (501).
- Alur GitHub Actions baru diperiksa secara statis saat serah terima. URL publik mengembalikan HTTP 404. Status konfigurasi Pages tidak terlihat dari akun yang dipakai. Pemilik memeriksa **Settings → Pages → Build and deployment → Source** dan memilih **GitHub Actions** jika diperlukan. Situs publik dan perangkat fisik belum diuji.
