# Antrean otomatis untuk akun Salwa (S5 sampai S8)

## Pembagian
| Akun | Mengerjakan |
|---|---|
| Fauzan | Sampai S4, lalu berhenti |
| Salwa | S5 sampai S8, lalu berhenti untuk persetujuan S9 |

Dua akun tidak boleh mengerjakan antrean bersamaan.

## Tanda S4 sudah selesai
Ada pull request dari cabang S4 berstatus **Merged** ke `main`, dan `docs/STATUS.md` tidak lagi menyebut S4 dikerjakan. Selain itu, anggap belum selesai.

## Jawaban R0 (dipakai S5)
Ganti di prompt bila kenyataannya berbeda.
| Pertanyaan | Jawaban |
|---|---|
| Peserta uji coba pertama | Sampai 30 orang |
| Tempat aplikasi | Layanan awan untuk uji coba dengan data contoh. Sebelum data karyawan asli, tanya tim IT |
| Biaya per bulan | Rp0 |
| Materi internal ke AI luar | Belum boleh |

## Pagar merge
Pull request hanya boleh digabung bila semua benar:
1. `bun run lint` dan `bun run build` berhasil.
2. Berkas yang berubah hanya di `docs/`. Tidak ada perubahan pada `src/`, `server.ts`, `package.json`, `bun.lock`, `.agents/`, `.github/`, atau konfigurasi.
3. Tidak ada skill, paket, atau kode pihak lain yang dipasang atau disalin. Itu baru boleh di S9 dengan daftar yang disetujui.
4. Tidak ada konflik, dan tidak ada pull request lain yang terbuka untuk sesi yang sama.
5. Target sesi di kartu atau `docs/riset/PANDUAN.md` terpenuhi. Bila kurang, biarkan terbuka dan tulis sebabnya.

## Prompt untuk akun yang punya automasi (Dot atau tugas terjadwal)
```
Jadilah pengatur antrean untuk repo najwaluthfiyas-cpu/lead-lms, sesi S5 sampai S8 saja.

Sebelum mulai: ambil main terbaru, baca AGENTS.md, docs/STATUS.md, docs/ANTREAN.md, dan docs/OTOMASI.md. Pastikan akun GitHub saya bisa push dan S4 sudah selesai menurut docs/OTOMASI.md. Bila salah satu tidak terpenuhi, jangan mengerjakan apa pun; beri tahu saya sebabnya.

Untuk tiap sesi: satu tugas Codex baru, satu cabang riset-sN, satu pull request. Periksa dulu cabang dan pull request yang sudah ada agar tidak mengulang. Jawaban R0 sudah ada di docs/OTOMASI.md, jangan tanyakan lagi; catat ke docs/riset/STATUS.md. Pakai effort Medium untuk S5 dan S6, High untuk S7 dan S8 bila pilihan itu tersedia.

Kamu boleh menggabungkan pull request hanya bila semua pagar merge di docs/OTOMASI.md benar. Setelah digabung, ambil main terbaru lalu mulai sesi berikutnya.

Berhenti bila: S8 selesai, akses ditolak, ada konflik, pagar tidak terpenuhi dua kali karena sebab sama, atau butuh biaya. Bila sisa kuota 5 jam 30% atau kurang, simpan, push, dan lanjutkan setelah reset. Jangan membeli kuota, jangan memasang apa pun, dan jangan mengerjakan S9. Laporkan tiap sesi selesai dalam paling banyak 5 baris. Bila kamu tidak bisa menjadwalkan atau membuat tugas sendiri, katakan itu di awal.
```

## Prompt cadangan, tanpa automasi
Satu percakapan Codex baru untuk tiap sesi. Tempel prompt yang sama setiap kali.
```
Di repo najwaluthfiyas-cpu/lead-lms: ambil main terbaru, baca AGENTS.md, docs/STATUS.md, docs/ANTREAN.md, dan docs/OTOMASI.md. Kerjakan SATU sesi berikutnya yang belum selesai, hanya di rentang S5 sampai S8 dan hanya bila S4 sudah selesai. Jawaban R0 ada di docs/OTOMASI.md, jangan tanyakan lagi. Jangan memasang apa pun. Commit dan push tiap bagian, buat pull request, periksa pagar merge, laporkan hasilnya apa adanya, lalu berhenti tanpa menggabungkan.
```
Lalu buka pull request-nya dan klik **Merge pull request** bila laporannya menyatakan semua pagar terpenuhi.
