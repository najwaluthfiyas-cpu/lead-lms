# Cara memilih

Berlaku untuk repo, paket, skill, dan teknik visual. Urutannya tidak boleh dibalik: mencari luas dulu, menyaring, baru menilai.

## 1. Terjemahkan maksud, bukan hanya kata
Pemilik bukan programmer. Bila ia menyebut satu istilah, tulis dulu:
- **Efek yang dikejar.** Contoh: "3D" bisa berarti benda berputar 360 derajat, atau hanya kesan kedalaman.
- **Saudara dekatnya.** Minimal 3 cara lain untuk efek serupa. Contoh dari 3D: 2.5D berlapis, CSS perspective, deretan gambar yang digulir.
- **Yang membedakan.** Satu kalimat per cara: kapan ia menang, kapan ia kalah.

Pakai istilah teknis yang benar, dengan penjelasan singkat saat pertama muncul. Jangan menyederhanakan sampai maknanya hilang.

## 2. Eksplorasi wajib
- Untuk tiap kelas, minimal seperempat calon harus ditemukan sendiri, bukan dari benih atau daftar pemilik.
- Cari dengan 3 sudut: nama tekniknya, masalah yang dipecahkan, dan produk nyata yang memakainya.
- Selalu sertakan satu calon "tanpa paket baru" dan satu calon "tidak usah dibuat".
- Berhenti mencari di satu kelas bila dua pencarian berturut-turut tidak menambah calon yang lebih baik.

## 3. Gerbang
Satu saja gagal berarti gugur, berapa pun nilainya.
1. Lisensi mengizinkan cara pakainya (lihat `PANDUAN.md`).
2. Masih dirawat, atau cukup kecil untuk dirawat sendiri.
3. Tidak ada celah keamanan berat yang terbuka, dan tidak mengirim data tanpa izin.
4. Cocok dengan React 19 dan Vite 8, atau bisa berdiri sendiri.
5. Ada layar atau tugas LEAD LMS yang benar-benar memakainya.

## 4. Nilai
Repo dan skill memakai bobot di `PANDUAN.md`. Teknik visual memakai bobot ini:

| Ukuran | Bobot | Nilai penuh bila |
|---|---:|---|
| Membantu pengguna | 25 | Memperjelas kemajuan, pencapaian, atau isi materi |
| Dampak visual | 20 | Terlihat berbeda jelas dari versi datar |
| Ringan di HP | 20 | Lolos batas di `TEKNIK-VISUAL.md` |
| Mudah dibuat dan dirawat | 15 | Sedikit kode, asetnya bisa diganti orang bukan programmer |
| Aksesibilitas dan cadangan | 10 | Tetap jelas tanpa gerak dan di browser lama |
| Bisa dipakai ulang | 10 | Satu komponen, banyak isi, cukup ganti data |

Tiap angka butuh bukti: tautan, hasil ukur, atau contoh yang dibuka. Tanpa bukti, nilainya 0.

## 5. Memutuskan
- 75 ke atas: **pakai**. 55 sampai 74: **cadangan**. Di bawah 55: **tidak**.
- Selisih kurang dari 5 dianggap seri. Pilih yang lebih sedikit kodenya.
- Tulis keyakinan: tinggi, sedang, atau rendah, dan apa yang bisa mengubah keputusan.
- Tulis satu alasan terkuat untuk **tidak** memilih pemenangnya.
- ChatGPT boleh mengusulkan bobot lain atau melebihi batas jumlah di `PANDUAN.md`. Caranya: tampilkan hasil dengan bobot lama dan baru, lalu pemilik yang memilih.
