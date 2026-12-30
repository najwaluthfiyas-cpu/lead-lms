# S3 · T4 — Pindah halaman, cari menu dan kembali tanpa kehilangan posisi

- **Status:** menunggu pemeriksaan pemilik
- **Ukuran:** besar, pecah menjadi empat bagian di bawah, satu PR
- **Bergantung pada:** S2 (T2). Pakai ringkasan Home yang sudah ada untuk notifikasi. T3 baru di S10.
- **Cabang:** `t4-navigasi`

## Hasil
Buka Explore Learning, salin alamatnya, muat ulang dan tetap berada di Explore. Cari menu lewat Ctrl+K atau ⌘+K, buka notifikasi dari lonceng dan gunakan lima menu bawah di ponsel.

## Baca dulu
- `docs/DESAIN.md` bagian Token, Kerangka menu, Notifikasi dan Tulisan di layar.
- `src/components/layout/AppShell.tsx` bagian `AppRoute`, kedua daftar menu, `navItems`, `handleNavClick` dan `renderSidebarContent`.
- `src/App.tsx` bagian `resolveAllowedWorkspaceState`, `fetchBackendProfile`, `handleRouteChange`, `handleWorkspaceChange` dan `renderContent`.
- `src/shared/types.ts` bagian `EMPLOYEE_WORKSPACE_ROUTES`, `ADMIN_WORKSPACE_ROUTES`, `SYSTEM_ADMIN_ONLY_ROUTES` dan `EmployeeHomeDashboardData`.
- `src/components/views/EmployeeViews.tsx` bagian `EmployeeHomeView`, khususnya pembacaan `/api/employee/home-dashboard`.

## Ubah
| Berkas | Perubahan |
|---|---|
| `src/App.tsx` | Selaraskan alamat, riwayat, halaman aktif, pemilih peran dan detail yang sedang dibuka. |
| `src/components/layout/AppShell.tsx` | Rapikan sidebar, bilah atas, profil dan menu bawah. Gunakan lagi daftar menu yang sudah disaring. |
| `src/components/layout/` | Buat bagian pencarian dan panel notifikasi terpisah bila perlu. |
| `src/components/views/EmployeeViews.tsx` | Hanya bila perlu memisahkan pembacaan ringkasan Home agar bisa dipakai ulang tanpa menyalin seluruh halaman. |
| `docs/STATUS.md` dan kartu ini | Catat hasil per bagian, cara menguji, keterbatasan dan titik persetujuan pemilik. |

## Langkah
Commit dan push tiap bagian yang lulus bersama bagian Sekarang di status.

### 1. Alamat dan riwayat
1. Gunakan ID `AppRoute` yang sudah ada untuk alamat `#/<id>`, misalnya `#/home`, `#/explore`, `#/knowledge-hub` dan `#/admin-dashboard`. Turunkan ruang kerja dari rute. Perlakukan `profile` sebagai halaman bersama. Jangan menerima sembarang teks sebagai rute.
2. Setelah profil tersedia, hormati tautan lama `?knowledge=<id>` dan `?community=<id>` dengan ID bulat positif serta izin yang sesuai. Normalisasi sekali, lalu bersihkan parameter yang sudah dipakai agar tidak membajak muat ulang berikutnya. Sediakan alamat dengan ID untuk detail yang dapat dibuka, termasuk modul, dan pulihkan ID saat kembali. Pertahankan perilaku menutup detail ke tampilan asal.
3. Untuk alamat biasa, dahulukan hash sah yang diizinkan, lalu pola bawaan saat ini untuk alamat kosong (preferensi sesi di mode biasa, Home di demo). Jika tidak sah atau dilarang, pakai tujuan aman dari `resolveAllowedWorkspaceState`. Jangan melonggarkan pemeriksaan hak akses, termasuk saat memakai tombol Kembali.
4. Gunakan satu jalur untuk perubahan dari menu, profil, tombol dalam halaman dan pemilih peran. Contoh pola tanpa paket baru — tulis hash saat tujuan berubah, dengarkan `hashchange` untuk memulihkan tampilan tanpa menulis ulang riwayat. Bersihkan pendengar saat komponen dilepas. Perbaikan alamat awal memakai `replaceState` dan terapkan tampilan saat itu juga. Hindari entri ganda.

### 2. Kerangka menu
1. Pertahankan `sidebarCollapsed`, petunjuk ikon dan ambang `lg`. Ubah lebar desktop 272/76 menjadi 256/72 px. Kelompokkan menu belajar dan akun, pertahankan kelompok admin. Latar putih, menu aktif biru tua, isi maksimal 1.280 px. Tampilkan judul aktif, pemicu “Cari menu”, lonceng untuk karyawan dan profil di atas.
2. Di bawah `lg` untuk karyawan, tampilkan Home, Explore, Knowledge, Community dan My Learning di bawah. Hubungkan berurutan ke `home`, `explore`, `knowledge-hub`, `community` dan `my-learning`. Sediakan sisa menu lewat profil. Pertahankan akses admin melalui menu geser. Sisakan ruang di bawah isi dan pindahkan kontrol demo agar tidak menutupi tombol.
3. Pakai sasaran minimal 44 × 44 px, fokus terlihat, nama aksesibel untuk ikon, `aria-current` pada tujuan aktif dan gerak 150–200 ms yang mengikuti preferensi pengurangan gerak.

