# Teknik visual untuk LEAD LMS

R4c sedang berjalan. [Aturan penilaian](CARA-MEMILIH.md) · [Batas galeri](TEKNIK-VISUAL.md) · [Posisi riset](STATUS.md#s8-r4c)

## V01 · 2.5D berlapis

**Cadangan · 56/100 · keyakinan sedang.** Untuk [Home di S11](../sesi/A-tampilan.md#s11), pertahankan gambar diam. Gerak bisa menonjolkan titik terakhir di jalur belajar, tetapi juga bisa menarik mata menjauh dari tombol “Lanjutkan belajar”. Belum ada bukti pengguna lebih cepat menemukan langkah berikutnya.

### Apa yang akan terlihat

Bayangkan jalur dan penanda posisi sebagai dua gambar transparan yang bertumpuk. Ketika tombol mendapat fokus atau penunjuk masuk ke kartu, penanda bergeser sedikit lebih jauh daripada jalur dalam waktu yang sama. Selisih ini memberi kesan jarak. Judul, progres dan tombol tetap diam. Satu gerak singkat 150–200 milidetik mengikuti [panduan tampilan](../DESAIN.md). Di layar sentuh, satu ketukan tetap langsung menjalankan tombol.

| Cara lain | Kapan lebih cocok | Kekurangan |
|---|---|---|
| Tanpa efek baru, tetap dengan [gambar Home](../../src/components/views/EmployeeViews.tsx#L141-L159) | Bila tujuan utama hanya meneruskan modul | Arah jalur harus terbaca dari gambar saja |
| Bayangan tetap seperti [pilihan B4](PILIHAN.md#b4--kedalaman-tanpa-menghalangi-materi) | Bila kartu utama perlu dibedakan dari kartu lain | Tidak memperlihatkan urutan langkah |
| Perspektif CSS seperti pada demo Keith Clark | Bila beberapa bidang perlu bergerak mengikuti guliran panjang | Perlu mengatur skala dan jarak tiap bidang, berlebihan untuk satu kartu |

### Sumber yang dibuka pada 30 Desember 2026

- [Demo langsung Keith Clark](https://keithclark.co.uk/articles/pure-css-parallax-websites/demo3/) menandai lapisan depan, dasar dan belakang. Gulir dan gunakan **Debug** untuk membedakannya. [Penjelasan pembuat](https://keithclark.co.uk/articles/pure-css-parallax-websites/) membahas kecepatan lapisan di bagian *Controlling layer speed*. Halaman demo dibaca tanpa menjalankan efeknya.
- [Video Webflow tentang paralaks](https://help.webflow.com/hc/en-us/articles/33961254763667-Parallax-movement-on-scroll) berada di awal panduan. Halaman dan tautan pemutar diperiksa, **isi video belum ditonton**.
- [Sampul Firewatch dari Campo Santo](https://www.firewatchgame.com/?lang=en) memakai sembilan bidang dengan nilai kecepatan 2 hingga 100 dan menyiapkan versi diam. Terlihat di struktur halaman. Hanya pola yang dipelajari.
- Untuk peramban modern, MDN mencatat dukungan luas [transformasi CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform) sejak September 2015 dan [pilihan pengurangan gerak](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) sejak Januari 2020. Ikuti [W3C C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39) dengan gambar diam sebagai dasar. Gerak hanya aktif jika peramban mendukungnya dan pengguna mengizinkannya. Perangkat fisik belum diuji.

### Dasar nilai

Yang dinilai hanya rancangan CSS mandiri dengan ilustrasi buatan sendiri. Dua lapisan bisa dirawat dalam komponen React yang ada tanpa paket, kode atau aset pihak ketiga, izin perangkat maupun pengiriman data. Tidak ada perubahan teknologi atau pemasangan.

| Ukuran | Nilai | Bukti dan batas |
|---|---:|---|
| Membantu pengguna | 12/25 | [Ringkasan dan tombol Home](../../src/components/views/EmployeeViews.tsx#L357-L424) sudah terpisah dari ilustrasi. Penanda bisa menguatkan ringkasan, manfaat tambahan belum diuji. |
| Dampak visual | 18/20 | Demo Clark memisahkan bidang dan Firewatch memberi tiap bidang kecepatan berbeda. Kesan pada kartu kecil belum dibandingkan. |
| Ringan di HP | 0/20 | [JPG Home](../../src/assets/images/hero_lms_navy_1798540183409.jpg) sendiri 504.133 byte di repo, melebihi batas total 300 kB untuk V01. Ukuran ilustrasi baru dan kecepatan di HP belum diukur. |
| Mudah dirawat | 10/15 | MDN menjelaskan pergeseran dengan CSS. Menyiapkan dua gambar yang selalu sejajar lebih sulit daripada mengganti satu JPG. |
| Aksesibilitas dan cadangan | 9/10 | C39 mendukung versi diam. Home sudah punya latar pengganti bila gambar gagal. Fokus dan kontras belum diuji bersama efek. |
| Bisa dipakai ulang | 7/10 | Demo Clark mengulang kelompok lapisan. Sampul modul bisa memakai susunan yang sama bila tersedia pasangan gambar yang sesuai. |

**Yang bisa mengubah keputusan.** Jika disetujui di M1 dan terpilih untuk galeri, bandingkan versi diam dan bergerak dengan isi yang sama. Ukur apakah pengguna menemukan tombol lebih cepat tanpa salah ketuk pada 390×844 dan 1.440×900. Periksa juga keyboard dan tombol matikan gerak. Pertimbangkan V01 hanya bila ada manfaat dan semua batas galeri terpenuhi, termasuk total gambar ≤300 kB dan ≥50 bingkai per detik di HP kelas menengah.
