# Gaya kode

## Susunan
```
src/
  components/ui/       tombol, kartu, dialog. Sudah ada, pakai ulang
  components/layout/   kerangka menu
  components/<fitur>/  potongan milik satu fitur
  components/views/    satu berkas per halaman, hanya menyusun potongan
  demo/                data contoh dan penjawab API tiruan (dibuat di T1)
  lib/                 fungsi bantu
  shared/types.ts      tipe bersama antara layar dan server
```

## Aturan
- TypeScript tanpa `any` baru. Pakai tipe di `src/shared/types.ts`; jangan membuat tipe kembar.
- Berkas baru maksimal sekitar 300 baris. `EmployeeViews.tsx` sudah 2.550 baris: pecah hanya bagian yang sedang dikerjakan.
- Komponen `PascalCase`, fungsi dan variabel `camelCase`, kode berbahasa Inggris. Teks antarmuka memakai en-US sesuai keputusan PO.
- Warna hanya dari token di `src/index.css`. Jangan menulis `#041562` langsung di komponen; kode lama banyak melakukannya, rapikan di halaman yang sedang dikerjakan.
- Gabungkan kelas dengan `cn()` dari `src/lib/utils.ts`. Varian memakai `class-variance-authority`. Ikon dari `lucide-react`.
- Data diambil lewat `authFetch`. Komponen tidak boleh mengimpor data contoh langsung, supaya nanti bisa disambungkan ke server.
- Tautan luar: `target="_blank"` dengan `rel="noopener noreferrer"`. Hanya `https`.
- Jangan memakai `dangerouslySetInnerHTML`.
- Video YouTube dimuat setelah thumbnail diklik, dari `www.youtube-nocookie.com`.
- Gambar wajib punya `alt`, ukuran tetap, `loading="lazy"`, dan gambar cadangan bila gagal dimuat.
- Komentar menjelaskan alasan, bukan mengulang kode.

## Contoh
```tsx
// Benar: data lewat jalur yang sama dengan server, tampilan memakai token.
const response = await authFetch('/api/knowledge/resources');
<Button className={cn('w-full', isSaved && 'bg-secondary')}>Simpan</Button>

// Salah: data contoh menempel di komponen, warna ditulis langsung.
import { resources } from '@/src/demo/resources';
<button className="bg-[#041562]">Save</button>
```
Alamat API di contoh hanya ilustrasi. Cari alamat yang benar di `server.ts`.

## Commit dan cabang
- Cabang: `t5-home`, `t8-knowledge-hub`.
- Commit: `T5: tambah kartu lanjutkan belajar`. Satu commit, satu maksud.
