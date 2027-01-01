# S26 · Penyunting modul Academy

## Premis dan kritik sebelum perubahan

- S18 memakai editor Sample terpisah. PATCH server mengganti semua tahap dan langsung mengubah versi peserta. Tombol tinjauan di browser belum melindungi API. S24 dan S25 bergantung pada kunci tahap tetap. Dua CHECK lama dan beberapa respons mengunci feedback ke false.
- [Zod 4](https://zod.dev/api) mendukung objek ketat dan pilihan berdasarkan tipe. Bentuk JSON saja belum membuktikan bahwa kriteria bonus sesuai tahap, pilihan berbeda, isi lengkap atau hak materi jelas. Bedakan draf yang aman dari syarat terbit.
- [React DOM](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) menjelaskan bahaya HTML mentah. Batasi format ke struktur blok dan gaya teks yang dikenal. Tolak markup pada masukan baru dan tampilkan teks lama sebagai anak React. Menghapus tag dengan pola teks tidak cukup aman untuk menerima HTML.
- [URL](https://developer.mozilla.org/en-US/docs/Web/API/URL) memisahkan asal, jalur dan kredensial. Awalan https atau kecocokan sebagian nama situs belum cukup. Batasi asal dan jalur, tanpa memuat sumber eksternal otomatis. Izin teknis situs tidak membuktikan hak pemakaian.
- [If-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match) membahas pembaruan yang saling menimpa. Bandingkan revisi dari badan permintaan di bawah [kunci PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html#LOCKING-ROWS). Kunci saja tetap memungkinkan tab lama menimpa tulisan baru. [Identitas daftar React](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key) juga relevan bagi soal dan tahap. Nomor urut berubah saat dipindah, sehingga tidak cocok sebagai identitas jawaban atau bonus.
