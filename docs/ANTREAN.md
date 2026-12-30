# Antrean sesi

- **Daftar semua sesi, garis akhir, dan titik manusia:** [PETA-SESI.md](PETA-SESI.md)
- **Prompt siap tempel dan pagar merge:** [OTOMASI.md](OTOMASI.md)
- **Posisi sekarang:** [STATUS.md](STATUS.md)

S1 sampai S7 sudah digabung. Lihat [posisi S8](STATUS.md#sekarang). Sebelum S9, tunggu keputusan pemilik di [M1](riset/USULAN-M1.md).

## Aturan untuk semua sesi
- Satu sesi berarti satu percakapan Codex baru, satu cabang, dan satu pull request. Kerjakan berurutan.
- Baca `AGENTS.md`, `docs/STATUS.md`, `docs/PANDUAN-CODER.md`, lalu bagian sesi itu saja.
- Commit dan push setiap bagian yang lulus lint. Ikuti `docs/SERAH-TERIMA.md` di akhir.
- Jangan mencampur dua sesi dalam satu percakapan, walaupun kuota masih ada.
- Bila pull request sesi sebelumnya belum digabung, selesaikan atau laporkan itu dulu.
- Riset S5 sampai S8 memakai cabang baru tiap sesi, misalnya `riset-s6`. Ini menggantikan cabang tunggal `riset-repo`.
- Mulai sesi baru hanya bila sisa kuota 5 jam lebih dari 30%. Bila menipis, tulis "simpan dan berhenti".

## Prompt untuk satu sesi tertentu
Ganti `S12` dengan nomor sesinya.
```
Kerjakan sesi S12 di docs/PETA-SESI.md, repo najwaluthfiyas-cpu/lead-lms. Ambil main terbaru dan ikuti docs/ANTREAN.md. Sebutkan dulu dalam 3 baris apa yang akan saya lihat hasilnya, lalu kerjakan sampai pull request jadi dan berhenti. Bertanya hanya di titik manusia atau bila akses ditolak.
```
