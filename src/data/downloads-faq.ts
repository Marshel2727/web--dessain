import { FaqItem, TemplateDocument } from "@/types/sapa";

export const TEMPLATE_DOCUMENTS: TemplateDocument[] = [
  {
    id: "tpl-riset",
    title: "Template Surat Permohonan Riset",
    description:
      "Format surat pengantar resmi bagi peneliti, dosen, mahasiswa, maupun jurnalis untuk mengakses ruang baca serta koleksi arsip terbatas LADS.",
    format: "DOCX",
    fileSize: "184 KB",
    updatedAt: "Nov 2026",
    category: "Akademik & Pers",
    fileName: "Template_Surat_Permohonan_Riset_LADS_2026.docx",
    sampleContent: `LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)
PORTAL SAPA DIGITAL — TEMPLATE SURAT PERMOHONAN RISET

Nomor      : [Nomor Surat Instansi/Universitas]
Lampiran   : 1 (Satu) Berkas Proposal Singkat
Hal        : Permohonan Izin Penelitian & Akses Khazanah Arsip

Yth. Kepala Lembaga Arsip & Dokumentasi Sejarah (LADS)
di Tempat

Dengan hormat,
Sehubungan dengan penyusunan penelitian/liputan berjudul "[Judul Penelitian]", kami memohon izin akses penelaahan arsip pada:
- Nama Pemohon       : [Nama Lengkap]
- Instansi / Redaksi : [Nama Universitas / Media / Lembaga]
- Kode Arsip Dituju  : [Contoh: LADS-MAN-1812-003 / Periode Tahun]
- Jadwal Kunjungan   : [Tanggal Mulai s.d. Selesai]

Pemohon bersedia mematuhi seluruh ketentuan pelestarian dokumen fisik dan etika sitasi arsip LADS.

Hormat kami,
[Tanda Tangan & Stempel Instansi]
`,
  },
  {
    id: "tpl-hak-cipta",
    title: "Formulir Hak Cipta Arsip",
    description:
      "Surat pernyataan pemanfaatan salinan arsip foto, peta, dan manuskrip beserta ketentuan atribusi sumber resmi Lembaga Arsip & Dokumentasi Sejarah.",
    format: "PDF",
    fileSize: "340 KB",
    updatedAt: "Nov 2026",
    category: "Akses Publik",
    fileName: "Formulir_Hak_Cipta_Arsip_LADS_2026.pdf",
    sampleContent: `LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)
FORMULIR PERNYATAAN HAK CIPTA & PENGGUNAAN SALINAN ARSIP

1. Identitas Pemohon
   Nama Lengkap : ..............................................
   Instansi     : ..............................................
   Nomor Resi   : LADS-2026-____

2. Daftar Koleksi yang Dimohonkan
   Kode Katalog : ..............................................
   Tujuan Pakai : [ ] Penelitian/Skripsi  [ ] Pameran Edukasi  [ ] Publikasi Media

3. Ketentuan Atribusi Wajib
   Setiap publikasi wajib mencantumkan kredit: "Koleksi Lembaga Arsip & Dokumentasi Sejarah (LADS)" beserta kode katalog asli dan dilarang memperjualbelikan salinan tanpa izin tertulis.

Ditandatangani di .................., tanggal ..................
`,
  },
  {
    id: "tpl-sop-pameran",
    title: "SOP Peminjaman Ruang Pameran",
    description:
      "Pedoman standar tata pamer, kapasitas aula, pengaturan pencahayaan bebas UV, serta prosedur keamanan koleksi saat meminjam fasilitas publik LADS.",
    format: "PDF",
    fileSize: "1,2 MB",
    updatedAt: "Okt 2026",
    category: "Fasilitas Publik",
    fileName: "SOP_Peminjaman_Ruang_Pameran_LADS_2026.pdf",
    sampleContent: `STANDAR OPERASIONAL PROSEDUR (SOP)
PEMINJAMAN RUANG PAMERAN & AULA ARSIP — LADS

Pasal 1 — Ruang Lingkup Fasilitas
- Galeri Khazanah Nusantara (Kapasitas 120 pengunjung, suhu terkontrol 20°C / 48% RH).
- Aula Utama LADS (Kapasitas 200 kursi, dilengkapi sistem audio & proyektor arsip).

Pasal 2 — Persyaratan Teknis Pameran
1. Dilarang menggunakan pencahayaan halogen atau lampu berkadar UV tinggi di dekat reproduksi manuskrip.
2. Pengajuan wajib melampirkan Kerangka Acuan Kerja (TOR) minimal 7 hari sebelum acara.
3. Konfirmasi jadwal diterbitkan maksimal 2 hari kerja melalui Portal SAPA Digital.
`,
  },
  {
    id: "tpl-restorasi",
    title: "Lembar Asesmen Kondisi Dokumen (Restorasi)",
    description:
      "Panduan pencatatan tingkat keasaman kertas, robekan, dan jamur sebelum mengikuti sesi konsultasi restorasi serta alih media bersama konservator.",
    format: "DOCX",
    fileSize: "215 KB",
    updatedAt: "Okt 2026",
    category: "Konservasi",
    fileName: "Lembar_Asesmen_Kondisi_Dokumen_LADS.docx",
    sampleContent: `LEMBAR ASESMEN AWAL KONSERVASI & ALIH MEDIA — LADS

A. Data Pemilik / Instansi Arsip:
B. Perkiraan Tahun & Jenis Kertas/Media:
C. Indikator Kerusakan (Centang yang sesuai):
   [ ] Kertas rapuh / menguning (keasaman tinggi)
   [ ] Tinta luntur / korosi tinta besi-galus
   [ ] Noda lembap / bekas jamur / serangga
   [ ] Lipatan robek / jilidan terlepas

Lampirkan 2-3 foto dokumentasi kondisi dokumen saat mengajukan layanan LAY-03 di SAPA Digital.
`,
  },
  {
    id: "tpl-validasi-tte",
    title: "Panduan Verifikasi Tanda Tangan Elektronik (TTE)",
    description:
      "Petunjuk teknis pengecekan keabsahan sertifikat elektronik BSrE pada dokumen salinan maupun legalisasi resmi terbitan LADS.",
    format: "PDF",
    fileSize: "490 KB",
    updatedAt: "Des 2026",
    category: "Legalitas",
    fileName: "Panduan_Verifikasi_TTE_BSrE_LADS.pdf",
    sampleContent: `PANDUAN VERIFIKASI TANDA TANGAN ELEKTRONIK (TTE)
LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)

Setiap dokumen digital resmi LADS dilengkapi:
1. Tanda Tangan Elektronik tersertifikasi Balai Sertifikasi Elektronik (BSrE).
2. Kode Verifikasi unik (format: BSRE-LADS-2026-XXXX) dan QR Code di pojok kanan bawah.
3. Dokumen PDF/A yang tidak dapat dimodifikasi tanpa memutus validitas segel kriptografis.

Untuk mengecek status penerbitan dokumen, masukkan Nomor Resi pada fitur Pelacakan Status SAPA Digital.
`,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Syarat Pengajuan",
    question: "Apa saja syarat utama untuk mengajukan permohonan salinan atau riset arsip secara daring?",
    answer:
      "Pemohon cukup menyiapkan kartu identitas aktif (KTP/Paspor/Kartu Pers/KTM) serta mengunggah Surat Pengantar resmi dari instansi atau Formulir Pernyataan Hak Cipta Arsip dalam format PDF, DOCX, JPG, atau PNG melalui formulir pengajuan SAPA Digital.",
  },
  {
    id: "faq-2",
    category: "Biaya Layanan",
    question: "Apakah seluruh layanan administrasi dan akses arsip di LADS dikenakan biaya?",
    answer:
      "Sebagian besar layanan akses publik, izin penelitian akademik, dan konsultasi awal konservasi bersifat gratis (Rp 0) untuk kepentingan pendidikan dan non-komersial. Layanan legalisasi khusus atau alih media berskala instansi mengikuti ketentuan tarif PNBP resmi dan kesepakatan kerja sama yang transparan.",
  },
  {
    id: "faq-3",
    category: "Validitas TTE",
    question: "Apakah salinan arsip bertanda Tanda Tangan Elektronik (TTE) LADS sah secara hukum?",
    answer:
      "Ya. Setiap dokumen digital yang terbit pada Tahap 4 (Selesai) telah dibubuhi Tanda Tangan Elektronik tersertifikasi Balai Sertifikasi Elektronik (BSrE) sesuai UU ITE. Validitasnya setara dengan tanda tangan basah dan cap instansi, serta dapat diverifikasi melalui kode unik BSRE-LADS.",
  },
  {
    id: "faq-4",
    category: "Pelestarian Arsip",
    question: "Mengapa pemohon diarahkan menerima salinan digital terlebih dahulu dibanding melihat arsip fisik?",
    answer:
      "Dokumen bersejarah seperti naskah Lontara, negatif foto kaca, dan peta abad XIX sangat rentan mengalami pelapukan akibat paparan cahaya, kelembapan, serta sentuhan tangan berulang. Alih media digital melindungi kondisi fisik asli agar tetap lestari bagi generasi mendatang.",
  },
  {
    id: "faq-5",
    category: "Syarat Pengajuan",
    question: "Bagaimana cara melacak perkembangan berkas setelah mengirim formulir pengajuan?",
    answer:
      "Setelah menekan tombol Kirim Permohonan, sistem otomatis menerbitkan Nomor Resi unik (misalnya LADS-2026-0891). Masukkan nomor resi tersebut pada kolom Pelacakan Status Dokumen untuk memantau progres dari Tahap 1 (Diajukan) hingga Tahap 4 (Selesai).",
  },
  {
    id: "faq-6",
    category: "Biaya Layanan",
    question: "Berapa lama waktu penyelesaian layanan sejak permohonan dikirimkan?",
    answer:
      "Estimasi waktu proses (SLA) bervariasi sesuai kompleksitas layanan: Validasi & Autentikasi Arsip memakan 1 hari kerja, Salinan Arsip Sejarah dan Peminjaman Aula 2 hari kerja, Izin Riset 3 hari kerja, serta Konsultasi Restorasi 5 hari kerja.",
  },
];
