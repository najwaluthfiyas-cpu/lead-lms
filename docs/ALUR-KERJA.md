# Alur kerja

## Menyiapkan akun (sekali per orang)
1. **Terima undangan** repo dari tautan yang dikirim pemilik, memakai akun GitHub yang diundang.
2. **Pilih tempat bekerja.** Koneksi GitHub di ChatGPT biasa hanya membaca. Untuk mengubah dan push, pakai **Codex** yang termasuk di akun ChatGPT:
   - *Aplikasi desktop ChatGPT/Codex* (disarankan): AI bekerja pada folder di komputer, dan tampilan bisa langsung dibuka.
   - *Codex cloud*: berjalan di browser. Tampilannya lebih sulit dilihat sebelum ada pratinjau daring.
3. **Hubungkan GitHub** dari pengaturan ChatGPT, lalu pilih repo ini. Repo baru bisa perlu sekitar 5 menit untuk muncul.
   - Bila repo tidak muncul di akun teman, pemilik repo kemungkinan perlu memasang aplikasi GitHub milik ChatGPT di akunnya dan mengizinkan repo ini. Aplikasi desktop dengan Git biasa tidak bergantung pada hal itu.
4. Untuk Codex cloud, isi *setup script*:
   ```bash
   npm install -g bun && bun install --frozen-lockfile
   ```
   Internet saat AI bekerja mati secara bawaan. Tugas T3 perlu pencarian web, jadi kerjakan dari ChatGPT atau aplikasi desktop yang bisa mencari di web.

## Skill
Sudah ada di `.agents/skills/` dan ikut terbaca oleh aplikasi desktop, CLI, dan ekstensi editor:
| Skill | Kapan |
|---|---|
| `lanjutkan-proyek` | Awal setiap sesi, atau saat pemilik menulis "lanjutkan" |
| `buat-halaman` | Membuat atau merapikan halaman |
| `cari-sumber-belajar` | Tugas T3 |
| `periksa-tampilan` | Sebelum pull request |

Tambahan dari katalog OpenAI, **pasang hanya setelah pemilik setuju**: `frontend-skill` (arahan tampilan) dan `playwright` (membuka dan memotret halaman). Cara memasang di Codex: `$skill-installer playwright`. Yang belum perlu: skill deploy, Figma, dan keamanan. Skill keamanan dipakai di tahap B.

## Satu putaran kerja
1. Ambil `main` terbaru.
2. Pilih tugas di `STATUS.md`, tulis nama Anda dan cabangnya.
3. Buat cabang, kerjakan, periksa.
4. Buka pull request berisi: yang berubah, cara melihat, bukti pemeriksaan, yang belum beres.
5. Orang lain melihat hasilnya, lalu gabungkan ke `main`.
6. Mulai percakapan baru untuk tugas berikutnya supaya AI tidak bingung oleh percakapan panjang.

## Bekerja berdua
- Jangan mengerjakan tugas yang sama. Papan di `STATUS.md` yang menentukan.
- Berkas rawan bentrok: `src/index.css`, `src/App.tsx`, `AppShell.tsx`, dan `src/shared/types.ts`. Setelah T4, ubah hanya bila perlu dan sebutkan di pull request.
- Bila bentrok: ambil `main` terbaru ke cabang Anda, pertahankan maksud kedua perubahan, lalu periksa ulang. Jangan memaksa push.

## Yang hanya bisa dilakukan pemilik repo
Mengundang orang, mengubah publik atau privat, memasang aplikasi GitHub, menyalakan Pages, dan mengatur perlindungan cabang `main`.
