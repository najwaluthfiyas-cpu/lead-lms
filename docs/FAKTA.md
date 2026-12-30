# Fakta

Diperiksa 30 Desember 2026 dari kode cabang `main`. Yang bertanda *dugaan* belum dibuktikan.

## Kode
- `bun install --frozen-lockfile` berhasil. `npm install` gagal karena bentrok versi `esbuild` dengan Vite 8.
- `tsc --noEmit` dan `vite build` berhasil. Berkas JavaScript utamanya 785 kB sebelum kompresi, jadi nanti perlu dipecah per halaman. Tampilan di browser, login, database, dan Gemini belum diuji.
- Navigasi memakai state di `src/App.tsx`, bukan URL. Akibatnya halaman tidak bisa dibagikan lewat tautan.
- Hampir semua halaman mengambil data lewat `authFetch` di `src/lib/firebase.ts`. Ini satu pintu yang bisa dialihkan ke data contoh.
- `src/index.css` masih menjadikan oranye `#f97316` sebagai warna utama, padahal palet yang disetujui biru tua. Warna biru tua ditulis langsung di banyak komponen.
- `src/data/demoData.ts` memuat kategori lama yang tidak sesuai dua kategori resmi.
- Halaman admin untuk evaluasi, pemantauan, dan analitik baru berupa pengganti sementara.
- Sebagian gambar dipanggil dengan alamat `/src/assets/...`. Alamat ini rusak bila situs dipasang di subfolder.

## Pekerjaan tahap B (jangan dikerjakan sekarang)
1. Batasi siapa yang otomatis menjadi karyawan saat pertama masuk.
2. Lengkapi migrasi: ada 35 tabel di skema, baru 18 yang dibuat oleh migrasi.
3. Tambah dan nonaktifkan karyawan dari halaman admin.
4. Kunci departemen dan jabatan agar tidak diubah sendiri oleh karyawan.
5. Simpan isi jawaban aktivitas, bukan hanya tanda sudah dijawab.
6. Hitung level dari XP, dan jangan menambah streak dari evaluasi yang gagal.
7. Batasi pemakaian AI per pengguna.
8. Jalankan server dalam mode produksi dan tambah tes otomatis.

## Sumber resmi
- Codex membaca `AGENTS.md` untuk perintah proyek, dan lingkungan cloud mematikan internet saat AI bekerja kecuali dinyalakan: [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environment)
- Skill proyek disimpan di `.agents/skills`, wajib punya `name` dan `description`: [Build skills](https://learn.chatgpt.com/docs/build-skills)
- Koneksi GitHub di ChatGPT biasa hanya bisa membaca. Untuk mengubah dan push, pakai Codex: [Connecting GitHub to ChatGPT](https://help.openai.com/en/articles/11145903/)
- Kuota ChatGPT dan Codex dipakai bersama. Sisa kuota terlihat di Settings, Usage. Jendela 5 jam berlaku untuk Plus dan Business Standard, sedangkan Pro hanya batas mingguan: [Shared usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits)
- Tiap orang memakai koneksi GitHub-nya sendiri: [Using Codex Cloud](https://help.openai.com/en/articles/20001545)
- Kolaborator repo pribadi bisa pull, push, dan menggabungkan pull request, tetapi pengaturan, visibilitas, dan undangan tetap milik pemilik: [GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository)
