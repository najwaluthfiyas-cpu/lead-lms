# T3 — Isi katalog dengan sumber yang bisa dibuka

- **Status:** siap setelah T2, perlu akses web
- **Ukuran:** besar, dipecah menjadi langkah terpisah di bawah. Satu cabang dan satu PR.
- **Bergantung pada:** T2 selesai
- **Cabang:** `t3-isi-contoh`

## Hasil
Di Knowledge Hub, pilih salah satu dari delapan jenis, lihat gambar atau ikon, buka materi lalu klik “Buka sumber”. Explore Learning berisi 12 modul. Diskusi dan notifikasi bisa dibaca dengan profil rekaan.

## Baca dulu
- `docs/KONTEN-CONTOH.md` seluruhnya, termasuk daftar buku dan informasi yang harus dicatat.
- `.agents/skills/cari-sumber-belajar/SKILL.md` untuk pemeriksaan sumber.
- `docs/PRODUK.md` bagian Aturan belajar, Jenis materi dan XP.
- `src/demo/catalog.ts` bagian `moduleItem`, `materials`, `resourceTypes` dan `catalogResponse`.
- `src/components/views/KnowledgeHubView.tsx` bagian `loadReferenceData`, `loadResources`, `loadDetail` dan `detail.resourceUrl`.

## Ubah
| Berkas | Perubahan |
|---|---|
| `docs/SUMBER-CONTOH.md` (buat di T3) | Daftar sumber, pemeriksaan gambar dan rekap jumlah per jenis. |
| `src/demo/catalog.ts` dan berkas baru per jenis di `src/demo/` bila perlu | Kategori, modul, jenis tetap, metadata, daftar dan detail materi. |
| `src/demo/index.ts` dan bila perlu berkas data tambahan di `src/demo/` | Selaraskan Home, profil, diskusi dan notifikasi. |
| `src/components/views/KnowledgeHubView.tsx` | Gunakan gambar opsional, cadangan dan tautan pada tampilan yang ada. |
| `docs/PETA-API.md`, `docs/STATUS.md` dan kartu ini | Catat jawaban baru, jumlah lolos per jenis, titik lanjut dan kekurangan. |

## Langkah
1. Pastikan web bisa dibuka. Jika akses tidak tersedia, catat penghambat dan berhenti. Mulai dari hitungan terakhir di status dan daftar sumber, bukan dari riwayat chat. Buat satu baris per ID berisi jenis, judul asli, URL, hasil buka, tanggal nyata, sumber gambar dan hasil cek gambar. Simpan juga penyedia, bahasa, kategori, level, durasi bila diketahui dan lisensi bila tertulis.
2. Siapkan delapan jenis dengan ID dan slug tetap. Saat ini `resourceTypes` dibuat per baris `materials`. Pisahkan sebelum menambah entri agar 80 materi tidak menghasilkan 80 pilihan. Gunakan `resourceTypeId` untuk jenis dan `contentFormat` untuk bentuk aktual (`article`, `video`, `pdf`, `presentation`). FAQ memakai `article`. Gunakan dua kategori resmi untuk modul dan materi.
3. Kerjakan satu kelompok sampai 10 sumber unik terverifikasi, lalu commit dan push data, daftar sumber dan status sebelum pindah. Urutan kelompok mengikuti tabel `KONTEN-CONTOH.md`. Target per kelompok 5 Soft Skills dan 5 Supporting Technical Skills, minimal 3 berbahasa Indonesia bila tersedia. Catat kendala bila kurang. Mulai e-book dari enam judul Drive dan tiga OpenStax, prioritaskan penerbit, cek edisi, tambah sampai 10. Salinan cadangan tidak dihitung dua kali.
4. Untuk setiap sumber, buka halaman HTTPS resmi dan cek akses gratis serta judul. Buka juga URL gambar resmi dan pastikan isinya gambar yang sesuai. FAQ memakai ikon dan tanya jawab sendiri. Tulis ringkasan sendiri maksimal 160 karakter. Pertahankan penanda “Contoh”. Jangan hitung tujuh judul sementara tanpa sumber. Ganti dan selaraskan rujukan `recommendedResources` di Home.
5. Simpan metadata tambahan dalam data demo bertipe lokal. Petakan ringkasan ke `description` dan penyedia ke `authorSource`. `KnowledgeCatalogItem` tidak memiliki URL atau thumbnail. Gunakan `hasResourceUrl` di daftar, `resourceUrl` pada `KnowledgeResourceDetail` dan perluasan lokal opsional untuk `thumbnailUrl` di daftar. Jangan ubah tipe bersama. Di `catalogResponse` tangani GET `/api/knowledge/resources/{id}` termasuk `?track=false` dengan `{ resource }`, ID tak dikenal mendapat 404. Baca status bookmark terkini dari item yang sama.
6. Tampilkan gambar berukuran tetap dengan teks alternatif, pemuatan malas dan cadangan lokal saat gagal. Sediakan ikon untuk FAQ. Pertahankan `target="_blank"` dan `rel="noopener noreferrer"`. Uji klik “Buka sumber”, filter gabungan, pencarian kosong, simpan dan batal simpan. Jangan memuat pemutar video sebelum diklik.
7. Lengkapi enam modul menjadi **12 total**, enam per kategori. Pakai `moduleItem`, kode unik M01–M12, L1–L4, `sequential`, `guided_flexible`, `hybrid` dan XP 50/100/150 untuk light/standard/extended. Pertahankan keterkaitan modul 1 dan 2 dengan Home. Gunakan satu profil Nara Langit (Contoh) dari `src/demo/index.ts`.
8. Tambah 8 diskusi rekaan sebagai `CommunityPostItem` dan 10 notifikasi sebagai `HomeNotificationItem`. Ikuti jawaban GET di bawah. Samakan jumlah belum dibaca di Home dan kotak masuk. Periksa ID modul terkait. Catat setiap langkah yang lulus di status bersama commit dan push.

