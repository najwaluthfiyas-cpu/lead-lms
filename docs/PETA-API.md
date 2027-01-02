# Peta API tampilan

Sesi 1 mencakup 76 pemanggilan dan satu definisi `authFetch` di [firebase.ts](../src/lib/firebase.ts). Tiga panggilan memilih satu dari dua alamat. Parameter pencarian tidak ditampilkan. Kolom terakhir menunjuk pemakai respons di tampilan.

Lihat [tipe bersama](../src/shared/types.ts), [profil dan Home](../src/demo/index.ts), serta [katalog dan bookmark](../src/demo/catalog.ts). Status **Belum** menandai jalur lama yang belum disimulasikan dalam tabel awal. S18 menolak permintaan admin di luar cakupan dengan 403. Bookmark hanya berlaku sampai halaman dimuat ulang.

## S27 · Alur peserta

Tetap [85 operasi](API-S23.md). [Kontrak bersama](../tests/learning-contract.mjs) menguji bagian JSON yang digunakan peserta pada [demo](../src/demo/contracts.test.mjs) dan [dua proses API](../tests/learning-flow.mjs). Server menentukan akun dan peran dari sesi. Akses modul peserta tetap khusus Employee. Kunci soal, pembahasan dan konfigurasi bonus privat tidak masuk ke detail peserta. Demo mempunyai pembahasan latihan sendiri setelah penilaian.

| Jalur di bawah `/api` | Perubahan atau cara membaca |
|---|---|
| GET `learning/modules?search=…` | Hanya publikasi. Cari teks pada kode, judul, ringkasan dan topik, termasuk karakter literal `%` dan `_`. Ctrl+K menggabungkan menu dengan maksimal delapan hasil modul untuk peserta. Jawaban lama diabaikan. Explore memakai `learning/categories`. |
| GET `employee/home-dashboard` | `snapshot.allPublishedCompleted` benar jika ada publikasi dan semuanya telah diselesaikan. Riwayat lama tetap dihitung terpisah. `employee/knowledge-personal` membedakan riwayat akses dari Saved. |
| GET `employee/my-learning` dan `employee/learning-summary` | Rekaman modul memisahkan `awardedXp` dan `bonusXp`. Di server, `recentXpTransactions` berisi maksimal sepuluh transaksi terakhir pemilik. `totalXp`, level dan streak dihitung dari keseluruhan riwayat sesuai S25. |
| POST `learning/modules/{id}/evaluation/attempt` | Kirim `answers` dan `previousAttemptId` berupa ID percobaan terakhir yang terlihat atau `null` untuk pertama. Pemeriksaan berlangsung di bawah kunci progres. Bila sudah berubah, 409 `STALE_RESPONSE`, muat ulang progres sebelum memulai percobaan berikutnya. Klien lama tanpa properti itu tetap mencatat setiap percobaan. Sukses memberi `{detail, result, granted}`. |
| PUT `learning/modules/{id}/feedback` | `{detail, granted}` seperti kiriman tahap dan worksheet. `granted` hanya berisi tambahan `baseXp` dan `bonusXp` akibat permintaan itu. Feedback wajib dapat menyelesaikan syarat terakhir. Pengiriman ulang tidak menambah XP. |

Detail, pendaftaran, posisi, aktivitas dan worksheet mempertahankan aturan S24–26. Kesalahan dibaca dari `error` dan `code` bila tersedia. Saat identitas tidak sah, hentikan akses dan verifikasi ulang. Penolakan peran pada satu fitur tidak membuka atau mencabut izin lain. `/sample-session` hanya milik [peluncur lokal](../tests/local/server.mjs), di luar API aplikasi dan 404 pada produksi. [Cara uji](UJI-S27.md).

## S26 · Penyunting modul

[85 operasi](API-S23.md) tetap. Jalur admin modul hanya untuk Learning Academy. Perubahan memerlukan identitas Sample aktif dan peran diperiksa kembali dalam transaksi. System Admin, termasuk dengan peran Academy sekunder, tidak mendapat akses. Supervisor tetap izin Employee. [Validasi](../src/db/authoring-validation.ts) · [transaksi](../src/db/authoring.ts) · [tes HTTP](../tests/authoring.mjs).

