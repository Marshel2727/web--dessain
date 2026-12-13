import { FaqItem, TemplateDocument } from "@/types/sapa";

export const TEMPLATE_DOCUMENTS: TemplateDocument[] = [
  {
    id: "tpl-riset",
    title: "Template Surat Permohonan Riset",
    description:
      "Format surat pengantar resmi bagi peneliti, dosen, mahasiswa, maupun jurnalis untuk mengakses ruang baca serta koleksi arsip terbatas LADS.",
    format: "DOCX",
    fileSize: "1,2 KB",
    updatedAt: "Nov 2026",
    category: "Akademik & Pers",
    fileName: "template-surat-permohonan-riset.docx",
    staticFileUrl: "/assets/docs/template-surat-permohonan-riset.docx",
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
- Kode Arsip Dituju  : [Contoh: LADS/MS/1824/017 / Periode Tahun]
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
    fileSize: "1,4 KB",
    updatedAt: "Nov 2026",
    category: "Akses Publik",
    fileName: "formulir-hak-cipta-arsip.pdf",
    staticFileUrl: "/assets/docs/formulir-hak-cipta-arsip.pdf",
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
    fileSize: "1,4 KB",
    updatedAt: "Okt 2026",
    category: "Fasilitas Publik",
    fileName: "sop-peminjaman-ruang-pameran.pdf",
    staticFileUrl: "/assets/docs/sop-peminjaman-ruang-pameran.pdf",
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
    id: "tpl-salinan-arsip",
    title: "Formulir Permohonan Salinan Arsip",
    description:
      "Isi kode katalog arsip, resolusi pindaian, dan format salinan digital yang dibutuhkan untuk pengajuan layanan reproduksi arsip sejarah.",
    format: "DOCX",
    fileSize: "1,1 KB",
    updatedAt: "Des 2026",
    category: "Akses Publik",
    fileName: "formulir-permohonan-salinan-arsip.docx",
    staticFileUrl: "/assets/docs/formulir-permohonan-salinan-arsip.docx",
    sampleContent: `LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)
FORMULIR PERMOHONAN SALINAN ARSIP SEJARAH

Nama Pemohon      : ..............................................
Instansi / Asal   : ..............................................
Kode Katalog      : ..............................................
Format Diminta    : [ ] PDF Ber-TTE  [ ] TIFF 600 DPI  [ ] JPEG Resolusi Tinggi
Keperluan         : [ ] Akademik  [ ] Publikasi Pers  [ ] Edukasi Publik
`,
  },
  {
    id: "tpl-panduan-online",
    title: "Panduan Pengajuan Layanan Online",
    description:
      "Langkah lengkap mengajukan permohonan layanan, mengunggah surat pengantar, dan melacak nomor resi secara daring melalui SAPA Digital.",
    format: "PDF",
    fileSize: "1,4 KB",
    updatedAt: "Des 2026",
    category: "Akses Publik",
    fileName: "panduan-pengajuan-layanan-online.pdf",
    staticFileUrl: "/assets/docs/panduan-pengajuan-layanan-online.pdf",
    sampleContent: `PANDUAN PENGAJUAN LAYANAN ONLINE — SAPA DIGITAL LADS

1. Pilih layanan yang sesuai melalui Katalog Layanan atau pencarian cerdas.
2. Klik "Ajukan layanan ini" dan lengkapi data pemohon serta surat pengantar.
3. Simpan nomor resi (format LADS-2026-XXXX) untuk memantau progres hingga tahap Selesai (TTE).
`,
  },
  {
    id: "tpl-restorasi",
    title: "Lembar Asesmen Kondisi Dokumen (Restorasi)",
    description:
      "Panduan pencatatan tingkat keasaman kertas, robekan, dan jamur sebelum mengikuti sesi konsultasi restorasi serta alih media bersama konservator.",
    format: "DOCX",
    fileSize: "1,3 KB",
    updatedAt: "Okt 2026",
    category: "Konservasi",
    fileName: "Lembar_Asesmen_Kondisi_Dokumen_LADS.docx",
    staticFileUrl: "/assets/docs/lembar-asesmen-kondisi-dokumen-lads.docx",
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
    fileSize: "1,2 KB",
    updatedAt: "Des 2026",
    category: "Legalitas",
    fileName: "contoh-dokumen-tte.pdf",
    staticFileUrl: "/assets/docs/contoh-dokumen-tte.pdf",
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
    question: "Apa saja syarat umum untuk mengajukan permohonan layanan atau riset arsip secara daring?",
    answer:
      "Siapkan kartu identitas aktif (KTP, KTM, Paspor, atau Kartu Pers) dan surat pengantar resmi dari instansi, kampus, atau redaksi. Syarat khusus tiap layanan tercantum di kartu katalog dan template siap pakai pada Pusat Unduhan (format PDF, JPG, PNG, atau DOCX).",
  },
  {
    id: "faq-2",
    category: "Biaya Layanan",
    question: "Apakah seluruh layanan administrasi dan akses arsip di LADS dikenakan biaya?",
    answer:
      "Konsultasi konservasi awal, validasi, serta izin penelitian akademik/non-komersial tidak dipungut biaya (Rp 0). Salinan arsip resolusi tinggi komersial, legalisasi khusus, dan peminjaman aula mengikuti tarif PNBP resmi yang rinciannya dikirim setelah berkas diverifikasi.",
  },
  {
    id: "faq-3",
    category: "Validitas TTE",
    question: "Apakah dokumen bertanda Tanda Tangan Elektronik (TTE) LADS sah secara hukum?",
    answer:
      "Ya. Dokumen yang terbit pada Tahap 4 (Selesai) dibubuhi Tanda Tangan Elektronik tersertifikasi Balai Sertifikasi Elektronik (BSrE) yang memiliki kekuatan hukum setara tanda tangan basah sesuai UU Informasi dan Transaksi Elektronik, lengkap dengan kode verifikasi dan kode QR.",
  },
  {
    id: "faq-4",
    category: "Biaya Layanan",
    question: "Berapa lama permohonan diproses sejak formulir dikirimkan?",
    answer:
      "Estimasi waktu proses berkisar antara 1 hingga 5 hari kerja tergantung jenis layanan: Validasi & Autentikasi Arsip 1 hari kerja, Salinan Arsip Sejarah dan Peminjaman Aula 2 hari kerja, Izin Riset 3 hari kerja, Digitalisasi Instansi 4 hari kerja, serta Konsultasi Restorasi 5 hari kerja.",
  },
  {
    id: "faq-5",
    category: "Syarat Pengajuan",
    question: "Bagaimana cara melacak perkembangan permohonan setelah formulir terkirim?",
    answer:
      "Setelah formulir terkirim, sistem otomatis menerbitkan Nomor Resi berformat LADS-2026-XXXX. Masukkan nomor resi tersebut pada bagian Lacak Status untuk memantau progres secara langsung dari Tahap 1 (Diajukan) hingga Tahap 4 (Selesai).",
  },
  {
    id: "faq-6",
    category: "Pelestarian Arsip",
    question: "Bisakah saya melihat naskah aslinya secara langsung di ruang baca?",
    answer:
      "Arsip yang sudah dialihmediakan seperti manuskrip Lontara, negatif kaca, dan peta abad XIX diakses dalam format digital agar fisik aslinya tidak lapuk. Akses fisik terbatas tetap dimungkinkan untuk riset khusus melalui Izin Penelitian dengan pendampingan arsiparis.",
  },
  {
    id: "faq-7",
    category: "Pelestarian Arsip",
    question: "Bagaimana instansi atau komunitas mengajukan konsultasi penyelamatan arsip yang mulai rusak?",
    answer:
      "Gunakan layanan Konsultasi Restorasi & Alih Media Dokumen (LAY-03) dengan melampirkan foto kondisi terkini dan perkiraan tahun dokumen. Konservator LADS akan menyusun berita acara asesmen dan rekomendasi alih media berstandar kearsipan.",
  },
];
