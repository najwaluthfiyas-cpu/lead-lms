# LEAD LMS

Aplikasi belajar internal untuk karyawan: menemukan materi, belajar bertahap (L1 sampai L4), berdiskusi, bertanya ke AI, dan melihat perkembangan diri.

**Tahap sekarang: tampilan (front end) dengan data contoh.** Login, database, dan AI sungguhan dikerjakan sesudahnya.

## Mulai dari sini
| Anda | Baca |
|---|---|
| AI (ChatGPT/Codex) | `AGENTS.md`, lalu ikuti urutan bacanya |
| Orang | `docs/ALUR-KERJA.md` untuk cara menghubungkan akun dan bekerja berdua, `PROMPT.md` untuk teks siap tempel |
| Ingin tahu sudah sampai mana | `docs/STATUS.md` |

## Isi dokumen
- `docs/STATUS.md`: ingatan proyek. Yang sudah, sedang, dan akan dikerjakan.
- `docs/RENCANA.md`: urutan tugas T0 sampai T12 beserta kriteria lulus.
- `docs/SESI-1.md`: langkah rinci sesi pertama.
- `docs/PRODUK.md`: fitur dan aturan bisnis.
- `docs/DESAIN.md`: warna, tata letak, dan pola tiap halaman dari 42 gambar referensi.
- `docs/GAYA-KODE.md`: cara menulis kode di proyek ini.
- `docs/KONTEN-CONTOH.md`: daftar isi contoh, tautan e-book, dan aturan thumbnail.
- `docs/KEPUTUSAN.md`: pilihan yang sudah dikunci dan yang masih menunggu jawaban.
- `docs/FAKTA.md`: hasil pemeriksaan kode dan sumber resmi.
- `docs/arsip/`: dokumen lama. Hanya untuk rujukan sejarah.

## Menjalankan di komputer
Perlu [Bun](https://bun.sh). `npm install` gagal pada proyek ini (alasannya di `docs/FAKTA.md`).

```bash
bun install --frozen-lockfile
bun run lint
bun run demo       # tampilan dengan data contoh, tersedia setelah sesi 1
```

`firebase-applet-config.json` di sini berisi nilai pengganti, bukan konfigurasi asli.