| Pemanggil di `src/components/views/` | GET dan bentuk jawaban |
|---|---|
| `LearningCommunityView.tsx` → `loadFeed` | `/api/community/posts` → `{ posts }`. Hormati `feed=latest`, `feed=for_you` dan `saved=true`. |
| `EmployeeViews.tsx` → `loadNotifications` | `/api/employee/notifications` → `{ notifications }` berisi `userId`, `unreadCount`, `items`, `fetchedAt` dan `dataSource`. Gunakan pola demo Home untuk mengganti literal sumber secara lokal. |
| `loadNotifications` yang sama | `/api/reference/notifications` → `{ events }` sesuai `NotificationEventSummary`. |

## Tiru contoh ini
`src/demo/index.ts` → `demoFetch` membungkus profil dan Home. `src/demo/catalog.ts` → `catalogResponse` memisahkan metode, filter dan bookmark. Cocokkan tipe di `src/shared/types.ts` dengan pemanggil, terutama jika baris peta API terulang.

## Jangan
- Jangan menebak tautan, penulis, durasi atau lisensi. Jangan menyalin sampul atau buku ke repo. Ganti sumber bermasalah sebelum menghitungnya.
- Jangan mengimpor data demo ke layar, mengubah server atau kontrak API. T8 mengatur ulang rak, T10 menangani interaksi sosial dan penandaan dibaca.

## Lulus bila
- [ ] Delapan jenis unik × minimal 10 sumber, tanpa URL ganda. Jumlah, tanggal, akses, bahasa, ringkasan dan gambar bisa diaudit di daftar sumber. Semua tautan sudah dibuka.
- [ ] Gambar tampil atau beralih ke cadangan. FAQ terbaca. Detail membuka sumber yang sesuai. Pencarian, filter dan bookmark masih bekerja.
- [ ] Ada 12 modul sesuai pembagian, 8 diskusi, 10 notifikasi dan satu profil rekaan. Angka Home cocok.
- [ ] Uji memuat, isi, kosong dan gagal pada tampilan yang diubah, termasuk pemulihan. Keyboard berfungsi, konsol tanpa galat baru, tidak ada permintaan jaringan API asli.
- [ ] `bun run lint` dan `bun run build` berhasil.
- [ ] Rapi pada lebar 390, 768, dan 1.440 px.
- [ ] Peta API dan status sesuai hasil. Tunjuk T4, sertakan bukti pemeriksaan di PR dan berhenti.

## Catatan pengerja
Belum dimulai. Catat kelompok terakhir, jumlah terverifikasi, kendala dan alasan setiap perbedaan.