### 3. Pencarian cepat
1. Buka dialog “Cari menu” dari tombol atau Ctrl+K/⌘+K. Fokus langsung di masukan. Filter label `navItems` tanpa membedakan kapital. Gunakan daftar yang telah disaring peran agar menu terlarang tidak muncul.
2. Panah memilih hasil, Enter membuka lewat `handleNavClick` dan Esc menutup serta mengembalikan fokus. Tampilkan “Menu tidak ditemukan” dan aksi “Hapus pencarian” untuk hasil kosong. Hindari membuka dua dialog sekaligus.

### 4. Panel notifikasi
1. Gunakan dialog geser berjudul “Notifikasi”. Gunakan `authFetch` untuk GET `/api/employee/home-dashboard`. Baca `dashboard.notifications.items` dan `dashboard.notifications.unreadCount` dari jawaban yang sama dengan Home. Di `src/demo/index.ts`, `demoFetch` sudah memberikan satu notifikasi “Contoh Modul Baru” yang belum dibaca. Jangan bergantung pada `/api/employee/notifications` yang masih 501. Pakai waktu relatif dari `createdAt` dan penanda belum dibaca selain warna.
2. Sediakan tab “Semua” dan “Belum dibaca”, aksi “Buka modul” untuk item dengan `relatedModuleId` lewat jalur pembukaan modul yang ada, kerangka memuat, “Belum ada notifikasi” dan “Coba lagi” saat gagal. Tutup lewat Esc, kembalikan fokus ke lonceng. Uji respons kosong dan gagal secara lokal tanpa mengubah data bawaan.

## Tiru contoh ini
`src/components/layout/AppShell.tsx` → `AppShell` sudah menyaring `navItems` dan menutup menu lewat `handleNavClick`. `src/App.tsx` → `resolveAllowedWorkspaceState` sudah memeriksa izin. Gunakan `Dialog` dan `DialogContent` dari `src/components/ui/dialog.tsx` untuk fokus dan Esc.

## Jangan
- Jangan memasang router, mengubah server atau menambah hak akses. `user-management` dan `system-settings` tetap khusus System Admin.
- Jangan mengganti seluruh halaman tujuan. Jika data demo masih 501, pastikan pesan terlihat dan pengguna bisa kembali. Penandaan dibaca masuk T10.
- Jangan memasang pratinjau daring atau mulai T5 sebelum persetujuan pemilik.

## Lulus bila
- [x] Semua menu yang diizinkan bisa dibuka dengan tetikus dan keyboard. Sidebar 256/72 px, menu bawah tepat lima, profil dan admin tetap terjangkau.
- [x] Home → Explore → Knowledge → Kembali → Maju → muat ulang berakhir di Knowledge. Tempel `#/explore` di tab baru membuka Explore. Tautan lama, detail, ganti peran dan rute tidak sah sudah diuji.
- [x] Uji batas peran juga dengan profil uji lokal tanpa `system_admin`. Kedua rute khusus terlindungi lewat menu, pencarian dan alamat langsung. Pulihkan profil demo sesudah uji.
- [x] Kedua pintasan, hasil kosong, Esc, fokus dan empat keadaan panel bekerja. Jumlah belum dibaca sesuai data. Tidak ada galat konsol baru.
- [x] `bun run lint` dan `bun run build` berhasil.
- [x] Rapi pada lebar 390, 768, dan 1.440 px. Tidak ada isi tertutup atau geser horizontal.
- [x] Perbarui status dan lampirkan bukti di PR. Bila alat tersedia, tampilkan tiga tangkapan layar (390, 768 dan 1.440 px) di laporan tanpa menyimpannya di repo. Berhenti dan minta persetujuan tampilan sebelum S4 (pratinjau).

## Catatan pengerja
- PR #3 sudah digabung. Empat bagian S3 selesai di `t4-navigasi`. Daftar uji dan batasannya ada di STATUS.md.
- Detail Knowledge Hub dan Community mengikuti alamat dari App agar tombol browser memulihkan ID. Tombol kembali di ModulePlayerView kini netral karena asalnya bisa Home atau lonceng. System Settings melewati authFetch saat demo agar tidak membaca HTML Vite sebagai data kesehatan server.
- Contoh uji meliputi `#/explore`, `#/knowledge-hub/1`, `#/community/3`, `#/explore/module/2`, `?knowledge=1`, `?community=3` dan rute tidak sah. Profil sementara employee + learning_academy tidak dapat mengakses user-management atau system-settings melalui alamat, menu dan pencarian.
- Tangkapan layar dilampirkan di laporan di luar repo. Minta persetujuan tampilan sebelum S4.
