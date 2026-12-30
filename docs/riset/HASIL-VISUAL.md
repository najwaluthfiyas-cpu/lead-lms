# Teknik visual untuk LEAD LMS

R4c · 12 teknik, empat interaksi dan sembilan temuan tambahan. [Aturan penilaian](CARA-MEMILIH.md) · [Batas galeri](TEKNIK-VISUAL.md) · [Posisi riset](STATUS.md#s8-r4c)

## Lima calon galeri

Jika pemilik mengizinkan, uji **I03 pilihan kategori**, **T03 cincin progres**, **V11 warna kategori**, **V02 ruang 3D** dan **V12 transisi detail** di samping versi datar. Itu lima nilai tertinggi dengan tiga dari daftar V01–V12. Untuk nilai berdekatan mulai dengan kontrol HTML atau CSS sederhana sebelum SVG dan pengaturan navigasi. V02 dan V12 tetap cadangan untuk halaman nyata. Persetujuan galeri belum memilih efek halaman.

Uji satu efek pada satu waktu dengan aset SVG sendiri dan tombol matikan gerak. Gerak hanya untuk sampul Home, sampul modul, lencana atau perayaan. Ikuti [batas kinerja dan aksesibilitas](TEKNIK-VISUAL.md#batas-untuk-lms). Di ruang belajar, kuis, formulir dan admin tetap tanpa efek. Bila tidak membantu, pertahankan tampilan saat ini.

| No | Teknik | Nilai | Saran |
|---|---|---:|---|
| [V01](#v01--25d-berlapis) | 2.5D berlapis | 56 | cadangan |
| [V02](#v02) | Ruang 3D CSS | 74 | cadangan |
| [V03](#v03) | Kartu miring | 47 | tidak |
| [V04](#v04) | Animasi gulir CSS | 68 | cadangan |
| [V05](#v05) | Deretan gambar di kanvas | 41 | tidak |
| [V06](#v06) | Peta kedalaman | 39 | tidak |
| [V07](#v07) | SDF raymarching | 34 | tidak |
| [V08](#v08) | Tekstur dengan filter SVG | 54 | tidak |
| [V09](#v09) | Tata letak isometrik | 53 | tidak |
| [V10](#v10) | Model 3D penuh | 38 | tidak (gugur) |
| [V11](#v11) | Warna kategori berubah halus | 77 | pakai |
| [V12](#v12) | Transisi sampul ke detail | 73 | cadangan |
| [I01](#i01) | Penggeser waktu | 55 | tidak (gugur) |
| [I02](#i02) | Titik klik pada gambar | 51 | tidak (gugur) |
| [I03](#i03) | Pengganti varian kategori | 80 | pakai |
| [I04](#i04) | Penyusun paket modul | 44 | tidak (gugur) |
| [T01](#t01) | Centang vektor yang tergambar | 68 | cadangan |
| [T02](#t02) | Partikel perayaan | 43 | tidak |
| [T03](#t03) | Cincin progres bernomor | 81 | pakai |
| [T04](#t04) | Tipografi bergerak | 42 | tidak |
| [T05](#t05) | Batang perbandingan dengan simpulan | 64 | cadangan |
| [T06](#t06) | Video transparan | 35 | tidak |
| [T07](#t07) | Jejak tahap berlabel | 68 | cadangan |
| [T08](#t08) | Potongan sampul sesuai layar | 65 | cadangan |
| [T09](#t09) | Peta pengetahuan | 38 | tidak (gugur) |

## Cara membaca

Tanggal pemeriksaan V02–T09, termasuk dukungan peramban, adalah 31 Desember 2026 WIB. Label **pakai** berarti layak diusulkan untuk diuji. Belum ada izin. Gerbang awal berlaku pada cara kerja sendiri di React dan CSS dengan aset lokal buatan sendiri, tanpa paket, skrip luar, unggahan atau izin sensor. Demo, produk dan pustaka hanya rujukan. Gugur bila harus menambah fitur, mengganggu area terlarang atau tidak ada tugas nyata. Bila contoh produk terpisah tidak dicantumkan, contoh nyata lain tidak ditemukan dalam pemeriksaan ini.

Halaman sumber dibuka satu per satu. Demo diperiksa melalui isi halaman, tanpa menjalankan kode. Tautan video menuju pelajaran atau rekaman yang disematkan, **isi video belum ditonton**. Bila tidak ada halaman video yang berhasil diverifikasi, ditulis “tidak ditemukan”. Dukungan peramban mengacu pada dokumentasi saat diperiksa, bukan hasil uji perangkat.

Urutan enam nilai mengikuti [bobot asli](CARA-MEMILIH.md#4-nilai). **Manfaat 25 / visual 20 / ringan di HP 20 / perawatan 15 / aksesibilitas 10 / penggunaan ulang 10**. Dasarnya ialah tugas di [kartu tampilan](../sesi/A-tampilan.md), perbedaan yang diterangkan demo, jumlah bagian pada contoh, cadangan tanpa gerak dan kecocokan untuk isi berbeda. Nilai HP nol tanpa bukti. Poin sebagian hanya untuk beban yang dapat dihindari menurut contoh, misalnya CSS tanpa gambar atau skrip tambahan. Ukuran hasil build, kecepatan dan manfaat pengguna belum diuji. Nilai 75 ke atas berarti pakai, 55–74 cadangan, sisanya tidak. Gerbang yang gagal selalu mengalahkan nilai. Selisih di bawah lima seri, utamakan kode lebih sedikit.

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

## V06

**Peta kedalaman · 39/100 · tidak** (tinggi). Pada sampul S12, shader menggeser piksel foto sesuai nilai terang dan gelap pada peta jarak. Jika batas objek meleset, pinggirnya ikut tertarik.

- **Pembanding.** V01 menjaga tepi tetapi perlu potongan terpisah. V02 memakai CSS namun hanya memiringkan bidang. Foto diam paling mudah diganti tetapi sudutnya tetap.
- **Bukti.** [Demo Codrops](https://tympanus.net/Tutorials/Fake3DEffect/) · [Panduan shader](https://tympanus.net/codrops/2019/02/20/how-to-create-a-fake-3d-image-effect-with-webgl/) · [Video prinsip peta jarak di After Effects](https://www.premiumbeat.com/blog/2d-to-3d-in-after-effects/) · [MDN WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API). WebGL didukung peramban modern bila perangkat grafis mendukung. Pakai foto asli saat konteks gagal atau gerak mati.
- **Nilai 6 / 18 / 0 / 4 / 7 / 4**. Contoh Codrops memakai peta untuk tiap foto dan pemrosesan per piksel. Hasil dekoratif tidak membantu memilih modul. Pertimbangkan lagi hanya jika jarak objek menjelaskan tujuan materi dan dua aset lolos pengukuran.

## V07

**SDF raymarching · 34/100 · tidak** (tinggi). Untuk latar perayaan S15, rumus jarak bertanda memberi perkiraan langkah sinar ke permukaan. Shader mengulanginya per piksel hingga bentuk terlihat. Tidak ada informasi level tambahan.

- **Pembanding.** SVG datar mudah diganti tetapi tidak bervolume. Gradien lebih ringan disiapkan tetapi tanpa bentuk. V10 memberi sudut bebas namun butuh model.
- **Bukti.** [Demo bola, rumus dan video pembuka Jamie Wong](https://jamie-wong.com/2016/07/15/ray-marching-signed-distance-functions/) · [Pembahasan raymarching Maxime Heckel](https://blog.maximeheckel.com/posts/painting-with-math-a-gentle-study-of-raymarching/) · [MDN WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API). Demo bola berada setelah perhitungan sinar. Video pengantar menunjukkan karya grafis, bukan panduan SDF yang terverifikasi. WebGL bergantung pada perangkat. Cadangan berupa lencana dan teks.
- **Nilai 3 / 18 / 0 / 3 / 6 / 4**. Contoh perlu iterasi sebelum warna bola terlihat. Sulit dirawat dan dipakai ulang untuk lencana lain. Tinjau hanya jika bentuk matematis itu sendiri perlu dipelajari dan ada tugas yang mengizinkannya.

## V08

**Tekstur dengan filter SVG · 54/100 · tidak** (sedang). Buat kesan cetakan pada bingkai lencana S15. `feDisplacementMap` mengubah posisi piksel memakai kanal warna peta. Jauhkan filter dari angka dan nama.

- **Pembanding.** Garis tepi datar jelas tetapi polos. Pola SVG berulang teratur tetapi kurang alami. Tekstur bitmap lebih mudah diprediksi tetapi perlu aset.
- **Bukti.** [Demo dan dokumen MDN, bagian Example](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap) · [Panduan Codrops dan video pembanding di Photoshop](https://tympanus.net/codrops/2019/02/12/svg-filter-effects-conforming-text-to-surface-texture-with-fedisplacementmap/) · [Cara kerja distorsi SVG](https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/). Dukungan luas sejak Juli 2015. Tanpa filter tampilkan kontur biasa.
- **Nilai 9 / 15 / 3 / 10 / 9 / 8**. Contoh MDN membentuk peta dengan turbulensi tanpa file tekstur. Filter bisa dipakai ulang tetapi menambah kerja gambar dan mengaburkan tepi kecil. Naikkan hanya bila jenis lencana lebih mudah dibedakan pada ukuran sebenarnya.

## V09

**Tata letak isometrik · 53/100 · tidak** (sedang). Miringkan kisi dekoratif dengan `rotateX` dan `rotateZ` untuk menggambarkan dua kelompok belajar di sampul Home S11. Nama kategori dan tautan tetap mendatar.

- **Pembanding.** Dua judul datar hemat ruang namun tanpa kedalaman. V02 memberi sudut individual tetapi garis kurang seragam. Ilustrasi tetap stabil tetapi sulit diubah per kategori.
- **Bukti.** [Demo dan konstruksi lapisan CSS 3D Lab](https://css3dlab.edgarasneverdauskas.com/models/layers/) · [Video prinsip isometrik School of Motion](https://schoolofmotion.com/blog/secret-to-isometric-mograph-in-after-effects) · [MDN rotateX](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/transform-function/rotateX) · [MDN transform](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform). Transformasi luas sejak 2015. Pratinjau demo memerlukan JavaScript, hanya keterangan dan CSS yang dibaca. Kembali ke kisi datar di layar sempit.
- **Nilai 9 / 17 / 6 / 8 / 7 / 6**. Dua rotasi membentuk sudut berulang tanpa gambar tambahan. Posisi miring menyulitkan penyesuaian lebar dan memberi kesan hubungan yang tidak ada. Uji lagi bila pembaca lebih cepat mengenali kategori.

## V10

**Model 3D penuh · 38/100 · tidak** (tinggi). Sampul S12 bisa memperlihatkan benda dari segala sisi melalui kamera WebGL. Gugur untuk sekarang karena tidak ditemukan modul yang membutuhkan pemeriksaan sisi belakang.

- **Pembanding.** V02 cukup untuk buku tetapi sisinya semu. V05 mengikuti satu lintasan namun perlu banyak bingkai. Foto multi-sudut mudah diganti tetapi rotasi terbatas.
- **Bukti.** [Demo dan panduan kamera model-viewer](https://modelviewer.dev/examples/stagingandcameras/) · [Video pelajaran animasi model Spline](https://spline.design/academy/collections/export-integration-in-spline/create-a-3d-scroll-animation-integrate-into-framer) · [MDN WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API). Pelajaran membahas animasi gulir, bukan kontrol bebas. Peramban modern tetap memerlukan perangkat grafis yang cocok. Sediakan poster berteks jika gagal.
- **Nilai 6 / 19 / 0 / 3 / 6 / 4**. Demo membahas cara kembali ke posisi awal. Kamera, model khusus dan kontrol menambah beban. Buka kembali bila ada benda nyata untuk diputar, dengan muatan terpisah setelah diminta dan kontrol keyboard.

## V11

**Warna kategori berubah halus · 77/100 · pakai** (sedang). Pada sampul modul S12, daftarkan variabel warna dengan `@property` agar aksen gradien bisa beralih di antara dua biru proyek saat kategori berubah. Nama kategori dan tanda pilihan langsung berubah, terpisah dari gradien.

- **Pembanding.** Warna tetap paling sederhana tetapi peralihan mendadak. Transisi warna tunggal cukup untuk bidang polos tetapi tidak mengatur tiap titik gradien. Dua gambar memberi kebebasan bentuk dengan biaya aset tambahan.
- **Bukti.** [Demo Twinkling gradient web.dev](https://web.dev/blog/at-property-baseline) · [Video variabel CSS egghead](https://egghead.io/css-tips-and-tricks-930b/css-use-css-property-to-animate-and-transition-custom-properties) · [MDN @property](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property). Dukungan lintas peramban sejak Juli 2024. Cadangan berupa warna akhir seketika dan label yang sama. Jangan mengandalkan warna sebagai penanda tunggal.
- **Nilai 19 / 15 / 9 / 14 / 10 / 10**. Contoh gradien mengubah nilai dengan CSS, tanpa gambar atau pustaka tambahan. Dua kategori memakai aturan serupa. Kelemahan utamanya adalah perubahan kontras di tengah transisi. Pilih warna tetap jika kontras teks turun di bawah 4,5 banding 1 atau perubahan kategori tidak lebih jelas.

## V12

**Transisi sampul ke detail · 73/100 · cadangan** (sedang). Di S12, beri nama transisi yang unik pada sampul terpilih, lalu ganti tampilan lewat `startViewTransition`. Peramban menghubungkan keadaan lama dan baru agar asal detail tetap jelas.

- **Pembanding.** Navigasi langsung paling cepat tetapi asal kartu hilang. Pemudaran halaman mudah tetapi tidak menunjuk kartu. Dialog menjaga daftar terlihat tetapi perlu pengelolaan fokus tambahan.
- **Bukti.** [Demo dua halaman Jake Archibald](https://simple-vt-demos.jakearchibald.com/1-cross-fade/) · [Video dan pola elemen bersama Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/same-document) · [MDN startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition). Demo dasar memakai pemudaran. Panduan membahas elemen bersama. API dalam satu dokumen tersedia lintas peramban sejak Oktober 2025. Tanpa dukungan atau saat gerak dibatasi, navigasi tetap langsung.
- **Nilai 22 / 18 / 4 / 11 / 9 / 9**. Peramban mengambil cuplikan tampilan, sehingga tidak perlu pustaka animasi tetapi masih ada beban memori. Nama ganda dan fokus yang tertinggal berisiko membingungkan. Pertahankan hanya bila tombol Kembali memulihkan filter, posisi dan fokus kartu semula.

## I01

**Penggeser waktu · 55/100 · tidak (gugur)** (tinggi). Gunakan `range` bertahap untuk meninjau bulan atau level di Home. Pembaca layar harus mendengar nama periode. Data per bulan belum menjadi kebutuhan layar, jadi gugur.

- **Pembanding.** Daftar bulan mudah dipindai tetapi panjang. Tombol sebelumnya dan berikutnya jelas tetapi lambat untuk lompatan. Baris L1–L4 tetap dapat dibaca sekaligus namun tidak menunjukkan waktu.
- **Bukti.** [Demo penggeser waktu WAI](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-seek/) · [Video pembacaan waktu egghead](https://egghead.io/create-an-accessible-audio-player-with-the-html-media-element-and-react-d867/a11y-create-a-human-readable-time-formatter) · [MDN range](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range). Kontrol asli luas sejak Maret 2017. Tampilkan juga nilai dan tombol berlabel agar tidak perlu menyeret.
- **Nilai 15 / 12 / 6 / 9 / 7 / 6**. Demo menggabungkan posisi dan label sebenarnya. Elemen bawaan tidak perlu grafik sendiri tetapi pemetaan waktu dan dukungan sentuh perlu diuji. Tinjau ulang jika riwayat per bulan disetujui.

## I02

**Titik klik pada gambar · 51/100 · tidak** (tinggi). Posisikan tombol bernomor berdasarkan persentase lebar dan tinggi gambar agar detail bagian bisa dibuka. Cocok untuk pengenalan alat, tetapi belum ada materi yang memerlukan titik ini. Gugur tanpa tugas yang sesuai.

- **Pembanding.** Daftar bernomor mudah dibaca namun perlu mencocokkan posisi. Keterangan tetap langsung terlihat tetapi bisa bertumpuk. Potongan gambar memperbesar bagian namun kehilangan konteks.
- **Bukti.** [Demo Image Hotspots H5P](https://h5p.org/image-hotspots) · [Panduan H5P](https://h5p.org/tutorial-image-hotspots) · [Rujukan video Sheridan, bagian Image Hotspots](https://ltsa.sheridancollege.ca/digital-learning-support-hub/h5p-for-teachers/) · [MDN button](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button). Tombol luas sejak Juli 2015. Halaman rujukan video dibuka, pemutar terpisah belum terverifikasi. Sediakan daftar yang sama dan kembalikan fokus setelah detail ditutup.
- **Nilai 17 / 16 / 0 / 6 / 7 / 5**. Contoh H5P mengaitkan gambar dengan judul dan penjelasan. Setiap potongan atau perubahan rasio bisa menggeser titik. Tinjau jika tersedia ilustrasi berizin dengan label yang tetap cocok pada tiga lebar.

## I03

**Pengganti varian kategori · 80/100 · pakai** (sedang). Di Explore S12, gunakan satu kelompok pilihan untuk Semua, Soft Skills atau Supporting Technical Skills bila hanya satu kategori aktif. Tampilkan nama pilihan dan jumlah hasil. Pertahankan filter lain dan URL. Ini kontrol biasa tanpa gerak tambahan.

- **Pembanding.** Daftar pilihan hemat ruang tetapi opsi tersembunyi. Kotak centang dapat menggabungkan kategori tetapi memberi banyak kombinasi. Semua hasil tanpa penyaring mudah ditampilkan tetapi lebih lama dipindai.
- **Bukti.** [Demo grup radio WAI](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio/) · [Video kontrol HTML egghead](https://egghead.io/accessible-cross-browser-css-form-styling-7297/html-5-create-semantic-accessible-html-for-radio-buttons-and-checkboxes) · [MDN radio](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio). Kontrol bawaan luas sejak Juli 2015. Gunakan label, Tab dan panah. Tanpa gaya khusus, lingkaran pilihan masih terlihat.
- **Nilai 24 / 14 / 9 / 14 / 10 / 9**. Satu pilihan aktif mudah diketahui dan kelompok HTML bisa digunakan kembali tanpa pustaka atau gambar. Label panjang harus bisa membungkus. Bila kategori perlu dipilih bersamaan, gunakan kotak centang dan pertahankan kontrak filter.

## I04

**Penyusun paket modul · 44/100 · tidak** (tinggi). Pisahkan modul tersedia dan terpilih, sediakan tombol tambah, hapus dan ubah urutan. Gugur karena rencana belajar buatan peserta belum menjadi fitur yang disetujui.

- **Pembanding.** Saved cocok untuk menyimpan tetapi tanpa urutan. Checklist lebih ringkas namun daftar pilihan bercampur. Rekomendasi Home tidak perlu dirakit tetapi kurang bebas.
- **Bukti.** [Demo dua daftar WAI](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) · [Tutorial video daftar putar Kaltura di FSU](https://support.canvas.fsu.edu/kb/article/1203-kaltura-playlist-overview/) · [Contoh alur Washington University](https://ctl.wustl.edu/kaltura-playlists/) · [MDN select](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/select). Kontrol pilihan luas sejak Juli 2015, sedangkan perpindahan antardaftar butuh logika tambahan. Pakai tombol berlabel dan umumkan hasil tanpa wajib menyeret.
- **Nilai 12 / 11 / 3 / 6 / 7 / 5**. Contoh daftar kursus memiliki urutan, tambah dan hapus. Elemen teks tidak perlu aset tetapi dua daftar harus selalu sinkron dan fokus tidak boleh hilang. Tinjau kembali hanya bila fitur masuk lingkup.

## T01

**Centang vektor yang tergambar · 68/100 · cadangan** (sedang). Ketika lencana S15 diraih, pendekkan jarak kosong garis SVG lewat `stroke-dashoffset` sehingga tanda centang muncul sekali. Status teks muncul langsung.

- **Pembanding.** Centang tetap paling jelas tetapi kurang menonjol. Perubahan warna lebih sederhana namun ambigu tanpa teks. Partikel lebih meriah tetapi bisa menutupi isi.
- **Bukti.** [Demo dan panduan Jake Archibald](https://jakearchibald.com/2013/animated-line-drawing-svg/) · [Video menggambar garis SVG egghead](https://egghead.io/tic-tac-toe-with-css-and-svg-be02/css-use-css-animation-to-draw-svg) · [MDN stroke-dashoffset](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset). Dukungan luas sejak Maret 2020. Demo interaktif perlu SVG atau JavaScript. Tanpa efek, tampilkan garis utuh.
- **Nilai 18 / 14 / 7 / 11 / 9 / 9**. Contoh memakai satu jalur berulang tanpa bingkai gambar. Panjang tiap bentuk perlu disesuaikan. Hindari bila pengguna mengira gerak berulang berarti memperoleh lencana lagi.

## T02

**Partikel perayaan · 43/100 · tidak** (tinggi). Pada perayaan S15, partikel di kanvas menyebar sebentar dari tepi. Biarkan nama pencapaian berada di tengah dan tetap terlihat.

- **Pembanding.** Centang memberi makna tetapi kurang meriah. Bingkai berwarna tenang tetapi perlu label. Lencana diam cukup untuk membaca syarat tanpa menandai momen baru.
- **Bukti.** [Demo Basic Cannon dan Fireworks](https://www.kirilv.com/canvas-confetti/) · [Video konfeti React egghead](https://egghead.io/react-use-react-rewards-to-add-microinteractions-to-react-app-to-reward-users-for-some-actions) · [MDN Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API). Kanvas luas sejak Juli 2015. Lewati seluruh efek bila gerak dibatasi.
- **Nilai 7 / 16 / 0 / 6 / 8 / 6**. Pola semburan dapat diulang, namun jumlah partikel, posisi dan pembersihan kanvas perlu diatur. Distraksi tinggi untuk satu status. Uji ulang hanya bila pemilik memerlukan perayaan sekali dan hasil ukur cukup.

## T03

**Cincin progres bernomor · 81/100 · pakai** (sedang). Di Home S11 tampilkan misalnya “3 dari 4 tahap” di samping lingkaran yang terisi tiga perempat. Panjang busur SVG berasal dari angka yang sama dengan teks. Jangan menebak persen bila total belum tersedia.

- **Pembanding.** Batang lebih mudah dibandingkan lintas kartu tetapi lebar. Angka saja tepat namun kurang cepat dipindai. Segmen bagus untuk sedikit tahap tetapi padat jika banyak.
- **Bukti.** [Demo cincin 25 dan 50 persen](https://shoelace.style/components/progress-ring) · [Konstruksi SVG Codrops](https://tympanus.net/codrops/2014/04/09/how-to-create-a-circular-progress-button/) · [Video cincin CSS Divinector](https://www.divinectorweb.com/2023/10/css-circular-progress-bar-animation.html) · [MDN circle](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/circle) · [MDN garis SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset). Lingkaran luas sejak 2015, offset garis sejak 2020. Video memakai CSS untuk efek serupa, contoh konstruksi memakai SVG. Teks tetap lengkap saat gambar hilang.
- **Nilai 24 / 17 / 7 / 13 / 10 / 10**. Lingkaran dan satu nilai dapat dipakai untuk banyak modul tanpa berkas gambar atau paket. Busur kecil sulit dibedakan. Ganti dengan batang yang ada jika pembaca lebih mudah membandingkan hasilnya. Uji 0%, 100% dan total kosong.

## T04

**Tipografi bergerak · 42/100 · tidak** (tinggi). Tunda kemunculan setiap kata pada judul perayaan S15 dengan `animation-delay`. Pertahankan nama level sebagai kalimat utuh untuk pembaca layar.

- **Pembanding.** Judul tebal langsung terbaca tetapi statis. Pemudaran satu baris sederhana tetapi menunda bacaan. Centang bergerak menjaga kalimat tetap utuh tetapi membutuhkan ikon.
- **Bukti.** [Demo Moving Letters](https://tobiasahlin.com/moving-letters/) · [Video dan transkrip Webflow, bagian Stagger](https://university.webflow.com/videos/create-a-gsap-powered-timeline-animation) · [MDN animation-delay](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-delay). Penundaan CSS luas sejak September 2015. Tanpa animasi langsung tampilkan seluruh judul.
- **Nilai 5 / 16 / 3 / 7 / 6 / 5**. Demo mengatur tiap huruf. Jeda CSS tanpa gambar tetap membutuhkan pemisahan kata dan penyesuaian untuk judul panjang. Jangan pakai selama judul lambat terbaca atau pecah di HP.

## T05

**Batang perbandingan dengan simpulan · 64/100 · cadangan** (sedang). Di laporan S18 dan S29, mulai dari satu pertanyaan, misalnya modul mana yang paling banyak selesai. Urutkan batang SVG mendatar dari nol, tulis jumlah dan sediakan tabel. Hanya grafik statis di admin.

- **Pembanding.** Tabel lebih tepat untuk angka tetapi lambat untuk peringkat. Ringkasan kalimat cocok satu hasil tetapi menyembunyikan sisanya. Grafik garis menunjukkan waktu tetapi memberi hubungan palsu untuk kategori.
- **Bukti.** [Demo D3 di Observable](https://observablehq.com/@d3/horizontal-bar-chart) · [Video membuat batang SVG di React](https://egghead.io/kyle-shevlin-s-blog-lessons-33db/javascript-build-a-bar-chart-with-svg-from-scratch-with-react) · [MDN rect](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/rect). Persegi SVG luas sejak Juli 2015. Tabel dan simpulan tetap lengkap tanpa grafik.
- **Nilai 19 / 12 / 6 / 10 / 9 / 8**. Batang berulang cukup dengan perubahan lebar, tanpa gambar eksternal. Skala dan label harus dirawat. Pertahankan tabel saja jika jumlah berbeda karena ukuran kelompok atau periode tidak setara.

## T06

**Video transparan · 35/100 · tidak** (tinggi). Kanal alfa mengatur bagian video yang memperlihatkan latar di bawahnya. Contohnya perayaan S15 di atas warna halaman. Format yang salah dapat menampilkan kotak pekat.

- **Pembanding.** SVG mempertahankan tepi tetapi perlu bentuk vektor. Partikel lebih bervariasi namun perlu hitungan. Poster transparan paling mudah tetapi diam.
- **Bukti.** [Demo video alfa simpl.info](https://simpl.info/videoalpha/) · [Video dan transkrip WWDC19](https://developer.apple.com/videos/play/wwdc2019/506/) · [Panduan WebM Chrome](https://developer.chrome.com/blog/alpha-transparency-in-chrome-video). Chrome mendokumentasikan WebM alfa sejak versi 31. Apple mendokumentasikan HEVC alfa mulai iOS 13 dan macOS Catalina. Kecocokan kombinasi kodek dan peramban lain belum terverifikasi.
- **Nilai 4 / 17 / 0 / 3 / 7 / 4**. Kedua sumber membahas jalur enkode berbeda untuk satu tampilan. Penyimpanan dan dekode tidak sepadan. Tampilkan poster statis. Nilai kembali bila ada materi berizin yang benar-benar memerlukan tembus pandang.

## T07

**Jejak tahap berlabel · 68/100 · cadangan** (sedang). Pada detail S12 bedakan tahap selesai, saat ini dan terkunci dalam daftar berurutan. Tambahkan teks penyebab kunci. Tidak perlu animasi.

- **Pembanding.** Persen ringkas tetapi tanpa nama tahap. Tab langsung berpindah tetapi mudah dianggap semua tahap terbuka. Daftar polos menampung judul panjang namun posisi saat ini kurang jelas.
- **Bukti.** [Demo indikator langkah USWDS](https://designsystem.digital.gov/components/step-indicator/) · [Video progres bertahap](https://www.geeksforgeeks.org/videos/how-to-create-a-multi-step-progress-bar-in-html-css-and-javascript/) · [MDN daftar berurutan](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/ol). Daftar HTML luas sejak Juli 2015. Gunakan teks status dan tandai langkah kini dengan `aria-current="step"` bila urutan tunggal berlaku.
- **Nilai 20 / 11 / 7 / 11 / 10 / 9**. Contoh lima langkah memakai label berulang tanpa aset. Untuk jalur fleksibel tampilan linear dapat menyiratkan kunci yang keliru. Tetap dengan daftar biasa bila ada beberapa tahap aktif.

## T08

**Potongan sampul sesuai layar · 65/100 · cadangan** (sedang). Pada S10–S12, `picture` memilih potongan lebar untuk laptop dan potongan lebih dekat untuk HP. Jaga subjek tetap terlihat. Judul tetap berupa teks halaman.

- **Pembanding.** Satu gambar dengan `object-position` lebih mudah tetapi fokus bisa terpotong. `srcset` menghemat resolusi tanpa mengubah komposisi. Ikon kategori ringan tetapi tidak spesifik.
- **Bukti.** [Demo Try it dan dokumen MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture) · [Video desain responsif web.dev](https://web.dev/shows/designing-in-the-browser/KBQz1OSpRv8) · [Contoh pemotongan subjek](https://web.dev/learn/images/prescriptive). Elemen tersedia luas sejak Maret 2016. Pertahankan `img` dengan teks alternatif yang sesuai dan latar cadangan saat gagal.
- **Nilai 18 / 14 / 5 / 9 / 10 / 9**. Pemilihan sumber dilakukan peramban tanpa logika pemotongan di aplikasi. Dua versi memerlukan pemeriksaan hak dan pemeliharaan ganda. Gunakan hanya bila satu potongan gagal pada lebar 390 px.

## T09

**Peta pengetahuan · 38/100 · tidak** (tinggi). Hubungkan judul yang berkaitan sebagai simpul dan garis. Obsidian memakai pola ini untuk catatan. Gugur karena [keputusan proyek](../KEPUTUSAN.md) menunda peta pengetahuan.

- **Pembanding.** Pencarian tepat untuk judul yang dikenal tetapi lemah untuk penemuan. Rak kategori mudah dipindai namun relasi lintas topik hilang. Tautan terkait ringkas tetapi perlu kurasi.
- **Bukti.** [Demo jaringan D3](https://observablehq.com/@d3/force-directed-graph) · [Video penataan jaringan egghead](https://egghead.io/creating-a-d3-force-layout-in-react-eba76101) · [Dokumentasi simulasi D3](https://d3js.org/d3-force) · [Graph view Obsidian](https://obsidian.md/help/Plugins/Graph%2Bview) · [MDN line](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/line). Garis SVG luas sejak Juli 2015. Simulasi dan kompatibilitas perangkat belum diuji. Daftar judul tetap jalur utama.
- **Nilai 10 / 16 / 0 / 3 / 5 / 4**. Contoh mengatur posisi simpul melalui simulasi. Hubungan baru, fokus dan tumpang tindih butuh perawatan. Hanya pertimbangkan jika pemilik membuka kembali keputusan dan tersedia hubungan materi yang teruji.
