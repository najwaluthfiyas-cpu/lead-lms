# Isi contoh

Tujuannya membuat layar terasa nyata saat dilihat. Semua isi ini diberi penanda "Contoh".

## Target
Minimal **10 entri untuk tiap jenis**, total minimal 80:

| Jenis | Cari di | Thumbnail |
|---|---|---|
| Video | YouTube: kanal resmi, universitas, lembaga | Dari oEmbed atau `i.ytimg.com/vi/ID/hqdefault.jpg` |
| E-book | Daftar di bawah, lalu OpenStax, Open Textbook Library | Sampul resmi dari penerbit atau Open Library Covers |
| Presentation & Training Materials | MIT OpenCourseWare, lembaga pemerintah, universitas | Gambar pratinjau resmi halaman |
| Template & Tools | Microsoft Create, Google Workspace, Atlassian | Gambar pratinjau resmi |
| Article & Short Reads | Situs penerbit yang bisa dibuka tanpa bayar | Gambar `og:image` artikel |
| Practical Guide | Microsoft Learn, Google, Atlassian Playbook | Gambar `og:image` |
| Tips & Best Practices | Sumber resmi pembuat alat atau universitas | Gambar `og:image` |
| FAQ | Halaman bantuan resmi. Tulis tanya jawab dengan kalimat sendiri | Ikon proyek, tidak perlu foto |

Topik seimbang: separuh Soft Skills (komunikasi, kepemimpinan, umpan balik, manajemen waktu, kerja sama), separuh Supporting Technical Skills (Excel, analisis data, presentasi, dasar AI, keamanan digital). Utamakan Bahasa Indonesia minimal 3 per jenis bila tersedia.

## Bentuk data
Pakai tipe yang sudah ada di `src/shared/types.ts`. Informasi yang harus tersedia:

`id`, `type`, `title`, `summary` (tulis sendiri, maksimal 160 karakter), `url`, `thumbnailUrl`, `thumbnailSource`, `provider`, `category`, `level`, `durationMinutes` bila diketahui, `language`, `license` bila tertulis, `checkedAt`.

## Aturan
- Buka setiap tautan. Jangan menulis tautan dari ingatan. Yang tidak bisa dibuka tidak dimasukkan.
- Jangan mengarang durasi, penulis, rating, atau jumlah penonton. Kosongkan bila tidak ada.
- Hanya sumber yang memang dibagikan resmi. Jangan memakai situs unduhan buku bajakan.
- Thumbnail dan sampul ditautkan dari sumbernya, tidak disalin ke repo. Siapkan gambar cadangan buatan proyek.
- Catat hasil pemeriksaan di `docs/SUMBER-CONTOH.md`: judul, tautan, status buka, tanggal, sumber gambar.
- Rujukan: [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers), [YouTube thumbnails](https://developers.google.com/youtube/v3/docs/thumbnails), [oEmbed](https://oembed.com/).

## E-book dari Google Drive pemilik
Enam berkas ini sudah dibuka dan cocok untuk contoh. Tautan berikut adalah salinan di Drive pemilik. **Utamakan halaman resmi penerbit bila ditemukan**, dan simpan tautan Drive sebagai cadangan. "Gratis dibaca" bukan berarti boleh disalin ulang.

| Judul | Pembuat | Topik | Tautan |
|---|---|---|---|
| The Beginner's Guide to OKR | Felipe Castro | Menetapkan sasaran | [Buka](https://drive.google.com/file/d/1NRittWrAgXq0d_kHhpqP-cjQ40EAgPXS/view) |
| The Definitive Guide to OKRs | Atlassian, 2020 | Menetapkan sasaran | [Buka](https://drive.google.com/file/d/1ZIbyhvj7jVz3oIUXBlP5trzyYT_Fgtql/view) |
| The Starter's Guide to OKRs | Step Advisory | Menetapkan sasaran | [Buka](https://drive.google.com/file/d/1U-W5L4dOHTO44ovY0rjSIVh9GRThkf1m/view) |
| DISC: The Universal Language of Observable Behaviour | TTI Success Insights, 2018 | Komunikasi | [Buka](https://drive.google.com/file/d/1URpg8tr-YnxywgDL41iwPHw1Z9kg6IH3/view) |
| Logic Model Development Guide | W.K. Kellogg Foundation, 2004 | Perencanaan program | [Buka](https://drive.google.com/file/d/1t7Q7NMRVQV7pr0ZvO2k9Ns22PtAcrdWp/view) |
| Panduan Penyusunan SOP | Kantor Penjaminan Mutu ITS, 2019 | Proses kerja | [Buka](https://drive.google.com/file/d/1m8QNZktNT7VwF0gM4iM75utvx4wIx4_u/view) |

Tiga buku terbuka untuk melengkapi. Periksa lisensi di halaman masing-masing:
- [Principles of Management, OpenStax](https://openstax.org/details/books/principles-management)
- [Organizational Behavior, OpenStax](https://openstax.org/details/books/organizational-behavior)
- [Workplace Software and Skills, OpenStax](https://openstax.org/books/workplace-software-skills/pages/preface)

Cari minimal satu lagi untuk mencapai 10, sebaiknya tentang analisis data atau AI. Sampul semua buku dicari oleh ChatGPT.
