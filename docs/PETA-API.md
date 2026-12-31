# Peta API tampilan

Sesi 1 mencakup 76 pemanggilan dan satu definisi `authFetch` di [firebase.ts](../src/lib/firebase.ts). Tiga panggilan memilih satu dari dua alamat. Parameter pencarian tidak ditampilkan. Kolom terakhir menunjuk pemakai respons di tampilan.

Lihat [tipe bersama](../src/shared/types.ts), [profil dan Home](../src/demo/index.ts), serta [katalog dan bookmark](../src/demo/catalog.ts). Status **Belum** berarti mode contoh membalas 501. Bookmark hanya berlaku sampai halaman dimuat ulang.

| Halaman | Alamat | Metode | Data contoh | Pemakai |
|---|---|---|---|---|
| AI Learning Companion | `/api/ai/advisor` | POST | Belum | [AiCompanionView:247](../src/components/views/AiCompanionView.tsx#L247) |
| AI Learning Companion | `/api/ai/conversations/{id}/messages` | POST | Belum | [AiCompanionView:282](../src/components/views/AiCompanionView.tsx#L282) |
| AI Learning Companion | `/api/ai/conversations/{id}` | DELETE | Belum | [AiCompanionView:208](../src/components/views/AiCompanionView.tsx#L208) |
| AI Learning Companion | `/api/ai/conversations/{id}` | GET | Belum | [AiCompanionView:162](../src/components/views/AiCompanionView.tsx#L162) |
| AI Learning Companion | `/api/ai/conversations` | GET | Belum | [AiCompanionView:134](../src/components/views/AiCompanionView.tsx#L134) |
| AI Learning Companion | `/api/ai/conversations` | POST | Belum | [AiCompanionView:267](../src/components/views/AiCompanionView.tsx#L267) |
| AI Learning Companion | `/api/employee/learning-interests` | GET | Belum | [AiCompanionView:148](../src/components/views/AiCompanionView.tsx#L148) |
| Dashboard admin | `/api/admin/overview` | GET | Belum | [AdminViews:71](../src/components/views/AdminViews.tsx#L71) |
| Explore Learning | `/api/learning/categories` | GET | Sudah | [EmployeeViews:645](../src/components/views/EmployeeViews.tsx#L645) |
| Explore Learning | `/api/learning/modules` | GET | Sudah | [EmployeeViews:666](../src/components/views/EmployeeViews.tsx#L666) |
| Gamifikasi | `/api/reference/gamification` | GET | Belum | [AdminViews:592](../src/components/views/AdminViews.tsx#L592) |
| Panel notifikasi | `/api/employee/home-dashboard` | GET | Sudah | [NotificationPanel:31](../src/components/layout/NotificationPanel.tsx#L31) |
| Home | `/api/employee/home-dashboard` | GET | Sudah | [EmployeeHomeView:237](../src/components/views/EmployeeHomeView.tsx#L237) |
| Kelola notifikasi | `/api/reference/notifications` | GET | Daftar kosong | [AdminViews:735](../src/components/views/AdminViews.tsx#L735) |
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
| Knowledge Management | `/api/admin/modules` | GET | Belum | [KnowledgeManagementView:176](../src/components/views/KnowledgeManagementView.tsx#L176) |
| Knowledge Management | `/api/knowledge/categories` | GET | Sudah | [KnowledgeManagementView:173](../src/components/views/KnowledgeManagementView.tsx#L173) |
| Knowledge Management | `/api/knowledge/resource-types` | GET | Sudah | [KnowledgeManagementView:174](../src/components/views/KnowledgeManagementView.tsx#L174) |
| Learning Community | `/api/community/posts/{id}/comments` | POST | Belum | [LearningCommunityView:479](../src/components/views/LearningCommunityView.tsx#L479) |
| Learning Community | `/api/community/posts/{id}/reaction` | PUT, DELETE | Belum | [LearningCommunityView:364](../src/components/views/LearningCommunityView.tsx#L364) |
| Learning Community | `/api/community/posts/{id}/save` | POST, DELETE | Belum | [LearningCommunityView:397](../src/components/views/LearningCommunityView.tsx#L397) |
| Learning Community | `/api/community/posts/{id}/share` | POST | Belum | [LearningCommunityView:431](../src/components/views/LearningCommunityView.tsx#L431) |
| Learning Community | `/api/community/posts/{id}` | GET | Sudah | [LearningCommunityView:198](../src/components/views/LearningCommunityView.tsx#L198) |
| Learning Community | `/api/community/posts` | GET | Sudah | [LearningCommunityView:181](../src/components/views/LearningCommunityView.tsx#L181) |
| Learning Community | `/api/community/posts` | POST | Belum | [LearningCommunityView:319](../src/components/views/LearningCommunityView.tsx#L319) |
| Learning Community | `/api/community/reports` | POST | Belum | [LearningCommunityView:522](../src/components/views/LearningCommunityView.tsx#L522) |
| Learning Community | `/api/knowledge/categories` | GET | Sudah | [LearningCommunityView:217](../src/components/views/LearningCommunityView.tsx#L217) |
| Learning Community | `/api/knowledge/categories` | GET | Sudah | [LearningCommunityView:218](../src/components/views/LearningCommunityView.tsx#L218) |
| Learning Community | `/api/knowledge/resources` | GET | Sudah | [LearningCommunityView:219](../src/components/views/LearningCommunityView.tsx#L219) |
| Moderasi komunitas | `/api/admin/community/comments/{id}/moderate` | POST | Belum | [CommunityModerationView:138](../src/components/views/CommunityModerationView.tsx#L138) |
| Moderasi komunitas | `/api/admin/community/posts/{id}/moderate` | POST | Belum | [CommunityModerationView:138](../src/components/views/CommunityModerationView.tsx#L138) |
| Moderasi komunitas | `/api/admin/community/reports/{id}/resolve` | POST | Belum | [CommunityModerationView:181](../src/components/views/CommunityModerationView.tsx#L181) |
| Moderasi komunitas | `/api/admin/community/reports` | GET | Belum | [CommunityModerationView:110](../src/components/views/CommunityModerationView.tsx#L110) |
| Module Management | `/api/admin/modules/{id}/status` | POST | Belum | [ModuleManagementView:267](../src/components/views/ModuleManagementView.tsx#L267) |
| Module Management | `/api/admin/modules/{id}` | GET | Belum | [ModuleManagementView:161](../src/components/views/ModuleManagementView.tsx#L161) |
| Module Management | `/api/admin/modules/{id}` | PATCH | Belum | [ModuleManagementView:234](../src/components/views/ModuleManagementView.tsx#L234) |
| Module Management | `/api/admin/modules` | GET | Belum | [ModuleManagementView:124](../src/components/views/ModuleManagementView.tsx#L124) |
| Module Management | `/api/admin/modules` | GET | Belum | [ModuleManagementView:125](../src/components/views/ModuleManagementView.tsx#L125) |
| Module Management | `/api/admin/modules` | POST | Belum | [ModuleManagementView:234](../src/components/views/ModuleManagementView.tsx#L234) |
| Module Management | `/api/learning/categories` | GET | Sudah | [ModuleManagementView:126](../src/components/views/ModuleManagementView.tsx#L126) |
| My Learning | `/api/employee/my-learning` | GET | Belum | [EmployeeViews:118](../src/components/views/EmployeeViews.tsx#L118) |
| My Learning | `/api/reference/gamification` | GET | Belum | [EmployeeViews:119](../src/components/views/EmployeeViews.tsx#L119) |
| My Learning | `/api/employee/knowledge-personal` | GET | Saved dari katalog, riwayat kosong | [EmployeeViews:111](../src/components/views/EmployeeViews.tsx#L111) |
| Notifikasi | `/api/employee/notifications/read-all` | POST | Sudah | [EmployeeViews:1065](../src/components/views/EmployeeViews.tsx#L1065) |
| Notifikasi | `/api/employee/notifications/{id}/read` | POST | Sudah | [EmployeeViews:1030](../src/components/views/EmployeeViews.tsx#L1030) |
| Notifikasi | `/api/employee/notifications` | GET | Sudah | [EmployeeViews:1005](../src/components/views/EmployeeViews.tsx#L1005) |
| Notifikasi | `/api/reference/notifications` | GET | Daftar kosong | [EmployeeViews:1006](../src/components/views/EmployeeViews.tsx#L1006) |
| Pengaturan (demo) | `/api/health` | GET | Belum | [AdminViews:825](../src/components/views/AdminViews.tsx#L825) |
| Pengaturan | `/api/admin/audit-logs` | GET | Belum | [AdminViews:826](../src/components/views/AdminViews.tsx#L826) |
| Pengaturan | `/api/admin/reference/sync` | POST | Belum | [AdminViews:853](../src/components/views/AdminViews.tsx#L853) |
| Pengguna | `/api/admin/users/{id}/learning-summary` | GET | Belum | [AdminViews:300](../src/components/views/AdminViews.tsx#L300) |
| Pengguna | `/api/admin/users/{id}/roles` | PUT | Belum | [AdminViews:323](../src/components/views/AdminViews.tsx#L323) |
| Pengguna | `/api/admin/users` | GET | Belum | [AdminViews:275](../src/components/views/AdminViews.tsx#L275) |
| Profil saat masuk | `/api/auth/me` | GET | Sudah | [App:214](../src/App.tsx#L214) |
| Profile | `/api/employee/learning-interests` | GET | Sudah | [ProfileView:62](../src/components/views/ProfileView.tsx#L62) |
| Profile | `/api/employee/learning-interests` | PUT | Belum | [ProfileView:101](../src/components/views/ProfileView.tsx#L101) |
| Profile | `/api/employee/learning-summary` | GET | Sudah | [ProfileView:53](../src/components/views/ProfileView.tsx#L53) |
| Profile | `/api/profile` | PATCH | Belum | [ProfileView:154](../src/components/views/ProfileView.tsx#L154) |
| Ruang belajar | `/api/learning/modules/{id}/enroll` | POST | Belum | [ModulePlayerView:162](../src/components/views/ModulePlayerView.tsx#L162) |
| Ruang belajar | `/api/learning/modules/{id}/evaluation/attempt` | POST | Belum | [ModulePlayerView:329](../src/components/views/ModulePlayerView.tsx#L329) |
| Ruang belajar | `/api/learning/modules/{id}/feedback` | PUT | Belum | [ModulePlayerView:373](../src/components/views/ModulePlayerView.tsx#L373) |
| Ruang belajar | `/api/learning/modules/{id}/stages/{stageKey}/complete` | POST | Belum | [ModulePlayerView:210](../src/components/views/ModulePlayerView.tsx#L210) |
| Ruang belajar | `/api/learning/modules/{id}/worksheet` | PUT | Belum | [ModulePlayerView:271](../src/components/views/ModulePlayerView.tsx#L271) |
| Ruang belajar | `/api/learning/modules/{id}` | GET | M01 dan M02 | [ModulePlayerView:135](../src/components/views/ModulePlayerView.tsx#L135) |
| Tutor modul | `/api/ai/conversations/{id}/messages` | POST | Belum | [ContextualTutorDrawer:96](../src/components/ai/ContextualTutorDrawer.tsx#L96) |
| Tutor modul | `/api/ai/conversations` | POST | Belum | [ContextualTutorDrawer:52](../src/components/ai/ContextualTutorDrawer.tsx#L52) |
