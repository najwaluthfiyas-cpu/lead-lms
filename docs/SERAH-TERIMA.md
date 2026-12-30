# Standar serah terima

**Keadaannya:** belum pasti kapan ChatGPT Salwa mulai. Itu bergantung pada kuota ChatGPT Fauzan, yang bisa habis kapan saja. Karena itu repo harus selalu siap diteruskan, bukan hanya di akhir proyek.

**Pembagian peran**
| Akun | Peran |
|---|---|
| ChatGPT Fauzan | Menyiapkan fondasi, membuat keputusan teknis, dan menulis panduan serta kartu tugas |
| ChatGPT Salwa | Pengode yang mengikuti standar: ambil satu kartu, kerjakan, periksa, serahkan |

Tolok ukurnya: ChatGPT Salwa tidak perlu menebak, meriset ulang, atau bertanya soal teknis.

## Keluaran wajib ChatGPT Fauzan
### 1. `docs/PANDUAN-CODER.md`
Paling banyak 300 baris, isinya diambil dari kode yang benar-benar ada, bukan dari rencana. Bagian wajib:

| Bagian | Isi |
|---|---|
| Untuk Salwa | Yang diklik dan ditempel, dari menerima undangan sampai Merge. Tanpa istilah teknis |
| Menyiapkan | Perintah yang sudah dicoba, untuk komputer dan Codex cloud, beserta hasil yang seharusnya terlihat |
| Peta kode | Berkas mana untuk apa, dan berkas mana yang jangan disentuh |
| Resep | Langkah untuk: menambah halaman, menambah data contoh, menambah jawaban API tiruan, membuat komponen, memakai warna, menambah tautan belajar. Tiap resep menunjuk satu contoh nyata di repo: berkas dan nama fungsinya |
| Standar hasil | Contoh benar dan salah dari kode proyek ini, serta daftar periksa sebelum pull request |
| Galat yang pernah muncul | Pesannya, sebabnya, dan cara membereskannya |
| Bila macet | Kapan mencoba lagi, kapan berhenti, dan apa yang dilaporkan |

### 2. Kartu tugas di `docs/tugas/`
Satu berkas per tugas, memakai `docs/tugas/_CONTOH.md`. Selalu sediakan minimal **3 kartu berikutnya** yang siap dikerjakan. Kartu terpisah supaya AI hanya membaca yang ia perlukan.

### 3. `docs/STATUS.md`
Bagian "Sekarang" harus menjawab: apa yang terakhir selesai, di cabang mana, kartu mana berikutnya, dan apa yang masih rusak.

## Kapan diperbarui
| Saat | Yang wajib |
|---|---|
| Setiap langkah lulus | `STATUS.md` bagian "Sekarang", dalam commit yang sama |
| Setiap akhir sesi | `PANDUAN-CODER.md` untuk yang berubah, dan 3 kartu berikutnya |
| Pemilik menulis "simpan dan berhenti" | Push kode, lalu `STATUS.md`, lalu 1 kartu berikutnya, lalu panduan. Urutan ini dari yang paling penting bila kuota habis di tengah |

Bila sebuah bagian belum sempat ditulis, tulis "BELUM DITULIS". Jangan dibiarkan tampak lengkap.

## Kriteria lulus
1. Semua perintah di panduan sudah dijalankan. Yang belum, diberi tanda "belum dicoba".
2. Semua berkas dan fungsi yang disebut memang ada.
3. **Uji akun baru:** buka percakapan baru, tempel hanya prompt "Melanjutkan dari akun ChatGPT lain" di `PROMPT.md`, dan minta ia menjelaskan kartu berikutnya tanpa mengerjakannya. Lulus bila ia menyebut kartu, berkas, dan kriteria yang benar tanpa bertanya soal teknis. Bila kuota tidak cukup, tulis "uji akun baru belum dilakukan" di `STATUS.md`.

## Aturan untuk ChatGPT Salwa
1. Repo adalah satu-satunya ingatan. Percakapan lama, termasuk milik akun sendiri, kalah oleh `STATUS.md`.
2. Kerjakan satu kartu. Jangan mengubah keputusan, palet, struktur folder, atau standar.
3. Bila kartu salah atau tidak cocok dengan kode, berhenti di bagian itu, catat di kartu, dan kerjakan bagian lain yang jelas.
4. Ide baru ditulis di `docs/KEPUTUSAN.md` bagian "Usulan".
5. Selesai berarti semua kriteria di kartu terpenuhi dan `STATUS.md` diperbarui.