| Permintaan | Aturan server |
|---|---|
| GET `/api/admin/modules` dan `/api/admin/modules/{id}` | Daftar dan detail memuat `revision`, `hasDraft` dan status katalog. Detail memilih draf terbaru jika ada. Status published bisa berdampingan dengan draf. Legacy mulai revisi 0. Hanya detail Academy memuat kunci, pembahasan dan catatan hak. |
| POST `/api/admin/modules` | Kirim [AdminModuleUpsertInput](../src/shared/types.ts) dengan kode unik 2–40 karakter. Menyimpan draf, balasan 201 dengan `module.id` dan revisi. Tujuan, soal atau sumber yang belum lengkap menghalangi terbit. |
| PATCH `/api/admin/modules/{id}` | Kirim seluruh formulir dan `revision` terakhir. Nomor naik dan tinjauan sebelumnya gugur. Pertahankan ID, kunci dan jenis tahap yang sudah ada di tabel tahap. Urutan array menentukan sortOrder. Revisi lama, benturan kode atau penggantian identitas mendapat 409. Buka ulang draf terbaru sebelum menyunting lagi. |
| POST `/api/admin/modules/{id}/status` | Tinjau dengan `status: reviewed`, revisi tersimpan dan empat konfirmasi true untuk `accuracy`, `relevance`, `rights`, `sampleOnly`. Academy yang meninjau mengirim `status: published` dan revisi yang sama. Kedua langkah memvalidasi isi dan hak. Publikasi, aturan bonus, rekaman versi dan audit berada dalam satu transaksi. Arsipkan dengan `status: archived` dan revisi. |
| GET `/api/learning/modules` dan `/api/learning/modules/{id}` | Hanya versi terbit, `feedbackIsMandatory` boolean. Detail menyajikan blok dan pertanyaan publik tanpa kunci, pembahasan, hak internal atau kriteria bonus. Pratinjau editor hanya merender komponen lokal, tanpa pendaftaran, penilaian, posisi atau XP. |
| PUT `/api/learning/modules/{id}/feedback` | Rating 1–5 dan komentar opsional. Tolak tanpa tahap, pendaftaran, atau saat terkunci. Untuk feedback wajib, periksa syarat Base XP di transaksi pertama. Lihat `detail.completion` dan `detail.progress`. Referensi gamifikasi umum kini menyatakan `notes.feedbackPolicy` bernilai `per_module`. |

