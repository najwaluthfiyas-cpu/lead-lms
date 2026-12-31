import type { CompetencyLevel, KnowledgeContentFormat } from '../shared/types';

export const kinds = [
  'Article & Short Reads', 'Video', 'E-book', 'Presentation & Training Materials',
  'Template & Tools', 'Practical Guide', 'Tips & Best Practices', 'FAQ',
] as const;

// Level dan bidang adalah rekomendasi untuk demo. Tanggal pemeriksaan memakai WIB.
type Source = [
  id: number, type: typeof kinds[number], field: 'soft' | 'technical', level: CompetencyLevel,
  language: 'id' | 'en', provider: string, topic: string, title: string, summary: string,
  url: string, checkedAt: string, license?: string, format?: KnowledgeContentFormat,
];

export const sources: Source[] = [
  [8, "FAQ", "technical", "L1", "id", "Bantuan Editor Google Dokumen", "Pengurutan data", "Bagaimana agar judul kolom tidak ikut diurutkan?", "Di Google Spreadsheet, pilih rentang tabel. Buka opsi pengurutan lanjutan dan tandai baris pertama sebagai header sebelum memilih kolom pengurutan.", "https://support.google.com/docs/answer/3540681?hl=id", "2026-12-31"],
  [9, "FAQ", "soft", "L1", "id", "Bantuan Editor Google Dokumen", "Umpan balik", "Bagaimana memberi masukan untuk satu kalimat saja?", "Sorot kalimat di Google Dokumen, pilih Tambahkan komentar, lalu tulis saran dan klik Komentar. Rekan bisa langsung melihat bagian yang dimaksud.", "https://support.google.com/docs/answer/65129?hl=id", "2026-12-31"],
  [10, "FAQ", "technical", "L1", "id", "Bantuan Editor Google Dokumen", "Pembekuan baris", "Bagaimana agar judul kolom tetap terlihat saat tabel digulir?", "Di Google Spreadsheet pada komputer, pilih baris pertama yang berisi judul. Buka Lihat → Bekukan, lalu pilih satu baris.", "https://support.google.com/docs/answer/9060449?hl=id", "2026-12-31"],
  [11, "FAQ", "soft", "L1", "id", "Bantuan Editor Google Dokumen", "Usulan revisi", "Bagaimana mengusulkan revisi tanpa langsung mengubah tulisan rekan?", "Di Google Dokumen, buka menu Pengeditan dan pilih Pemberian saran. Ketik revisi agar pemilik dokumen bisa meninjaunya sebelum menerima perubahan.", "https://support.google.com/docs/answer/6033474?hl=id", "2026-12-31"],
  [12, "FAQ", "soft", "L1", "id", "Bantuan Editor Google Dokumen", "Riwayat tim", "Bagaimana meninjau perubahan yang dibuat tim?", "Jika punya izin edit, buka dokumen di komputer dan klik Terakhir diedit di kanan atas. Pilih versi sebelumnya untuk membandingkan perubahan.", "https://support.google.com/docs/answer/190843?hl=id", "2026-12-31"],
  [13, "FAQ", "soft", "L1", "id", "Bantuan Editor Google Dokumen", "Pembagian tugas", "Bagaimana meminta rekan meninjau sel tertentu?", "Tambahkan komentar pada sel. Ketik tanda tambah diikuti alamat email rekan agar ia menerima pesan dan tautan ke lembar kerja.", "https://support.google.com/docs/answer/9331169?hl=id", "2026-12-31"],
  [14, "FAQ", "soft", "L1", "id", "Bantuan Editor Google Dokumen", "Tanya jawab", "Bagaimana menampung pertanyaan saat presentasi?", "Di Google Slide, buka menu di samping Slideshow dan pilih Tampilan Presenter. Di Alat audiens, pilih Mulai sesi baru.", "https://support.google.com/docs/answer/6386827?hl=id", "2026-12-31"],
  [15, "FAQ", "technical", "L1", "id", "Bantuan Editor Google Dokumen", "Validasi data", "Bagaimana menyeragamkan isian status tugas?", "Buat dropdown pada sel status. Di aturan validasi, masukkan pilihan seperti Baru dan Selesai atau ambil daftar dari rentang sel.", "https://support.google.com/docs/answer/186103?hl=id", "2026-12-31"],
  [16, "FAQ", "technical", "L1", "id", "Bantuan Editor Google Dokumen", "Analisis data", "Mengapa sebagian nilai hilang dari hasil QUERY?", "Cek tipe data tiap kolom. Jika teks dan angka bercampur, QUERY mengikuti tipe yang paling banyak muncul dan menganggap nilai tipe lain kosong.", "https://support.google.com/docs/answer/3093343?hl=id", "2026-12-31"],
  [17, "FAQ", "technical", "L1", "id", "Bantuan Editor Google Dokumen", "Tabel", "Bagaimana membuat tabel di slide?", "Di komputer, buka slide lalu pilih Sisipkan → Tabel. Tentukan jumlah kolom dan baris sesuai data yang akan dibandingkan.", "https://support.google.com/docs/answer/1696711?hl=id", "2026-12-31"],

  [6,"Practical Guide", "soft", "L2", "en", "Atlassian", "Refleksi tim", "Meninjau satu sprint", "Ajak tim menandai praktik yang membantu dan memilih satu perbaikan untuk sprint berikutnya.", "https://www.atlassian.com/team-playbook/plays/retrospective", "2026-12-31"],
  [18,"Practical Guide", "soft", "L2", "en", "Atlassian", "Kerja sama", "Menyepakati tanggung jawab", "Bandingkan tugas yang dipahami setiap anggota dengan harapan tim, lalu cari pekerjaan tanpa penanggung jawab.", "https://www.atlassian.com/team-playbook/plays/roles-and-responsibilities", "2026-12-31"],
  [19,"Practical Guide", "soft", "L2", "en", "Atlassian", "Rapat", "Membuka proyek bersama", "Siapkan agenda pertemuan awal agar setiap anggota memahami tujuan proyek dan langkah pertamanya.", "https://www.atlassian.com/team-playbook/plays/project-kickoff", "2026-12-31"],
  [20,"Practical Guide", "soft", "L2", "en", "Atlassian", "Komunikasi", "Membuat kesepakatan kerja", "Rundingkan cara tim berbagi kabar, menjawab pesan dan menangani perubahan jadwal.", "https://www.atlassian.com/team-playbook/plays/working-agreements", "2026-12-31"],
  [21,"Practical Guide", "soft", "L3", "en", "Atlassian", "Perencanaan", "Mengantisipasi hambatan proyek", "Bayangkan proyek gagal. Kumpulkan penyebab yang mungkin terjadi dan sepakati tindakan pencegahan.", "https://www.atlassian.com/team-playbook/plays/pre-mortem", "2026-12-31"],
  [22,"Practical Guide", "technical", "L1", "id", "Google", "Grafik", "Membuat grafik dari tabel", "Pilih rentang angka, sisipkan diagram lalu ubah jenisnya untuk membandingkan hasil antarperiode.", "https://support.google.com/docs/answer/63824?hl=id", "2026-12-31"],
  [23,"Practical Guide", "technical", "L2", "id", "Google", "Analisis data", "Merangkum penjualan dengan tabel pivot", "Kelompokkan transaksi per bulan dan bandingkan total tiap kelompok tanpa mengubah tabel sumber.", "https://support.google.com/docs/answer/1272900?hl=id", "2026-12-31"],
  [24,"Practical Guide", "technical", "L1", "id", "Google", "Presentasi", "Memasukkan media ke slide", "Pilih gambar atau video untuk memperjelas contoh, lalu sesuaikan letaknya pada slide.", "https://support.google.com/docs/answer/97447?hl=id", "2026-12-31"],
  [25,"Practical Guide", "technical", "L2", "id", "Google", "Validasi", "Membersihkan daftar ganda", "Pisahkan teks ke beberapa kolom dan periksa spasi berlebih sebelum menyingkirkan baris yang sama.", "https://support.google.com/docs/answer/6325535?hl=id", "2026-12-31"],
  [26,"Practical Guide", "technical", "L3", "id", "Google", "Rumus", "Mencari nilai berdasarkan kode", "Gunakan VLOOKUP untuk mencocokkan kode di kolom pertama dengan informasi pada kolom lain.", "https://support.google.com/docs/answer/3093318?hl=id", "2026-12-31"],
];
