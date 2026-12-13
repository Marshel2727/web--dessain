# SAPA Digital — Portal Layanan Administrasi & Kearsipan Terpadu

**SAPA Digital** adalah portal layanan administrasi dan kearsipan terpadu berbasis web untuk **Lembaga Arsip & Dokumentasi Sejarah (LADS)** yang memadukan pelestarian khazanah sejarah Nusantara dengan kemudahan layanan publik digital.

## Identitas Tim — Tim Mamberamo

| No | Nama Anggota |
| :-: | :--- |
| 1 | **Marshel Andhino S Gorung** |
| 2 | **Andi Muh. Yusran Haris** |
| 3 | **Alya Afrilia Iswanty** |

---

## Konsep Desain: *Modern Heritage*

Mengangkat pendekatan visual **"Kertas arsip bertemu layar digital"**—memadukan warna kertas perkamen hangat (`#F6F1E7`), hijau tinta institusional (`#1F3A34`), dan aksen kuningan (`#B08D57`) dengan motif map arsip fisik, kartu katalog laci, serta stempel verifikasi elektronik.

| Token | Hex | Peran |
| --- | --- | --- |
| `--ink` | `#1F3A34` | Warna utama judul, tombol primer, dan section gelap |
| `--brass` | `#B08D57` | Aksen tunggal untuk garis eyebrow, fokus, dan elemen kuningan |
| `--parchment` | `#F6F1E7` | Latar halaman utama |
| `--paper` | `#FFFDF8` | Permukaan kartu, formulir, dan modal |

---

## Fitur Utama

- **Hero Interaktif & Smart Search:** Tumpukan map arsip interaktif (*Manuskrip, Foto, Peta, Dokumen*) serta pencarian cerdas lintas layanan dan koleksi arsip (shortcut `/`).
- **Katalog Layanan Terpadu (`/layanan`):** Informasi persyaratan, estimasi waktu penyelesaian, kode layanan, dan pengajuan permohonan daring.
- **Galeri & Eksplorasi Khazanah Arsip (`/arsip`):** Penjelajahan koleksi manuskrip kuno, foto sejarah, peta kartografi, dan arsip negara lengkap dengan ringkasan gambaran awal dan *lightbox* detail.
- **Pelacakan Resi Real-Time (`/pelacakan`):** Pemantauan tahapan berkas 4 langkah hingga penerbitan dokumen bertanda Tanda Tangan Elektronik (TTE / BSrE). Simulasi nomor resi: `LADS-2026-0891`, `LADS-2026-0456`, `LADS-2026-1024`.
- **Pusat Unduhan & FAQ:** Unduhan template surat resmi (PDF/DOCX) dan tanya jawab seputar layanan kearsipan.
- **Portal Arsiparis / Admin (`/admin`):** Ruang kerja internal untuk memverifikasi antrean permohonan, memajukan tahapan resi, mengelola katalog layanan, koleksi arsip, serta dokumen unduhan & FAQ.

---

## Teknologi

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Bahasa:** TypeScript
- **Styling & Animasi:** Tailwind CSS v4, Custom Heritage CSS Tokens, Framer Motion, Lucide Icons, Recharts

---

## Menjalankan Proyek Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```

2. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

3. Buka `http://localhost:3000` di peramban (dan `http://localhost:3000/admin` untuk mencoba Portal Admin).

---

© 2026 **SAPA Digital** · Dikembangkan oleh **Tim Mamberamo** (*Marshel Andhino S Gorung, Andi Muh. Yusran Haris, Alya Afrilia Iswanty*). Seluruh nomor resi dan data layanan pada prototipe ini bersifat simulasi.
