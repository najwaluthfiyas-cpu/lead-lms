# S23 · Hak akses API Express

[Tes otomatis](../tests/policy.mjs) membandingkan setiap pasangan metode dan pola alamat dengan router yang dimuat, lalu mengirim permintaan HTTP. Semua GET juga diuji dengan HEAD. OPTIONS dan metode yang tidak terdaftar ditolak 404. Tidak ada izin CORS lintas situs.

- Status tabel berlaku selama jatah masih tersedia. [Batas 60 per 60 detik](UJI-S23.md#tinjauan-dot-putaran-1) berlaku per IP untuk /api/auth dan kegagalan autentikasi lain, serta per UID untuk penulisan. Jika habis, server mengembalikan 429 dan Retry-After.
- Publik hanya untuk kesehatan layanan dan kemampuan metode masuk. Semua baris lain memerlukan token (401 bila tidak ada). Peran di luar kolom izin mendapat 403. E = Employee, A = Learning Academy, S = System Admin. T = Employee dengan tim aktif, hanya anggota yang ditugaskan. Semua E juga mencakup T.
- Awal = semua peran pada tahap wajib ganti kata sandi dengan adaptor uji S21. Akun Google lama mendapat 403. Terkunci = tidak ada peran yang boleh mengubah identitas di profil. Ketentuan akun Sample di [S22](PETA-API.md#s22--karyawan) tetap berlaku.
- Angka adalah status untuk peran yang diizinkan dengan input uji. GET daftar memakai data rekaan, ID dinamis memakai 0 dan penulisan memakai objek dengan parameter tidak valid agar berhenti pada validasi (400). Jalur valid dan isolasi objek diperiksa terpisah. Angka ini menguji batas akses, tanpa menyimpulkan fitur S24–S31 sudah selesai.
- Ringkasan admin bersama menyembunyikan jumlah akun dan peran dari Academy. Referensi bersama hanya baca. Data pribadi peserta mengikuti identitas server. Post aktif dibagikan di Community sesuai produk. Post tersembunyi dan dihapus dari tampilan tidak boleh dibuka. Hanya Academy yang memoderasi.
- Lima operasi lama pada daftar dan detail `/api/admin/system-test-records` dihapus dari router. Uji negatif untuk semua peran ada di luar tabel.

| Metode | Alamat | Izin | HTTP uji |
|---|---|---|---|
| GET | `/api/health` | Publik | 200 |
| GET | `/api/auth/methods` | Publik | 200 |
| POST | `/api/auth/initial-password` | Awal | 403 |
| GET | `/api/auth/me` | EAS | 200 |
| PATCH | `/api/profile` | Terkunci | 403 |
| GET | `/api/reference/gamification` | EAS | 200 |
| GET | `/api/reference/notifications` | EAS | 200 |
| GET | `/api/employee/learning-summary` | E | 200 |
| GET | `/api/employee/home-dashboard` | E | 200 |
| GET | `/api/employee/my-learning` | E | 200 |
| GET | `/api/employee/notifications` | E | 200 |
| POST | `/api/employee/notifications/:notificationId/read` | E | 400 |
| POST | `/api/employee/notifications/read-all` | E | 200 |
| GET | `/api/learning/categories` | EAS | 200 |
| GET | `/api/learning/modules` | E | 200 |
| GET | `/api/learning/modules/:moduleId` | E | 400 |
| POST | `/api/learning/modules/:moduleId/enroll` | E | 400 |
| PUT | `/api/learning/modules/:moduleId/position` | E | 400 |
| POST | `/api/learning/modules/:moduleId/stages/:stageKey/complete` | E | 400 |
| PUT | `/api/learning/modules/:moduleId/worksheet` | E | 400 |
| POST | `/api/learning/modules/:moduleId/evaluation/attempt` | E | 400 |
| PUT | `/api/learning/modules/:moduleId/feedback` | E | 400 |
| GET | `/api/admin/overview` | AS | 200 |
| GET | `/api/admin/roles` | S | 200 |
| GET | `/api/admin/users` | S | 200 |
| GET | `/api/admin/registry` | A | 200 |
| POST | `/api/admin/registry` | A | 400 |
| PATCH | `/api/admin/registry/:code` | A | 400 |
| POST | `/api/admin/registry/preview` | A | 400 |
| POST | `/api/admin/registry/import` | A | 400 |
| GET | `/api/admin/accounts` | S | 200 |
| POST | `/api/admin/accounts/:code/provision` | S | 400 |
| PUT | `/api/admin/users/:userId/roles` | S | 400 |
| PUT | `/api/admin/users/:userId/status` | S | 400 |
| PUT | `/api/admin/users/:userId/team` | S | 400 |
| GET | `/api/employee/team` | T | 200 |
| GET | `/api/admin/users/:userId/learning-summary` | A | 400 |
| GET | `/api/admin/audit-logs` | S | 200 |
| POST | `/api/admin/reference/sync` | S | 200 |
| GET | `/api/admin/learning/topics` | A | 200 |
| GET | `/api/admin/modules` | A | 200 |
| GET | `/api/admin/modules/:moduleId` | A | 400 |
| POST | `/api/admin/modules` | A | 400 |
| PATCH | `/api/admin/modules/:moduleId` | A | 400 |
| POST | `/api/admin/modules/:moduleId/status` | A | 400 |
| GET | `/api/knowledge/categories` | EAS | 200 |
| GET | `/api/knowledge/resource-types` | EAS | 200 |
| GET | `/api/knowledge/topics` | E | 200 |
| GET | `/api/knowledge/resources` | E | 200 |
| GET | `/api/knowledge/resources/:resourceId` | E | 400 |
| POST | `/api/knowledge/resources/:resourceId/bookmark` | E | 400 |
| DELETE | `/api/knowledge/resources/:resourceId/bookmark` | E | 400 |
| POST | `/api/knowledge/resources/:resourceId/download` | E | 400 |
| POST | `/api/knowledge/resources/:resourceId/share` | E | 400 |
| GET | `/api/employee/knowledge-personal` | E | 200 |
| GET | `/api/admin/knowledge/owners` | A | 200 |
| GET | `/api/admin/knowledge/resources` | A | 200 |
| GET | `/api/admin/knowledge/resources/:resourceId` | A | 400 |
| POST | `/api/admin/knowledge/resources` | A | 400 |
| PATCH | `/api/admin/knowledge/resources/:resourceId` | A | 400 |
| POST | `/api/admin/knowledge/resources/:resourceId/status` | A | 400 |
| POST | `/api/learning/modules/:moduleId/stages/:stageKey/material` | E | 400 |
| PATCH | `/api/community/posts/:postId` | E | 400 |
| DELETE | `/api/community/posts/:postId` | E | 400 |
| PATCH | `/api/community/comments/:commentId` | E | 400 |
| DELETE | `/api/community/comments/:commentId` | E | 400 |
| GET | `/api/community/posts` | E | 200 |
| GET | `/api/community/posts/:postId` | E | 400 |
| POST | `/api/community/posts` | E | 400 |
| POST | `/api/community/posts/:postId/comments` | E | 400 |
| PUT | `/api/community/posts/:postId/reaction` | E | 400 |
| DELETE | `/api/community/posts/:postId/reaction` | E | 400 |
| POST | `/api/community/posts/:postId/save` | E | 400 |
| DELETE | `/api/community/posts/:postId/save` | E | 400 |
| POST | `/api/community/posts/:postId/share` | E | 400 |
| POST | `/api/community/reports` | E | 400 |
| GET | `/api/admin/community/reports` | A | 200 |
| POST | `/api/admin/community/reports/:reportId/resolve` | A | 400 |
| POST | `/api/admin/community/posts/:postId/moderate` | A | 400 |
| POST | `/api/admin/community/comments/:commentId/moderate` | A | 400 |
| GET | `/api/employee/learning-interests` | E | 200 |
| PUT | `/api/employee/learning-interests` | E | 400 |
| POST | `/api/employee/learning-interests` | E | 400 |
| DELETE | `/api/employee/learning-interests/:interestId` | E | 400 |
| POST | `/api/ai/advisor` | E | 400 |
| GET | `/api/ai/conversations` | E | 200 |
| POST | `/api/ai/conversations` | E | 400 |
| GET | `/api/ai/conversations/:conversationId` | E | 400 |
| DELETE | `/api/ai/conversations/:conversationId` | E | 400 |
| POST | `/api/ai/conversations/:conversationId/messages` | E | 400 |
| POST | `/api/admin/reports` | A | 400 |
| POST | `/api/admin/reports/export` | A | 400 |
| POST | `/api/admin/reports/worksheet` | A | 400 |
| GET | `/api/employee/team/:userId/report` | T | 400 |