- `stages[].blocks` berisi `type` dan `text`. Tipe text mengenal style plain, bold, italic. Callout dan activity berisi pesan. Activity berada di tahap aktivitas. Image, video dan document memerlukan url Sample HTTPS berkas png/jpg/webp, mp4 atau pdf pada example.invalid. Pemutar menampilkan kartu tanpa membuka URL. `contentBody` lama ditampilkan sebagai teks literal. Format masukan baru tidak menerima HTML.
- `activityConfig.questions` berisi ID unik, prompt, 2–6 pilihan berbeda, `correctIndex` berbasis nol dan pembahasan `explanation` opsional. Minimal satu soal untuk evaluasi wajib. Tahap worksheet, evaluasi dan feedback masing-masing maksimal satu, cocokkan isRequired dengan opsi modul.
- `rights` menyimpan `source`, `usage`, `confirmed` dan `download`. Dua catatan pertama dan konfirmasi wajib untuk terbit. Izin unduh mati secara bawaan. Hak yang belum jelas tetap draf. [S28](sesi/C-belajar-admin.md#s28) menegakkan akses unduh sumber daya.
- Untuk bonus aktif, kirim `activityConfig.bonus` dengan enabled true, amount bilangan bulat positif yang dapat disimpan oleh kolom integer dan criterion `stage_completed` atau `worksheet_submitted` sesuai jenis opsional. Hilangkan bonus untuk mematikannya. Draf tidak mengubah xp_rules. Saat terbit, aturan aktif dan data pengesahan harus cocok. Perubahan peran penerbit setelah itu tidak membatalkan versi tersebut. Aturan pra-S26 tanpa bukti terbit mengikuti pemeriksaan peran lama. Tidak ada penghitungan ulang riwayat.
- Demo tetap lokal, simpan manual dan publikasi simulasi. Gunakan server Sample untuk bukti persistensi, pemisahan draf, hak dan bonus. [Bukti S26](UJI-S26.md).

## S25 · Nilai dan XP

[85 operasi dan akses S23](API-S23.md) tetap. Tidak ada alamat, peran atau akses tambahan. [Kontrak bersama](../src/shared/types.ts) dan [pengujian](../tests/gamification.mjs).

| Permintaan | Data dan aturan |
|---|---|
| POST `/api/learning/modules/{id}/evaluation/attempt` | Employee terdaftar, tahap terbuka. Kirim `answers` berupa objek ID soal ke indeks pilihan. Setiap kiriman server yang sah menjadi satu usaha, termasuk saat nilai sama. Server menilai, membulatkan persentase seperti sebelumnya dan membandingkannya dengan batas modul secara inklusif. `result.attempt` menggambarkan usaha ini. `completion.awardedXp` adalah total Base XP untuk modul. Gagal tidak membatalkan kelulusan. |
| GET `/api/learning/modules/{id}` dan `/api/employee/my-learning` | `detail.bestEvaluationScore` dan `myLearning.records[].bestEvaluationScore` berisi persentase terbaik milik peserta atau null. `latestEvaluationAttempt`, `latestEvaluationScore`, waktu terakhir dan jumlah usaha tetap tersedia. Jawaban evaluasi dan kunci tidak disertakan. |
| GET `/api/employee/home-dashboard`, `/api/employee/learning-summary`, `/api/admin/users/{userId}/learning-summary` | `dashboard.gamification` dan `summary` berbagi `totalXp`, `level` dan `streak`. Admin mengikuti izin Academy. Jumlah semua transaksi menentukan level. `level.milestones` memuat ambang aktif, `current` dan `next` menunjukkan posisi. Belum di-seed berarti pending. `next` null pada level teratas. `recentWeeks` mencakup delapan minggu ISO WIB berurutan, layar memakai empat terakhir. Tujuan minggu ini mengikuti `active` terakhir. |
| GET `/api/admin/registry` dan `/api/reference/gamification` | Registri Academy memakai [jumlah yang sama](../src/db/metrics.ts). Referensi terautentikasi menambahkan `levels` serta mempertahankan jumlah dan aturan. Seed menetapkan enam level dan tiga aturan dasar. Bonus mati secara bawaan. Referensi umum hanya menampilkan aturan dasar. |

Home dan My Learning membandingkan kunci tahap wajib yang selesai dengan daftar tahap wajib. Pekerjaan opsional tetap tercatat terpisah.

Balasan penyelesaian tahap, simpan worksheet dan kiriman evaluasi memuat `granted.baseXp` dan `granted.bonusXp` untuk transaksi baru permintaan tersebut. Draf, kiriman yang diulang tanpa pemberian baru dan percobaan gagal menghasilkan nol. `completion.awardedXp` dan `records[].awardedXp` tetap Base XP historis. `bonusXp` di kedua objek adalah jumlah bonus modul yang tercatat. Total peserta selalu berasal dari seluruh transaksi.

Kontrak internal [mesin bonus](../src/db/bonus.ts) memakai konfigurasi tahap terbit `activityConfig.bonus` dengan `enabled: true` dan `criterion` tepat `stage_completed` untuk aktivitas atau `worksheet_submitted` untuk worksheet. Syarat tersebut hanya terpenuhi setelah validasi server. Aturan aktif bertipe bonus tanpa tier harus eligible, berjumlah bulat positif dan ditautkan melalui `updated_by` ke peran Learning Academy. Kode aturan `bonus:module:{id}:activity:{stageKey}` atau `bonus:module:{id}:worksheet` mengikat cakupan. Kunci transaksi menambahkan pengguna dan tidak memakai ID percobaan atau ID peristiwa. Setiap transaksi menyimpan referensi peristiwa dan aturan. S25 tidak membuka rute pengaturan, menambahkan contoh ke seed, atau memberikan hak konfigurasi melalui kiriman peserta.

Sample menggunakan memori tab. Pemutar Sample juga mengenali pengiriman ulang bernomor sama ketika balasan hilang. Nomor ini tidak menjadi kontrak evaluasi server. Dua usaha sah di server tetap hanya menghasilkan satu penyelesaian dan satu Base XP. [Bukti S25](UJI-S25.md).

## S24 · Jawaban dan posisi

[85 operasi termasuk posisi](API-S23.md) · [tipe bersama](../src/shared/types.ts) · [tes HTTP](../tests/responses.mjs). Awalan `/api/learning/modules/{id}`. Employee aktif, termasuk Employee dengan izin tim, hanya untuk progres sendiri. Identitas berasal dari token. Mulai dengan POST `/enroll` untuk modul terbit. Mutasi berikut memerlukan pendaftaran. Alamat ini tidak menerima pemilihan pemilik. Parameter kueri tidak mengubah pemilik.

| Metode dan akhiran | Permintaan dan hasil |
|---|---|
| GET tanpa akhiran | `detail.progress.lastStageKey` berisi tahap yang masih bisa dibuka atau null. Jika null, pemutar memakai tahap terbuka yang belum selesai, lalu tahap pertama. `stages[].latestResponse` berisi `answer`, `scorePercent` atau null, `attemptNumber`, `answeredAt` ISO. Tanpa jawaban yang boleh dilihat, nilainya null. Riwayat tetap di server. Tidak ada kunci jawaban dalam respons peserta. |
| PUT `/position` | `{"stageKey":"check"}` → 200 dengan kunci tahap yang disimpan. Perpindahan eksplisit tidak menyelesaikan tahap. |
| POST `/stages/{stageKey}/complete` | Bacaan atau pengantar memakai `{}`. Aktivitas memakai misalnya `{"attemptNumber":1,"activityResponse":{"choices":[1]}}`. Balasan 200 berisi `detail` terbaru, termasuk saat jawaban salah. Selesai pertama menyimpan posisi tahap berikutnya yang terbuka dan belum selesai bila ada. Worksheet, evaluasi dan feedback memakai formulir sendiri. |
| PUT `/worksheet` | `responseText` wajib, `actionPlan` opsional, `status` berupa `draft` atau `submitted`. Sertakan `previousUpdatedAt` dari `detail.worksheet.updatedAt` untuk perubahan, null atau kosongkan kolom itu untuk simpan pertama. Balasan berisi `detail`. Pengiriman ulang yang identik tidak mengubah waktu. Versi lama yang berbeda atau draf setelah kirim ditolak. |

- Batas 20 kB adalah 20.000 byte UTF-8 untuk objek `activityResponse` JSON ringkas, termasuk tanda kutip dan nama properti. Periksa sebelum normalisasi, kemudian periksa juga di PostgreSQL. Teks memakai `response`. Daftar centang memakai `checkedIndices` unik mulai 0, termasuk indeks string kanonik pemutar lama. Pertanyaan memakai `choices` berupa satu indeks angka per soal menurut urutan konfigurasi. Matching dan sequencing memakai semua pilihan tepat sekali seperti S13.
- [Validator](../src/db/activity.ts) membaca `activityType` dan isian yang dikonfigurasi server. Kunci `questions[].correctIndex` tetap privat. Untuk soal, simpan persentase benar dan ikuti perilaku latihan S13, yaitu coba lagi bila belum benar semua. Teks dan centang tidak mendapat nilai angka. Tidak ada skor atau status kelulusan dari klien.
- Nomor percobaan adalah nomor terbaru + 1, mulai 1 per peserta, modul dan kunci tahap. Simpan nomor dan isi yang sama saat balasan hilang. Pengulangan mengembalikan keadaan terkini tanpa menulis lagi atau memundurkan posisi. Percobaan baru yang sah memiliki nomor berikutnya, walaupun isinya sama. Progres yang sudah selesai tidak dicabut.
- Kesalahan umum dengan HTTP 400 untuk input tidak sah, 401 tanpa sesi, 403 tanpa izin atau belum mendaftar, 404 modul atau tahap tidak tersedia, 409 tahap terkunci atau versi bentrok, 429 dengan Retry-After saat kuota permintaan habis. Saat `STALE_RESPONSE`, pertahankan salinan suntingan sebelum memuat ulang. Batas badan HTTP S23 tetap berlaku.
- Demo S13 memakai tanda terima dan posisi di memori tab, terpisah dari database. Demo masih menggunakan None untuk worksheet. [Bukti dan batas](UJI-S24.md).

## S23 · Server

Gunakan [matriks rute dan peran S23](API-S23.md) untuk akses server terkini. Tabel pemanggil di bawah mencatat riwayat tampilan. [Bukti HTTP dan batasnya](UJI-S23.md).

## S22 · Karyawan

[Otorisasi dan rute](../src/middleware/people.ts) · [klien](../src/lib/demoActions.ts) · [kontrak S18–22](../src/lib/registry.ts) · [bukti](UJI-S22.md). Semua rute berikut memerlukan autentikasi. Gunakan akun rekaan `@example.invalid`. Pencarian dan detail memakai daftar yang sudah disaring server sesuai peran. Demo tetap memakai memori.

| Akses | Metode dan alamat | Isi dan hasil |
|---|---|---|
| Learning Academy | GET / POST `/api/admin/registry` | Daftar registri, ringkasan progres dan penanda email terkunci. Tambah satu `employeeCode, fullName, email` tanpa akun. |
| Learning Academy | PATCH `/api/admin/registry/:code` | Tiga kolom yang sama. ID tetap, email terkunci setelah tertaut. Nama ikut diperbarui pada akun tertaut. |
| Learning Academy | POST `/api/admin/registry/preview` | `csv` menghasilkan nomor baris, rekaman, status dan alasan. Tidak ada penulisan. |
| Learning Academy | POST `/api/admin/registry/import` | `csv` asli dan `selected` berisi nomor baris. Validasi ulang, semua pilihan disimpan bersama atau ditolak. |
| System Admin | GET `/api/admin/accounts` | Akun uji dan entri yang belum disiapkan. Entri tanpa akun memakai ID penanda 0, diidentifikasi melalui kode karyawan. |
| System Admin | POST `/api/admin/accounts/:code/provision` | `role` dan email yang dilihat admin. Mengembalikan ID saja. 503 bila adaptor uji tidak tersedia. |
| System Admin | PUT `/api/admin/users/:userId/roles` | `roles` berisi satu dari tiga peran. Tidak menerima Supervisor. |
| System Admin | PUT `/api/admin/users/:userId/status` | `isActive` boolean. Menonaktifkan atau memulihkan akses, tanpa mengubah progres. |
| System Admin | PUT `/api/admin/users/:userId/team` | `memberIds` menggantikan penugasan Employee. Daftar kosong mencabut izin. |
| Employee yang ditugaskan | GET `/api/employee/team` | ID, kode dan nama anggota aktif sesuai identitas sesi. Tanpa tim mendapat 403. [Profile](../src/components/views/ProfileView.tsx) memakai `hasAssignedTeam` dari GET `/api/auth/me` untuk menampilkan bagian ini. |
| Semua peran | PATCH `/api/profile` | 403. Identitas hanya baca. Endpoint minat tetap terpisah. |

## S21 · Akses

| Alamat | Kontrak | Demo |
|---|---|---|
| GET `/api/auth/methods` | Publik, tanpa identitas. `samplePassword` hanya benar pada instans dengan adaptor uji. Tidak memberikan hak akses. | false |
| GET `/api/auth/me` | Profil terdaftar 200. [Kode penolakan](UJI-S21.md) berlaku pada semua rute terlindungi. | Profil Sample sesuai peran |
| POST `/api/auth/initial-password` | Token dan kata sandi awal serta pengganti melalui badan JSON. Hanya adaptor rekaan. Balasan `changed: true` mewajibkan sesi baru. | 403 |

## S18 · Ruang kerja admin

[Penjawab demo](../src/demo/admin.ts) hanya berjalan di memori. GET `/api/admin/overview` sudah ada. Hanya mode demo yang membaca properti lokal `sample` untuk prioritas, laporan, inventaris, gamifikasi, pesan atau daftar akun dan pengaturan sesuai peran. Mode biasa memakai kontrak lama. Baris Knowledge Management, Pengguna dan Pengaturan sesi awal di bawah mencatat pemanggil mode biasa. [Aksi lokal](../src/lib/demoActions.ts) mengubah [registri dan akun contoh](../src/demo/registry.ts) tanpa alamat API baru. Learning Academy melihat registri tanpa peran atau status akun. Hanya System Admin menyimulasikan penyediaan akun, perubahan peran dan status. Tidak ada penyimpanan tetap, kata sandi, pengiriman atau sinkronisasi.

| Rencana | Batas |
|---|---|
| Rencana S22 | Registri dan impor milik Learning Academy. Penyediaan akun dan pengaturan peran milik System Admin. Lihat [hasil S22](UJI-S22.md). |
| Rencana S26 | Validasi dan penyimpanan tahap, soal, pilihan umpan balik dan publikasi nyata. Tanda tinjauan Academy hanya dipakai pada simulasi lokal. Publikasi contoh tidak menulis katalog peserta atau memberikan XP. |
| Rencana S29 | Laporan dari data peserta, periode dan penyebut terdefinisi per metrik. Demo memakai dua bulan rekaan. |

Bagian S18 mencatat keadaan demo saat itu. Kontrak S22 di atas berlaku untuk build biasa.

## Daftar pemanggil

| Halaman | Alamat | Metode | Data contoh | Pemakai |
|---|---|---|---|---|
| AI Learning Companion | `/api/ai/advisor` | POST | Belum | [AiCompanionView:247](../src/components/views/AiCompanionView.tsx#L247) |
| AI Learning Companion | `/api/ai/conversations/{id}/messages` | POST | Belum | [AiCompanionView:282](../src/components/views/AiCompanionView.tsx#L282) |
| AI Learning Companion | `/api/ai/conversations/{id}` | DELETE | Belum | [AiCompanionView:208](../src/components/views/AiCompanionView.tsx#L208) |
| AI Learning Companion | `/api/ai/conversations/{id}` | GET | Belum | [AiCompanionView:162](../src/components/views/AiCompanionView.tsx#L162) |
| AI Learning Companion | `/api/ai/conversations` | GET | Belum | [AiCompanionView:134](../src/components/views/AiCompanionView.tsx#L134) |
| AI Learning Companion | `/api/ai/conversations` | POST | Belum | [AiCompanionView:267](../src/components/views/AiCompanionView.tsx#L267) |
| AI Learning Companion | `/api/employee/learning-interests` | GET | Belum | [AiCompanionView:148](../src/components/views/AiCompanionView.tsx#L148) |
| Dashboard admin | `/api/admin/overview` | GET | Sampel S18 sesuai peran | [SampleAdmin](../src/components/admin/SampleAdmin.tsx) |
| Explore Learning | `/api/learning/categories` | GET | Sudah | [ExploreLearningView](../src/components/views/ExploreLearningView.tsx) |
| Explore Learning | `/api/learning/modules` | GET | Sudah | [ExploreLearningView](../src/components/views/ExploreLearningView.tsx) |
| Gamifikasi | `/api/reference/gamification` | GET | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Panel notifikasi | `/api/employee/home-dashboard` | GET | Sudah | [NotificationPanel:31](../src/components/layout/NotificationPanel.tsx#L31) |
| Home, My Learning, Profile | `/api/employee/home-dashboard` | GET | Sudah | [dashboardFor](../src/components/learning/data.ts) |
| Kelola notifikasi | `/api/reference/notifications` | GET | Daftar kosong | [AdminViews](../src/components/views/AdminViews.tsx) |
| Knowledge Hub | `/api/knowledge/categories` | GET | Sudah | [KnowledgeHubView:185](../src/components/views/KnowledgeHubView.tsx#L185) |
| Knowledge Hub | `/api/knowledge/topics` | GET | Sudah | [KnowledgeHubView:187](../src/components/views/KnowledgeHubView.tsx#L187) |
| Knowledge Hub | `/api/knowledge/resource-types` | GET | Sudah | [KnowledgeHubView:186](../src/components/views/KnowledgeHubView.tsx#L186) |
| Knowledge Hub | `/api/knowledge/resources/{id}/bookmark` | DELETE, POST | Sudah | [KnowledgeHubView:276](../src/components/views/KnowledgeHubView.tsx#L276) |
| Knowledge Hub | `/api/knowledge/resources/{id}/download` | POST | Belum | [KnowledgeHubView:315](../src/components/views/KnowledgeHubView.tsx#L315) |
| Knowledge Hub | `/api/knowledge/resources/{id}/share` | POST | Belum | [KnowledgeHubView:351](../src/components/views/KnowledgeHubView.tsx#L351) |
| Knowledge Hub | `/api/knowledge/resources/{id}` | GET | Ya, sumber S10 dan latihan lokal untuk video | [KnowledgeHubView:258](../src/components/views/KnowledgeHubView.tsx#L258) |
| Knowledge Hub | `/api/knowledge/resources` | GET | Sudah | [KnowledgeHubView:220](../src/components/views/KnowledgeHubView.tsx#L220) |
| Knowledge Management | `/api/admin/knowledge/owners` | GET | Belum | [KnowledgeManagementView:175](../src/components/views/KnowledgeManagementView.tsx#L175) |
| Knowledge Management | `/api/admin/knowledge/resources/{id}/status` | POST | Belum | [KnowledgeManagementView:300](../src/components/views/KnowledgeManagementView.tsx#L300) |
| Knowledge Management | `/api/admin/knowledge/resources/{id}/status` | POST | Belum | [KnowledgeManagementView:339](../src/components/views/KnowledgeManagementView.tsx#L339) |
| Knowledge Management | `/api/admin/knowledge/resources/{id}` | GET | Belum | [KnowledgeManagementView:231](../src/components/views/KnowledgeManagementView.tsx#L231) |
| Knowledge Management | `/api/admin/knowledge/resources/{id}` | PATCH | Belum | [KnowledgeManagementView:281](../src/components/views/KnowledgeManagementView.tsx#L281) |
| Knowledge Management | `/api/admin/knowledge/resources` | GET | Belum | [KnowledgeManagementView:171](../src/components/views/KnowledgeManagementView.tsx#L171) |
| Knowledge Management | `/api/admin/knowledge/resources` | GET | Belum | [KnowledgeManagementView:172](../src/components/views/KnowledgeManagementView.tsx#L172) |
| Knowledge Management | `/api/admin/knowledge/resources` | POST | Belum | [KnowledgeManagementView:281](../src/components/views/KnowledgeManagementView.tsx#L281) |
| Knowledge Management | `/api/admin/modules` | GET | Dibaca dari editor S18 | [KnowledgeManagementView:176](../src/components/views/KnowledgeManagementView.tsx#L176) |
| Knowledge Management | `/api/knowledge/categories` | GET | Sudah | [KnowledgeManagementView:173](../src/components/views/KnowledgeManagementView.tsx#L173) |
| Knowledge Management | `/api/knowledge/resource-types` | GET | Sudah | [KnowledgeManagementView:174](../src/components/views/KnowledgeManagementView.tsx#L174) |
| Learning Community | `/api/community/posts/{id}/comments` | POST | Sudah | [LearningCommunityView:523](../src/components/views/LearningCommunityView.tsx#L523) |
| Learning Community | `/api/community/posts/{id}/reaction` | PUT, DELETE | Sudah | [LearningCommunityView:408](../src/components/views/LearningCommunityView.tsx#L408) |
| Learning Community | `/api/community/posts/{id}/save` | POST, DELETE | Sudah | [LearningCommunityView:441](../src/components/views/LearningCommunityView.tsx#L441) |
| Learning Community | `/api/community/posts/{id}/share` | POST | Belum | [LearningCommunityView:475](../src/components/views/LearningCommunityView.tsx#L475) |
| Learning Community | `/api/community/posts/{id}` | GET | Sudah | [LearningCommunityView:251](../src/components/views/LearningCommunityView.tsx#L251) |
| Learning Community | `/api/community/posts` | GET | Sudah | [LearningCommunityView:232](../src/components/views/LearningCommunityView.tsx#L232) |
| Learning Community | `/api/community/posts` | POST | Diskusi dan pertanyaan | [LearningCommunityView:374](../src/components/views/LearningCommunityView.tsx#L374) |
| Learning Community | `/api/community/reports` | POST | Sudah | [LearningCommunityView:567](../src/components/views/LearningCommunityView.tsx#L567) |
| Learning Community | `/api/knowledge/categories` | GET | Sudah | [LearningCommunityView:271](../src/components/views/LearningCommunityView.tsx#L271) |
| Learning Community | `/api/learning/modules` | GET | Sudah | [LearningCommunityView:273](../src/components/views/LearningCommunityView.tsx#L273) |
| Learning Community | `/api/knowledge/resources` | GET | Sudah | [LearningCommunityView:272](../src/components/views/LearningCommunityView.tsx#L272) |
| Moderasi komunitas | `/api/admin/community/comments/{id}/moderate` | POST | Simulasi S18 | [CommunityModerationView](../src/components/views/CommunityModerationView.tsx) |
| Moderasi komunitas | `/api/admin/community/posts/{id}/moderate` | POST | Simulasi S18 | [CommunityModerationView](../src/components/views/CommunityModerationView.tsx) |
| Moderasi komunitas | `/api/admin/community/reports/{id}/resolve` | POST | Simulasi S18 | [CommunityModerationView](../src/components/views/CommunityModerationView.tsx) |
| Moderasi komunitas | `/api/admin/community/reports` | GET | Simulasi S18 | [CommunityModerationView](../src/components/views/CommunityModerationView.tsx) |
| Module Management | `/api/admin/modules/{id}/status` | POST | Server S26 dan demo | [ModuleReview](../src/components/admin/ModuleReview.tsx) |
| Module Management | `/api/admin/modules/{id}` | GET | Server S26 dan demo | [ModuleManagementView](../src/components/views/ModuleManagementView.tsx) |
| Module Management | `/api/admin/modules/{id}` | PATCH | Server S26 dan demo | [useModuleDraft](../src/components/admin/useModuleDraft.ts) |
| Module Management | `/api/admin/modules` | GET | Server S26 dan demo | [ModuleManagementView](../src/components/views/ModuleManagementView.tsx) |
| Module Management | `/api/admin/modules` | POST | Server S26 dan demo | [useModuleDraft](../src/components/admin/useModuleDraft.ts) |
| Module Management | `/api/learning/categories` | GET | Sudah | [ModuleManagementView](../src/components/views/ModuleManagementView.tsx) |
| My Learning | `/api/employee/my-learning` | GET | Sudah | [MyLearningView](../src/components/views/MyLearningView.tsx) |
| My Learning | `/api/learning/modules` | GET | Sudah | [MyLearningView](../src/components/views/MyLearningView.tsx) |
| My Learning | `/api/employee/knowledge-personal` | GET | Sudah | [MyLearningView](../src/components/views/MyLearningView.tsx) |
| Notifikasi | `/api/employee/notifications/read-all` | POST | Sudah | [EmployeeViews](../src/components/views/EmployeeViews.tsx) |
| Notifikasi | `/api/employee/notifications/{id}/read` | POST | Sudah | [EmployeeViews](../src/components/views/EmployeeViews.tsx) |
| Notifikasi | `/api/employee/notifications` | GET | Sudah | [EmployeeViews](../src/components/views/EmployeeViews.tsx) |
| Notifikasi | `/api/reference/notifications` | GET | Daftar kosong | [EmployeeViews](../src/components/views/EmployeeViews.tsx) |
| Pengaturan (biasa) | `/api/health` | GET | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Pengaturan | `/api/admin/audit-logs` | GET | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Pengaturan | `/api/admin/reference/sync` | POST | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Pengguna (riwayat sebelum S22) | `/api/admin/users/{id}/learning-summary` | GET | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Pengguna (riwayat sebelum S22) | `/api/admin/users/{id}/roles` | PUT | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Pengguna (riwayat sebelum S22) | `/api/admin/users` | GET | Belum | [AdminViews](../src/components/views/AdminViews.tsx) |
| Profil saat masuk | `/api/auth/me` | GET | Sudah | [App:214](../src/App.tsx#L214) |
| Profile | `/api/employee/learning-interests` | GET | Kategori per peserta | [ProfileView](../src/components/views/ProfileView.tsx) |
| Profile | `/api/employee/learning-interests` | PUT | Kategori per peserta | [ProfileView](../src/components/views/ProfileView.tsx) |
| Ruang belajar | `/api/learning/modules/{id}/enroll` | POST | Belum | [ModulePlayerView:162](../src/components/views/ModulePlayerView.tsx#L162) |
| Ruang belajar | `/api/learning/modules/{id}/evaluation/attempt` | POST | Belum | [ModulePlayerView:329](../src/components/views/ModulePlayerView.tsx#L329) |
| Ruang belajar | `/api/learning/modules/{id}/feedback` | PUT | Belum | [ModulePlayerView:373](../src/components/views/ModulePlayerView.tsx#L373) |
| Ruang belajar | `/api/learning/modules/{id}/stages/{stageKey}/complete` | POST | Belum | [ModulePlayerView:210](../src/components/views/ModulePlayerView.tsx#L210) |
| Ruang belajar | `/api/learning/modules/{id}/worksheet` | PUT | Belum | [ModulePlayerView:271](../src/components/views/ModulePlayerView.tsx#L271) |
| Ruang belajar | `/api/learning/modules/{id}` | GET | M01 dan M02 | [ModulePlayerView:135](../src/components/views/ModulePlayerView.tsx#L135) |
| Tutor modul | `/api/ai/conversations/{id}/messages` | POST | Belum | [ContextualTutorDrawer:96](../src/components/ai/ContextualTutorDrawer.tsx#L96) |
| Tutor modul | `/api/ai/conversations` | POST | Belum | [ContextualTutorDrawer:52](../src/components/ai/ContextualTutorDrawer.tsx#L52) |

## S28

[Daftar metode dan hak](API-S23.md) · [Pengujian](UJI-S28.md). Semua rute ini memakai sesi terautentikasi. Tidak ada XP atau streak dari interaksi mandiri.

- Employee termasuk supervisor memakai GET /api/knowledge/resources dengan search literal, category, resourceType, format, topic, bookmarked, sort recent atau title dan page mulai 1. Respons berisi resources hingga 20 dan hasNext. ID memecah seri. Pencarian substring dapat memindai baris. Indeks membantu urutan, tanpa jaminan waktu. Perubahan data di antara permintaan dapat menggeser halaman.
- GET /api/knowledge/resources/:resourceId mengembalikan edition. POST ke /download memerlukan edition yang sama. Hanya teks dan nama berkas dikembalikan. Daftar personal memisahkan savedResources dari accessHistory. Academy memakai revision pada PATCH dan POST status. Penerbitan memerlukan draf tersimpan dan revisi yang cocok. Revisi draf tidak mengubah edisi aktif. Materi lama tanpa edisi perlu ditinjau dan diterbitkan ulang.
- POST /api/learning/modules/:moduleId/stages/:stageKey/material memerlukan action preview atau download dan edition. Hanya tahap konten atau pengantar yang terbuka bagi peserta terdaftar dengan hak versi terbit. Unduhan memerlukan izin tambahan. Teks pelajaran lama mengikuti kontrak S26. Kartu media Sample tidak memuat isi dari luar.
- GET /api/community/posts menerima search, page, feed dan saved. For You mengurutkan seluruh hasil aktif sebelum paginasi menurut skor kecocokan materi (+3), modul (+3) dan kategori (+2), lalu waktu terbit dan ID terbaru. Latest tetap berdasarkan waktu tulisan, Saved berdasarkan waktu penyimpanan. PATCH body atau DELETE pada /api/community/posts/:postId dan /api/community/comments/:commentId hanya bagi penulis aktif. Penghapusan menandai removed dan menyimpan baris. Tindakan Academy dan resolusi memerlukan alasan. Audit menyimpan ID dan status, alasan laporan dibatasi pada antrean Academy.
