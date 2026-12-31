// Latihan asli LEAD. Teks ini juga menjadi alternatif bagi pemutar tanpa suara.
export const practiceVideos: Record<number, { url: string; question: string; answer: string }> = {
  2: {
    url: new URL('./2.webm', import.meta.url).href,
    question: 'Seorang rekan berkata, “Pekan ini berat.” Apa respons pertamamu?',
    answer: 'Tanyakan, “Mau aku dengarkan dulu atau kita cari jalan keluar bersama?”',
  },
  72: {
    url: new URL('./72.webm', import.meta.url).href,
    question: 'Laporan terlambat dua kali. Bagaimana membuka percakapan?',
    answer: 'Mulai dengan fakta. “Dua laporan tiba setelah rapat. Apa yang menghambatmu?”',
  },
  73: {
    url: new URL('./73.webm', import.meta.url).href,
    question: 'Rekanmu punya ide yang berbeda. Apa yang perlu kamu cek?',
    answer: 'Ulangi inti idenya dengan bahasamu. Tanyakan apakah kamu sudah memahaminya.',
  },
  74: {
    url: new URL('./74.webm', import.meta.url).href,
    question: 'Dalam rapat, kamu terus menjawab pertanyaan sendiri. Apa yang bisa diubah?',
    answer: 'Ajukan satu pertanyaan terbuka. Beri jeda agar orang lain sempat menjawab.',
  },
  75: {
    url: new URL('./75.webm', import.meta.url).href,
    question: 'Seorang anggota baru menemukan kesalahan. Bagaimana kamu merespons?',
    answer: 'Akui kontribusinya. Ajak ia menunjukkan cara memeriksa kesalahan serupa.',
  },
  76: {
    url: new URL('./76.webm', import.meta.url).href,
    question: 'Judul muncul perlahan. Lalu layar bergeser ke slide kedua. Mana transisi?',
    answer: 'Pergeseran antarslide adalah transisi. Efek pada judul adalah animasi objek.',
  },
  77: {
    url: new URL('./77.webm', import.meta.url).href,
    question: 'Di mana kamu menyimpan pesanan dan memilih yang belum dikirim?',
    answer: 'Simpan pesanan di tabel. Gunakan kueri untuk memilih pesanan yang belum dikirim.',
  },
  78: {
    url: new URL('./78.webm', import.meta.url).href,
    question: 'Satu pelanggan membuat tiga pesanan. Perlukah tiga salinan alamatnya?',
    answer: 'Simpan alamat di tabel pelanggan. Rujuk ID pelanggan yang sama di tiga baris pesanan.',
  },
  79: {
    url: new URL('./79.webm', import.meta.url).href,
    question: 'Kode barang 0042 berubah menjadi 42. Bagaimana menjaga dua nol di depan?',
    answer: 'Pilih tipe teks sebelum memasukkan kode. Gunakan angka untuk nilai yang dihitung.',
  },
  80: {
    url: new URL('./80.webm', import.meta.url).href,
    question: 'Templat menandai tugas tertunda dengan warna. Apa yang kurang?',
    answer: 'Tambahkan kolom Status dengan teks “Tertunda”. Jangan mengandalkan warna saja.',
  },
}
