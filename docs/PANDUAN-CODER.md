# Panduan meneruskan LEAD LMS

## Untuk Salwa

1. Buka undangan GitHub dengan akun yang diundang. Klik **Accept invitation**, lalu buka [LEAD LMS](https://github.com/najwaluthfiyas-cpu/lead-lms). Pastikan daftar berkas terlihat.
2. Buka Codex memakai akunmu. Hubungkan GitHub, pilih **najwaluthfiyas-cpu/lead-lms** dan izinkan akses ke proyek ini. Kalau namanya belum muncul, cek akun yang dipilih. Minta pemilik memeriksa izin proyek jika masih tidak terlihat.
3. Buka [daftar pekerjaan yang menunggu](https://github.com/najwaluthfiyas-cpu/lead-lms/pulls). Bila ada pekerjaan yang tinggal disetujui, cek hasilnya dulu lewat langkah 5–6. Bila pengerjaan terputus, biarkan Codex melanjutkan dari simpanan terakhir.
4. Mulai percakapan baru. Di [PROMPT.md](../PROMPT.md), salin **hanya isi kotak “Melanjutkan dari akun ChatGPT lain”**. Tempel dan kirim. AI akan menjelaskan hasil yang akan terlihat dalam tiga baris. Cocokkan dengan bagian **Sekarang** di [STATUS.md](STATUS.md).
5. Buka tautan hasil dari AI. Baca cara mencoba dan lihat bukti pemeriksaannya. Di komputer, minta AI membuka contoh. Bila bekerja lewat browser, minta tangkapan layar untuk ponsel, tablet dan komputer. Untuk perubahan tulisan, klik **Files changed** dan baca berkas yang berubah.
6. Kalau belum sesuai, sebutkan bagian dan hasil yang diinginkan di percakapan yang sama. Bila sudah sesuai dan kamu berwenang menyetujui, klik **Merge pull request** lalu **Confirm merge**. Jika tombol terkunci, sampaikan pesan yang terlihat ke pemilik. Tunggu tanda **Merged** sebelum mulai kartu selanjutnya.
7. Jika harus berganti akun di tengah jalan, kirim **simpan dan berhenti**. Akun penerus mengulangi langkah 3–4. Tidak perlu mengirim percakapan lama atau kata sandi.

## Menyiapkan

### Tentukan posisi kerja sebelum menyentuh kode

- Ambil `main` terbaru dan daftar cabang. Cek status penggabungan di GitHub. Cabang lama yang masih terlihat bisa saja sudah digabung.
- Baca [AGENTS.md](../AGENTS.md), **Sekarang** di [STATUS.md](STATUS.md) dan status di cabang yang lebih baru. PR sudah digabung → mulai dari `main`. Pekerjaan terputus → lanjutkan cabang dan langkah terakhir yang belum lulus. PR aktif menunggu pemeriksaan → jangan membuka PR kembar. Bila PR ditutup tanpa digabung, cek alasannya sebelum meneruskan.
- Buka satu kartu yang ditunjuk status, [keputusan](KEPUTUSAN.md) dan berkas yang diminta kartu. Jika belum ada kartu, lihat bagian tugas terkait di [rencana](RENCANA.md). Jangan menebak urutan dari nomor berkas atau riwayat percakapan.
- Pastikan akses tulis. Sebutkan tugas, hasil dan berkas dalam tiga baris. Gunakan nama cabang di kartu jika mulai baru. Tulis pengerja dan cabangnya di papan. Sampai T4 selesai, satu pengerja pada satu waktu.
- Acuan saat panduan dibuat ialah `main` sesudah PR #1. Urutan sesi mengikuti [antrean](ANTREAN.md) yang ditambahkan sesudah PR itu. Baca aturan umum dan bagian sesi aktif. Tiga kartu pertama ialah [S2 · sisa T2](tugas/T2-komponen.md), [S3 · T4](tugas/T4-navigasi.md) dan [S4 · pratinjau](tugas/S4-pratinjau.md). T3 baru di S10. Jika PR sesi sebelumnya belum digabung, laporkan dan jangan mulai sesi baru.

### Komputer dan Codex cloud

Jalankan dari folder berisi `package.json` dan `bun.lock`. Perintah berikut dicoba di Linux cloud dengan Node v24.24.0 dan Bun 1.5.0. **Windows, macOS dan komputer Salwa belum dicoba.** Gunakan versi yang tersedia jika cocok. Jangan memasang perangkat lunak baru di komputer pemilik tanpa izin.

| Urutan | Perintah | Tanda berhasil di cloud |
|---|---|---|
| 1 | `node --version` dan `bun --version`, jalankan satu per satu | Masing-masing mencetak versinya. |
| 2 | `bun install --frozen-lockfile --ignore-scripts` | Saat uji pertama terpasang 405 paket. Instalasi ulang bisa berbeda. Berkas pengunci tidak berubah. |
| 3 | `bun run lint` | Menjalankan `tsc --noEmit`, selesai tanpa galat tipe. |
| 4 | `bun run build` | Vite mencetak “built” dan menghasilkan `dist/index.html`. |
| 5 | `bun run demo` | Vite menampilkan “demo” dan alamat Local. Biarkan proses berjalan. |

**Di komputer** buka alamat Local yang tercetak, lalu hentikan dengan Ctrl+C setelah selesai. Instal ulang jika dependensi terkunci berubah. Jangan menjalankan server aplikasi untuk melihat demo.

**Di cloud** gunakan langkah 1–2 saat penyiapan dan 3–5 di ruang kerja yang sama. Bila Bun belum ada, gunakan lingkungan yang menyediakannya. Sesi ini memakai salinan sementara dari cache cloud. Perintah penyiapan global di [alur kerja](ALUR-KERJA.md) **belum dicoba** di sesi ini. Buka alamat Local dari browser di lingkungan yang sama. Jika perlu, hentikan proses sebelumnya dan jalankan `bun run demo --host 127.0.0.1`. Cara ini sudah diuji di Chromium. Alamat lokal cloud tidak bisa dikirim sebagai pratinjau publik.

**Hasil awal** tanpa `.env` atau login, Home menampilkan Nara, 100 XP dan pemilih **Demo role** dengan Employee sebagai pilihan awal. Buka Explore Learning (12 modul), lalu Knowledge Hub (80 materi). Ketik “Grafik”, coba filter dan bookmark. Muat ulang menghapus bookmark. Lihat [bukti S10](UJI-S10.md). Periksa jaringan untuk memastikan tidak ada permintaan ke `/api` atau layanan autentikasi. Font eksternal bisa dimuat terpisah.

### Galeri S2

Di samping pilihan peran, klik **Components**. Coba Content → Continue → Reset, Empty → Show example dan Error → Try again. Kembali atau Esc memulihkan fokus. Progres hanya berlaku di galeri. Versi biasa tidak memuatnya.

`src/App.tsx` memuat `ComponentGalleryView` dari `src/components/views/ComponentGalleryView.tsx` saat dialog demo dibuka. Gunakan `ErrorState` di `src/components/ui/feedback.tsx` dengan `onRetry` untuk mencoba lagi. Untuk memeriksa tab, pertahankan `@radix-ui/react-tabs` di `optimizeDeps.include` pada `vite.config.ts`. Tanpa itu pembukaan pertama pernah memicu pemuatan ulang dan “Invalid hook call”.

### Navigasi S3

- Di bawah 1.024 px, lima menu karyawan ada di bawah dan sisanya lewat avatar. Admin memakai menu geser. Pemilih peran dan Komponen ada di bawah bilah atas. Di desktop, Ciutkan mengubah sidebar 256 menjadi 72 px.
- Di `src/App.tsx`, `navigate` menulis satu entri dan `applyLocation` memeriksa izin melalui `resolveAllowedWorkspaceState`. Gunakan `handleRouteChange`, `openResource` dan `openModule`. Jangan menulis riwayat lagi ketika memulihkan alamat.
- Uji `#/explore`, `#/knowledge-hub/1`, `#/community/3` dan `#/explore/module/2`. Tautan lama memakai parameter knowledge atau community yang dibersihkan setelah dibaca. `closeDetail` kembali ke asal atau ke halaman induk jika masuk langsung.
- Di `src/components/layout/`, `MenuSearch.tsx` menerima menu yang sudah disaring oleh `AppShell`. Ctrl+K atau ⌘+K membuka pencarian, panah memilih, Enter membuka dan Esc menutup. `NotificationPanel.tsx` membaca `dashboard.notifications` melalui `authFetch` ketika panel dibuka. Daftar lengkap masih menunggu data demo.
- Sesudah pemilik menyetujui tampilan dan PR S3 digabung, lanjut [S4](tugas/S4-pratinjau.md), [S5](tugas/S5-riset.md) dan [S6](tugas/S6-riset.md).

### Pratinjau S4

1. Dari folder proyek, jalankan `bun run build --mode demo --base=/lead-lms/`.
2. Jalankan `bun run preview --host 127.0.0.1 --base=/lead-lms/` dan buka alamat Local dengan akhiran `/lead-lms/`. Home memuat gambar utama dan pemilih **Demo role**. Coba Explore Learning lalu muat ulang `#/explore`.
3. Untuk penerbitan, pemilik membuka **Settings → Pages → Build and deployment → Source** dan memilih **GitHub Actions**. Sesudah PR digabung, cek proses di **Actions**, lalu buka [demo LEAD LMS](https://najwaluthfiyas-cpu.github.io/lead-lms/).

`vite.config.ts` menambahkan `noindex` dan ikon tab pada HTML contoh. Impor gambar mengikuti alamat dasar Vite. `authFetch` membaca data rekaan dari `src/demo/` di mode ini.

### Riset S5–S8 dan serah terima

- Hanya repo kerja ini yang boleh diubah. Gunakan GitHub Search API publik (`is:public archived:false fork:false`) untuk bintang, SPDX, tanggal push, dan ukuran; simpan kode pencarian per baris. Bila koneksi GitHub tidak menampilkan metadata lengkap, baca API publik tanpa menebak.
- Jika push shell Codex meminta autentikasi tetapi akun kolaborator memiliki akses tulis melalui koneksi GitHub yang benar, pengatur antrean bisa meneruskan cabang yang sama melalui koneksi tersebut setelah pemilik mengizinkan. Cek kepala cabang sebelum setiap commit; jangan membuat cabang/PR kembar.
- Validasi semua baris dan cocokkan 10 sampel acak dengan API repo asli. Lanjut [S6](tugas/S6-riset.md), [S7](sesi/A-tampilan.md#s7), dan [S8](sesi/A-tampilan.md#s8) hanya berurutan menurut PETA-SESI. Jangan memasang atau menjalankan kandidat riset sebelum persetujuan M1.
- Di [katalog](riset/katalog.csv), filter kelas F2 lalu baca catatan. Misalnya `k` pada F2k menunjukkan [pencarian](riset/STATUS.md#s6-r2-dan-r3), sedangkan F2d setelah titik koma berarti uji browser. Hitung satu repo hanya sekali.
- Buka [indeks S7](riset/PILIHAN.md#cari-berdasarkan-kebutuhan) dan cek gerbang sebelum melihat skor. Bedakan rilis dari push, serta lisensi dokumen dari lisensi repo. Contohnya, spesifikasi Agent Skills memakai CC BY 4.0 sedangkan kodenya Apache-2.0.
- Untuk S8 buka [daftar bernomor](riset/USULAN-M1.md). [Kerangka](riset/KERANGKA.md) dan [draf](riset/SKILL-USULAN.md) belum memberi izin pemasangan. Periksa catatan M1 di [OTOMASI](OTOMASI.md#jawaban-titik-manusia) sebelum S9. Ikuti PETA-SESI dan satu cabang aktif meski panduan lama menyebut pekerjaan paralel.

## Peta kode

| Buka | Untuk apa |
|---|---|
| `index.html`, `src/main.tsx`, `src/index.css` | Permintaan font, pemasangan React dan token tampilan. |
| `src/App.tsx` → `App` | Profil, mode contoh, ruang kerja, pilihan halaman dan detail. `renderContent` menentukan tampilan. |
| `src/components/layout/AppShell.tsx` → `AppShell` | Daftar menu, sidebar, pilihan peran, profil dan menu ponsel. |
| `src/components/views/EmployeeHomeView.tsx` | Home, target dan pencapaian. Pilihan Peserta di `App.tsx` hanya ada di Home mode contoh. |
| `src/components/views/EmployeeViews.tsx` | Notifikasi peserta. |
| `src/components/views/MyLearningView.tsx` dan `ProfileView.tsx` | Pakai `dashboardFor` bersama Home. Jangan hitung XP dari nilai terakhir. Jangan PATCH profil untuk menyimpan minat karena server mengosongkan kolom kerja yang tak dikirim. |
| `src/components/views/KnowledgeHubView.tsx` dan `src/components/views/LearningCommunityView.tsx` | Katalog materi, detail, bookmark dan diskusi. |
| `src/components/ui/` dan `src/lib/utils.ts` | Komponen bersama dan `cn` untuk menggabungkan kelas. |
| `src/lib/firebase.ts` → `authFetch` | Jalur data halaman. Mode demo mengimpor penjawab secara dinamis. Mode biasa memakai akun dan token. |
| `src/demo/index.ts` → `demoFetch`, `src/demo/catalog.ts` → `catalogResponse` | Profil dan Home, lalu katalog, filter dan bookmark dalam memori. |
| `src/shared/types.ts` dan [peta API](PETA-API.md) | Bentuk data dan petunjuk lokasi. Cocokkan lagi dengan pemanggil serta `server.ts` yang hanya dibaca. |

Tahap A hanya front end. Jangan mengubah `server.ts`, `src/db/`, `src/middleware/` atau `drizzle/`. Pertahankan kontrak API, login, struktur folder, palet dan paket. Jangan sertakan rahasia, identitas karyawan atau data perusahaan asli. Gunakan profil rekaan bertanda “Contoh”.

## Resep

### 1. Menambah halaman

Contoh nyata — `ExploreLearningView` di `src/components/views/ExploreLearningView.tsx` dan `case 'explore'` di `src/App.tsx`.

1. Periksa dulu apakah tampilan sudah ada. Pakai komponen di `src/components/views/` dan teruskan aksi melalui properti seperti `onOpenModule`.
2. Untuk tujuan menu permanen, cocokkan `EmployeeRoute` atau `AdminRoute` dan daftar menu di `AppShell.tsx` dengan daftar izin di `src/shared/types.ts`. Jangan memperluas hak pengguna. Untuk pajangan khusus demo ikuti T2, tanpa rute umum.
3. Sambungkan ke `handleRouteChange` dan `renderContent` di `App`. Uji halaman dari menu, keyboard, peran yang diizinkan dan empat keadaan tampilan.

### 2. Menambah data contoh

Contoh nyata — `moduleItem` di `src/demo/catalog.ts` membentuk `CatalogModuleItem`. Dalam contoh Sedang belajar, modul 1 berjalan 50% dan modul 3 selesai. `moduleDetail` di `src/demo/lessons.ts` menyediakan tahap M01 dan M02. S13 bisa membaca `practice` untuk empat jenis latihan. Jangan mengirim kunci dalam respons detail.

1. Tambah ID unik di daftar `modules`. Gunakan kategori yang tersedia serta nilai level, tier dan cara belajar dari `src/shared/types.ts`. Periksa kode modul setelah ID dua digit.
2. `learningRecord` di `src/demo/index.ts` menghitung Home dan Profile dari progres katalog. Setelah mengubah modul, cocokkan ketiga pilihan Peserta dengan `bun src/demo/check.ts` dan [uji ulang Home](UJI-S11.md).
3. Cari judul di Explore dan gabungkan filter. Pastikan hasil hilang untuk kombinasi yang tidak cocok dan kembali saat filter dibersihkan.

### 3. Menambah jawaban API tiruan

Contoh nyata — Efek pemuatan katalog di dalam `ExploreLearningView` membaca `data.modules`. `catalogResponse` di `src/demo/catalog.ts` mengembalikan objek dengan properti `modules` untuk GET `/api/learning/modules`.

1. Cari `authFetch` di halaman. Catat metode, alamat, parameter, nama properti yang dibaca dan jenis datanya. Cek juga deklarasi rute di `server.ts`.
2. Di `demoFetch` cocokkan metode dan `url.pathname`. Untuk katalog lanjutkan pola `catalogResponse`. Parameter pencarian ada di `searchParams`. Kembalikan pembungkus yang sama dengan server. Untuk ID tidak dikenal, tiru balasan 404 pada bookmark.
3. Pertahankan jalur 501 untuk alamat lain. Uji dari halaman, termasuk kondisi gagal. Perbarui [peta API](PETA-API.md). Contoh baris yang perlu dicek langsung ialah `loadReferenceData` di Knowledge Hub yang memanggil `/api/knowledge/topics` sebagai permintaan ketiga.

### 4. Membuat komponen

Contoh nyata — `Button` di `src/components/ui/button.tsx` menggabungkan `buttonVariants` dan `cn`. `EmptyState` di `src/components/ui/feedback.tsx` menerima ikon, judul, deskripsi dan aksi.

1. Cek apakah varian yang ada cukup. Gunakan properti bertipe, `class-variance-authority` untuk varian dan ikon `lucide-react`. Pertahankan fokus keyboard dan perilaku nonaktif.
2. Taruh komponen lintas halaman di `ui/`. Beri nama PascalCase, fungsi camelCase, tanpa `any` baru. Batasi berkas baru sekitar 300 baris. Uji dengan teks panjang dan tanpa aksi opsional.

### 5. Memakai warna

Contoh nyata — `Button` memakai `bg-primary` dan `hover:bg-accent`. `Progress` di `src/components/ui/progress.tsx` memakai `bg-brand-blue` untuk `tone="blue"`.

1. Lihat `:root` dan `@theme inline` di `src/index.css`. Gunakan `bg-card`, `text-foreground`, `text-muted-foreground` dan `border-border`. Navy untuk aksi utama, biru untuk interaksi, merah hanya sebagai penekanan.
2. Cek kontras teks minimal 4,5:1. Nyatakan status juga dengan teks atau ikon. Nama lama `orange` di `Progress` sudah memetakan ke `bg-primary`.

### 6. Menambah tautan belajar

Contoh nyata — `KnowledgeHubView` di `src/components/views/KnowledgeHubView.tsx`. `loadDetail` membaca `json.resource`. Tautan “Open Resource” memakai `detail.resourceUrl`. Data berasal dari `sources` di `src/demo/sources.ts`. Periksa tanggal dan ID terhadap [daftar sumber](SUMBER-CONTOH.md) dengan `bun src/demo/check.ts`.

1. Ikuti [aturan sumber](KONTEN-CONTOH.md). Buka halaman resmi HTTPS dan gambarnya, cek akses gratis dan judul. Catat hasil, tanggal serta sumber gambar di daftar sumber yang dibuat pada T3. Gunakan ringkasan sendiri.
2. Bedakan penanda `hasResourceUrl` pada daftar dari `resourceUrl` yang benar-benar dibuka di detail. Sediakan jawaban detail sesuai resep 3. Uji sumber dari tombol, bukan hanya dengan menyalin alamatnya.
3. Tautan luar memakai `target="_blank"` dan `rel="noopener noreferrer"`. Gambar punya `alt`, ukuran tetap, pemuatan malas dan cadangan. Video YouTube baru dimuat setelah klik dari `www.youtube-nocookie.com`.

## Standar hasil

| Benar, bisa dilihat di repo | Salah jika diterapkan |
|---|---|
| `loadResources` membaca `json.resources`, `loadDetail` membaca `json.resource`. | Mengembalikan array langsung atau menyamakan nama daftar dan detail. |
| `Button` varian utama memakai `hover:bg-accent`. | Meniru warna mentah `hover:bg-[#2563eb]` yang sudah dihapus dari varian biru. |
| `handleToggleBookmark` memanggil `authFetch` dengan POST atau DELETE. | Mengubah daftar demo langsung dari komponen sehingga mode biasa terlewati. |

### Sebelum membuka pull request

- [ ] Ikuti [gaya kode](GAYA-KODE.md), [desain](DESAIN.md) dan semua kotak lulus di kartu. Periksa perubahan agar hanya berkas terkait yang ikut.
- [ ] Setiap bagian yang lulus lint, ubah **Sekarang** dalam commit yang sama, lalu push ke cabang tugas. Catat langkah terakhir, cabang, masalah dan tindakan berikutnya. Jangan push ke `main` atau memaksa push.
- [ ] Jalankan lint dan build di atas. Ikuti [pemeriksaan tampilan](../.agents/skills/periksa-tampilan/SKILL.md) untuk perubahan layar. Periksa 390, 768 dan 1.440 px, tanpa geser horizontal, teks terpotong atau galat konsol.
- [ ] Coba memuat, berisi, kosong dengan ajakan dan gagal dengan “Coba lagi”. Periksa keyboard, fokus, Esc, gambar gagal dan area sentuh minimal 44 px.
- [ ] Perbarui papan, catatan kartu serta panduan yang berubah. Pastikan tersedia tiga kartu berikutnya sesuai [standar serah terima](SERAH-TERIMA.md). Tulis **BELUM DITULIS** bila ada yang tertunda.
- [ ] Satu sesi, satu kartu, satu cabang, satu PR ke `main`. Cantumkan cara mencoba, perintah, bukti hasil dan yang belum diuji. Berhenti setelah membuka PR. Minta persetujuan tampilan sesudah T4 sebelum lanjut ke S4.

## Galat yang pernah muncul

| Pesan atau gejala | Penyebab dan tindakan |
|---|---|
| `npm install` gagal karena versi `esbuild` dan Vite 8 bentrok | Dicatat di [Fakta](FAKTA.md). Teks lengkap tidak tersimpan. Gunakan perintah instalasi Bun di atas dan pertahankan `bun.lock`. |
| “Blocked 3 postinstalls” | Skrip pascainstalasi dibatasi. Lint, build dan demo tetap berhasil di cloud. Jangan mengizinkan skrip tambahan hanya untuk menghilangkan pesan. |
| “Some chunks are larger than 500 kB after minification” | JavaScript utama 784,95 kB pada uji awal. Build berhasil. Catat peringatan, jangan mengganti batas untuk menyembunyikannya. |
| `net::ERR_CONNECTION_REFUSED` saat membuka Local | Browser tidak menjangkau proses di alamat itu. Jalankan Vite dan browser di lingkungan yang sama dengan perintah host 127.0.0.1 di atas. Ikuti port yang tercetak. |
| 501 “Data contoh untuk bagian ini belum dibuat” | `demoFetch` tidak menemukan jawaban. Catat metode dan alamat dari konsol. Tambah jawaban hanya jika termasuk kartu. |
| 404 “Materi tidak ditemukan” | `catalogResponse` tidak menemukan ID bookmark. Cocokkan ID dari daftar dan alamat. Ini jalur galat yang tersedia di kode. |

## Bila macet

1. Simpan pesan persis, lokasi dan langkah pemicu. Periksa pemanggil, perbaiki penyebab yang jelas lalu ulangi pemeriksaan yang gagal. Setelah dua kegagalan dengan sebab sama, berhenti di bagian itu dan laporkan.
2. Jika kartu berbeda dari kode, tandai selisih di Catatan pengerja. Lanjutkan bagian independen yang jelas. Jika perlu mengubah server, paket, akun, biaya atau izin, hentikan pekerjaan yang bergantung padanya. T3 tanpa web harus berhenti. Jangan mengarang sumber.
3. Laporkan cabang, commit terakhir yang sudah di-push, hasil yang terlihat, perintah dan pesan galat, yang belum diuji serta satu langkah berikutnya. Tulis ide baru di bagian Usulan pada [keputusan](KEPUTUSAN.md).
4. Saat menerima **simpan dan berhenti**, hentikan tambahan fitur. Push pekerjaan yang ada, perbarui status, sediakan satu kartu berikutnya lalu perbarui panduan sesuai waktu yang tersisa. Sebutkan bagian yang belum selesai secara jujur.

### Galeri teknik S9

- Pada Mode contoh pilih **Techniques** di samping **Components**, lalu pilih contoh dan coba **Reduce motion**. [Hasil dan cara membatalkan](riset/UJI-S9.md).
- `TechniqueGallery` di `src/components/techniques/TechniqueGallery.tsx` membaca berkas `*.example.tsx` dan katalog lewat authFetch. Tangani nama kategori kosong sebelum membuat pilihan.
- Saat menguji Explore di S12, perlambat respons pencarian pertama supaya urutan hasil benar-benar diuji.
- S12 · Uji Kembali lewat tombol, browser dan Ctrl+K dari detail. Cocokkan fokus dan posisi setelah hasil tampil. [Langkah dan contoh URL](UJI-S12.md).

### Ruang belajar S13
- Pilih Learner → New → Start learning. [Ulangi dua alur](UJI-S13.md). Jalankan `node --import tsx --test src/demo/room.test.mjs src/lib/exploreUrl.test.mjs` untuk memeriksa akses, nilai, XP dan URL.
- Hitung dari tahap yang selesai di `src/demo/progress.ts`. Persentase saja tidak menunjukkan tahap mana yang dilewati. Simulasikan juga balasan yang hilang setelah jawaban dicatat.

### S16 · Community dan notifikasi
- Saat menguji ulang, putus respons setelah demo menyimpan kiriman. Pertahankan kunci untuk draf yang sama dan buat kunci baru setelah sukses. Periksa minat, Saved dan status dibaca setelah berganti peserta. [Alur, perintah dan batas](UJI-S16.md).

### S17 · Tutor
- Uji Esc segera sesudah membuka dialog di detail Knowledge Hub dan setelah fokus stabil. Jaga dialog induk tetap terbuka. Pemutar demo berada di StudyRoom. Lihat [UJI-S17](UJI-S17.md).


### S18 · Admin demo
- Uji alamat dari Employee sebelum memilih peran staf. Muat ulang selalu kembali ke Employee. Gunakan [langkah uji](UJI-S18.md) untuk memeriksa menu, riwayat dan jawaban demo secara terpisah. Di demo, `#/employee-registry` hanya untuk Learning Academy. Coba Import CSV → Use sample CSV → Preview rows. Pindah ke System Admin tanpa memuat ulang untuk memeriksa Pending di User Management. Pakai hanya data rekaan berlabel Contoh dan `@example.invalid`.
- Periksa juga lebar teks setiap tombol dialog pada 320 px. Aturan ukuran untuk tombol Close bisa memotong label aksi lain meski lebar halaman tetap benar.

### S19 · Navigasi dan beban awal
- Sentuh Home dan My Learning saat pesan Resource saved masih terlihat. Posisi bawah pesan harus di atas menu, termasuk pada 320 px.
- Uji satu hasil build yang tetap. Jumlahkan gzip semua skrip yang diminta saat login atau Home terbuka, termasuk impor dinamis.

### S20 · Database uji
- Ikuti [uji terisolasi](UJI-S20.md) dengan PostgreSQL 16. Jalur pemasangan memakai `bun run db:migrate` lalu `bun run db:seed`. Batasi `db:push` ke database pembanding kosong. Verifikasi katalog sebelum mencatat migrasi, termasuk saat SQL memakai IF NOT EXISTS.
- Gunakan `createApp` untuk uji HTTP dan berikan pemeriksa token melalui parameter kode saja. Uji kembali jalur normal `bun run start`. Jangan mengandalkan urutan pemanggilan dotenv setelah impor pool.

### S21 · Akses
- Baca [bukti S21](UJI-S21.md). Pengujian memakai identitas rekaan per aplikasi. Jangan hubungkan formulir ke penyedia asli. Token yang diperbarui tidak membuktikan sesi baru. Pakai waktu autentikasi dan bukti server.
- Pertahankan skema S20 untuk pembanding lama. Konfigurasi Drizzle saat ini juga memuat `password-schema.ts`. Jangan mengisi penanda kata sandi untuk Google lama.

S22 · Gunakan [urutan kunci bersama](../src/db/people-lock.ts) sebelum memeriksa ulang pelaku dan target pada transaksi perubahan hak akses, termasuk CLI. Pratinjau impor bisa kedaluwarsa. Ulangi validasi pilihan di server dalam transaksi yang menyimpan.

S23 · Tambahkan setiap metode dan pola alamat ke [daftar izin](API-S23.md). Uji pembacaan yang juga menulis dan pembatasan lintas proses. Jalankan [regresi](UJI-S23.md) dengan isolasi per berkas agar peran dan progres demo tidak terbawa.

S24 · Kunci baris progres sebelum membaca tahap yang sudah selesai. Gunakan transaksi yang sama sampai penyelesaian dan XP. Uji [kegagalan penulisan terakhir](../tests/responses.mjs) serta balasan hilang setelah commit.
Jalankan build biasa terakhir dan biarkan `dist` tetap selama tes server. Pisahkan proses Chromium dari tes startup dengan batas waktu singkat.

### S25
Bandingkan tujuan minggu ini dengan sel terakhir, karena streak minggu sebelumnya masih bisa aktif. Uji peralihan WIB lintas tahun. Saat menguji startup dengan batas lima detik, jalankan sendiri tanpa membangun ulang dist atau membuka Chromium bersamaan.
Periksa konfigurasi produksi sebelum memuat database dan SDK. [Tes urutan startup](../tests/early-config.mjs) melengkapi batas lima detik. Catat sinyal dan kode galat saat status proses null.

### S26 · Penyunting modul
- Gunakan [API S26](PETA-API.md#s26--penyunting-modul) dan [uji](UJI-S26.md). Pertahankan ID dan stageKey saat menyusun ulang. Baca draf untuk editor dan tabel terbit untuk peserta. Jangan kirim konfigurasi mentah ke peserta.
- Periksa revisi, syarat terbit dan hak di transaksi server. Pisahkan aturan aktif dari draf dan simpan bukti peran saat publikasi. Jangan pakai nomor urut sebagai kunci bonus.

### S27 · Alur peserta
- Jalankan [percobaan lokal](PORTABILITAS.md#s27--percobaan-di-satu-komputer) terpisah dari regresi. Tunggu PostgreSQL lewat TCP dan uji koneksi sebelum menjalankan tes. Pertahankan batas startup lima detik.
- [RoomDraft](../src/lib/roomDraft.ts) hanya di memori. Uji 401 dengan pemilik yang sama dan berbeda. Bandingkan penerimaan ulang dengan transaksi di server memakai [kontrak bersama](../tests/learning-contract.mjs).
- Periksa graf dan keluaran produksi dengan `node tests/production.mjs`. Nama potongan hasil build dapat berubah.

S28 · Jalankan build biasa sebelum uji produksi. Pertahankan sidik jari skema lama saat membuat fixture db:push kosong. Pisahkan jendela pengujian konten setelah matriks akses pada database Sample saja.
