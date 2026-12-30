# Teknik visual untuk LEAD LMS

R4c sedang berjalan. [Aturan penilaian](CARA-MEMILIH.md) · [Batas galeri](TEKNIK-VISUAL.md) · [Posisi riset](STATUS.md#s8-r4c)

## Cara membaca

Pemeriksaan lanjutan 31 Desember 2026 WIB. Label **pakai** berarti layak diusulkan untuk diuji. Belum ada izin. Gerbang awal berlaku pada cara kerja sendiri di React dan CSS dengan aset lokal buatan sendiri, tanpa paket, skrip luar, unggahan atau izin sensor. Demo, produk dan pustaka hanya rujukan. Gugur bila harus menambah fitur, mengganggu area terlarang atau tidak ada tugas nyata. Jika contoh produk terpisah tidak disebutkan, contoh nyata lain tidak ditemukan dalam pemeriksaan ini.

Setiap tautan mengarah ke halaman yang dibuka. Demo diperiksa melalui isi halaman, tanpa menjalankan kode. Tautan video menuju pelajaran atau rekaman yang disematkan, **isi video belum ditonton**. Bila tidak ada halaman video yang berhasil diverifikasi, ditulis “tidak ditemukan”. Dukungan peramban mengacu pada dokumentasi saat diperiksa, bukan hasil uji perangkat.

Urutan enam nilai mengikuti [bobot asli](CARA-MEMILIH.md#4-nilai). **Manfaat 25 / visual 20 / ringan di HP 20 / perawatan 15 / aksesibilitas 10 / penggunaan ulang 10**. Dasarnya ialah tugas di [kartu tampilan](../sesi/A-tampilan.md), perbedaan yang diterangkan demo, jumlah bagian pada contoh, cadangan tanpa gerak dan kecocokan untuk isi berbeda. Nilai HP nol tanpa bukti. Poin sebagian hanya untuk beban yang dapat dihindari menurut contoh, misalnya CSS tanpa gambar atau skrip tambahan. Ukuran hasil build, kecepatan dan manfaat pengguna belum diuji. Nilai 75 ke atas berarti pakai, 55–74 cadangan, sisanya tidak. Selisih di bawah lima seri, utamakan kode lebih sedikit.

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

## V02

**Ruang 3D CSS · 74/100 · cadangan** (sedang). Pada sampul modul S12, perspektif memberi kesan buku dan membedakannya dari tombol. Gunakan satu muka dan tepi CSS. Pertahankan judul serta aksi di luar bidang yang berputar.

- **Pembanding.** Bayangan lebih mudah untuk satu muka tetapi dangkal. V01 memberi jarak tanpa rotasi dengan dua aset. Gambar datar paling jelas di layar sempit tetapi kehilangan kesan buku.
- **Bukti.** [Demo dan penjelasan Card Flip](https://3dtransforms.desandro.com/card-flip) · [Video kartu 3D Webflow](https://university.webflow.com/videos/scroll-based-3d-card-animation) · [MDN perspective](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/perspective) · [MDN transform-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style). Kedua sifat CSS tersedia luas sejak 2015. Pertahankan ruang anak dengan `preserve-3d`, letakkan pemotong di luar karena `overflow: hidden` dapat meratakannya.
- **Nilai 17 / 18 / 8 / 13 / 9 / 9**. Contoh kartu cuaca di demo menunjukkan batas bidang. Transformasi CSS cukup untuk tepi berulang tanpa gambar kedua. Rotasi bisa menyamarkan judul. Batalkan bila sampul diam lebih mudah dikenali atau fokus terpotong.

## V03

**Kartu miring · 47/100 · tidak** (tinggi). Pada lencana S15, ubah sudut dan pantulan sesuai posisi penunjuk. Pantulan bisa menutupi syarat yang justru perlu dibaca.

- **Pembanding.** V02 memberi sudut tetap tanpa pelacakan, kurang responsif. Bayangan sederhana stabil tetapi tidak mengilap. Ikon datar paling terbaca tanpa kesan bahan.
- **Bukti.** [Demo dan panduan Vanilla Tilt, bagian Glare](https://micku7zu.github.io/vanilla-tilt.js/) · [Video kartu holografis Framer University](https://framer.university/lessons/3d-hover-effect) · [MDN pointermove](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event). Peristiwa penunjuk luas sejak Juli 2020. Di layar sentuh, keyboard atau mode gerak terbatas pakai lencana diam tanpa sensor.
- **Nilai 7 / 17 / 0 / 8 / 7 / 8**. Demo memisahkan intensitas kilau dan kemiringan sehingga mudah diulang pada lencana. Gerak penunjuk yang sering memerlukan hitungan dan pengujian tambahan. Tinjau ulang hanya bila pengenalan level terbukti membaik.

## V04

**Animasi gulir CSS · 68/100 · cadangan** (sedang). Di ilustrasi Home S11, hubungkan posisi gulir dengan perubahan skala tahap L1–L4 melalui `animation-timeline`. Progres asli tetap berupa teks.

- **Pembanding.** Daftar angka lebih cepat dipindai tetapi datar. Langkah statis menandai urutan tanpa kedalaman. V01 memberi jarak tetapi perlu dua aset.
- **Bukti.** [Demo Stacking Cards](https://scroll-driven-animations.style/demos/stacking-cards/css/) · [Video pembuka Chrome](https://developer.chrome.com/blog/scroll-driven-animations-video-course) · [Panduan Chrome](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) · [MDN animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline). MDN mencatat dukungan baru sejak Oktober 2026. Gunakan `@supports`, tampilkan semua tahap diam pada peramban lama atau saat gerak dibatasi.
- **Nilai 18 / 17 / 7 / 10 / 8 / 8**. Contoh CSS mengubah skala kartu tanpa skrip gulir dan bisa diulang per tahap. Tumpukan berisiko menutupi tahap atau memberi kesan guliran menambah XP. Uji lagi bila pengguna kesulitan membaca urutan datar.

## V05

**Deretan gambar di kanvas · 41/100 · tidak** (tinggi). Pada sampul modul unggulan S12, ubah posisi gulir menjadi nomor bingkai. `drawImage` menggambar bingkai terpilih. Tiap sampul memerlukan rangkaian gambar sendiri.

- **Pembanding.** Poster memuat sekali tetapi tidak menunjukkan proses. Video berkontrol memberi kendali waktu tetapi tidak mengikuti guliran. V01 memberi jarak dengan aset lebih sedikit tetapi tidak memperlihatkan putaran penuh.
- **Bukti.** [Demo rangkaian gambar](https://svg-scroll-draw.vercel.app/scroll-image-sequence-generator) · [Video Framer University tentang AirPods Pro](https://framer.university/lessons/image-sequence) · [Penjelasan Code Logs](https://code-logs.github.io/scroll-sequence-animation) · [MDN drawImage](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage). API tersedia luas sejak Juli 2015. Tampilkan poster dan teks tanpa kanvas. Jangan muat deretan otomatis di HP.
- **Nilai 9 / 18 / 0 / 4 / 6 / 4**. Demo mengganti bingkai pada kanvas, berguna untuk menunjukkan perubahan bentuk. Pemrosesan dan penyimpanan banyak bingkai terlalu berat untuk manfaat sampul. Nilai kembali hanya bila ada proses nyata yang perlu dilihat dan total sesuai batas 1,5 MB setelah diminta.
