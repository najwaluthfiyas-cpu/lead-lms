# LEAD LMS

Tempat belajar untuk karyawan. Karyawan memilih materi, belajar bertahap, mengerjakan kuis, dan melihat perkembangannya. Admin menyiapkan materi dan memantau hasilnya.

### [▶ Buka demo](https://najwaluthfiyas-cpu.github.io/lead-lms/#/home)

Tidak perlu login. Di demo ada pilihan **Karyawan** atau **Admin** untuk melihat dua sisinya. Semua isinya contoh, dan perubahan hilang saat halaman dimuat ulang.

## Alurnya

### Karyawan
```mermaid
flowchart LR
  A[Masuk] --> B[Home]
  B --> C[Pilih modul]
  C --> D[Belajar per tahap]
  D --> E[Kuis]
  E -->|Lulus| F[Selesai dan dapat XP]
  E -->|Belum lulus| D
  F --> G[Tercatat di My Learning]
```

1. **Masuk**, lalu Home menunjukkan apa yang sebaiknya dilanjutkan.
2. **Memilih modul** di Explore Learning sesuai topik dan tingkat, dari L1 (dasar) sampai L4 (lanjut).
3. **Belajar per tahap**: membaca, menonton, dan mengerjakan latihan.
4. **Mengerjakan kuis.** Bila belum lulus, boleh mencoba lagi.
5. **Mendapat XP.** XP menaikkan level. Satu modul hanya memberi XP sekali.

### Admin
```mermaid
flowchart LR
  A[Daftarkan karyawan] --> B[Buat modul dan kuis]
  B --> C[Terbitkan]
  C --> D[Karyawan belajar]
  D --> E[Lihat nilai dan kemajuan]
  E --> B
```

## Fungsi tiap bagian
| Bagian | Gunanya |
|---|---|
| **Home** | Ringkasan: yang perlu dilanjutkan, saran belajar, XP, dan target minggu ini |
| **Explore Learning** | Daftar semua modul yang bisa dipelajari |
| **Knowledge Hub** | Perpustakaan: video, artikel, panduan, template, dan e-book |
| **Learning Community** | Tempat berdiskusi dan bertanya ke rekan |
| **My Learning** | Modul yang akan, sedang, dan sudah dipelajari, serta yang disimpan |
| **AI Learning Companion** | Tanya jawab dan latihan dengan bantuan AI |
| **Notifications** dan **Profile** | Pemberitahuan, data diri, dan minat belajar |
| **Halaman admin** | Mengatur karyawan, modul, materi, diskusi, dan laporan |

**Istilah:** *XP* adalah poin dari belajar yang selesai. *Streak* adalah jumlah minggu berturut-turut seseorang belajar, bukan hari.

## Sudah sampai mana
Keadaan 30 Desember 2026. Yang terbaru ada di [STATUS](docs/STATUS.md).

| Bagian | Keadaan |
|---|---|
| Menu, pencarian, tampilan laptop dan HP | Jadi |
| Home, Explore, Knowledge Hub | Bisa dicoba, isinya masih sedikit dan akan dirapikan |
| Ruang belajar, Community, My Learning, AI, sebagian besar admin | Belum berisi di demo. Pesan "belum tersedia" itu wajar |
| Login, penyimpanan nilai, laporan asli | Kode awalnya ada, tetapi belum aman dipakai |

**Jangan memasukkan data karyawan asli dulu.** Repo dan demo ini bisa dilihat siapa saja.

## Perjalanan sampai dipakai karyawan
| Tahap | Sesi | Hasilnya |
|---|---|---|
| 1. Riset | S5 sampai S9 | Alat dan gaya tampilan terbaik terpilih |
| 2. Tampilan | S10 sampai S19 | Semua halaman bisa dicoba dengan data contoh |
| 3. Akun dan data | S20 sampai S23 | Hanya karyawan terdaftar yang bisa masuk |
| 4. Belajar dan admin | S24 sampai S31 | Jawaban, nilai, dan laporan tersimpan sungguhan |
| 5. Rilis | S32 sampai S35 | **Siap uji coba, maksimal 30 orang** |
| 6. Uji coba dan perbaikan | S36 sampai S38 | **Siap dipakai karyawan** |

Satu sesi adalah satu tugas untuk ChatGPT. Rinciannya ada di [Peta sesi](docs/PETA-SESI.md).

## Yang perlu kamu lakukan
ChatGPT yang menulis kodenya. Bagianmu ada empat:

1. **Hubungkan.** Buka Codex di ChatGPT, hubungkan akun GitHub kamu, lalu pilih `najwaluthfiyas-cpu/lead-lms`.
2. **Tempel prompt.** Salin satu kotak dari [Prompt siap tempel](docs/OTOMASI.md). Pakai yang pertama bila ChatGPT kamu bisa menjalankan tugas sendiri, atau yang kedua bila tidak.
3. **Lihat hasilnya.** Buka demo setelah ada sesi yang selesai. Bila ada yang tidak cocok, tulis saja dengan bahasa biasa, misalnya "tombol lanjut kurang kelihatan di HP".
4. **Jawab saat ditanya.** Ada enam hal yang tidak boleh diputuskan ChatGPT sendiri:

| Kapan | Yang ditanyakan |
|---|---|
| Sebelum S9 | Alat tambahan mana yang boleh dipasang |
| Setelah S11 | Apakah gaya halaman Home sudah cocok |
| Setelah S19 | Apakah semua tampilan disetujui, ditambah lima aturan aplikasi |
| Sebelum S35 | Aplikasi dipasang di mana dan berapa biayanya |
| Sebelum S36 | Siapa peserta uji coba, dan izin memakai data karyawan |
| Sebelum S38 | Apakah boleh dirilis, dan siapa penanggung jawabnya |

**Bila kuota habis** di tengah jalan, tulis `simpan dan berhenti`. Setelah kuota kembali, tempel prompt yang sama. Semua kemajuan tersimpan di sini.

**Jangan pernah** mengirim kata sandi atau kunci rahasia ke ChatGPT, atau menaruhnya di repo ini.

<details>
<summary><b>Untuk AI dan programmer</b></summary>

AI mulai dari [AGENTS.md](AGENTS.md), lalu [STATUS](docs/STATUS.md) dan [Peta sesi](docs/PETA-SESI.md).

| Dokumen | Isi |
|---|---|
| [PETA-SESI](docs/PETA-SESI.md) | Semua sesi, garis akhir, titik manusia |
| [OTOMASI](docs/OTOMASI.md) | Prompt dan pagar merge |
| [PANDUAN-CODER](docs/PANDUAN-CODER.md) | Menyiapkan, peta kode, resep |
| [PRODUK](docs/PRODUK.md), [DESAIN](docs/DESAIN.md) | Aturan fitur dan tampilan |
| [GAYA-KODE](docs/GAYA-KODE.md), [PETA-API](docs/PETA-API.md) | Cara menulis kode dan daftar API |
| [KEPUTUSAN](docs/KEPUTUSAN.md), [FAKTA](docs/FAKTA.md) | Pilihan yang dikunci dan hasil pemeriksaan |

Perlu [Bun](https://bun.sh). `npm install` gagal pada proyek ini.

```bash
bun install --frozen-lockfile
bun run lint
bun run demo
```

`firebase-applet-config.json` berisi nilai pengganti, bukan konfigurasi asli.
</details>
