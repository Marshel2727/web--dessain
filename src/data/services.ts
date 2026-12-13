import { ServiceItem } from "@/types/sapa";

export const SERVICE_CATEGORIES: string[] = [
  "Semua",
  "Akses Publik",
  "Akademik & Pers",
  "Konservasi",
  "Fasilitas Publik",
  "Legalitas",
  "Transformasi Digital",
];

export const POPULAR_KEYWORDS: string[] = [
  "Salinan Arsip Foto",
  "Izin Riset",
  "Restorasi",
  "Peminjaman Aula",
  "Validasi TTE",
  "Manuskrip Kuno",
];

export const SERVICES: ServiceItem[] = [
  {
    id: "salinan-arsip-sejarah",
    code: "LAY-01",
    name: "Permohonan Salinan Arsip Sejarah",
    category: "Akses Publik",
    estimatedTime: "2 Hari Kerja",
    shortDescription:
      "Layanan penyediaan salinan digital beresolusi tinggi untuk foto sejarah, surat kabar lama, peta, dan arsip publik terkurasi tanpa menyentuh fisik asli.",
    requirements: [
      "Identitas pemohon (KTP/Paspor) yang masih berlaku",
      "Surat pengantar permohonan & formulir hak cipta arsip",
      "Kode inventaris atau deskripsi koleksi arsip yang dituju",
    ],
    outputFormat: "Berkas Digital PDF/TIFF bertanda air & TTE",
    fee: "Gratis (Non-komersial)",
    keywords: [
      "Salinan Arsip Foto",
      "Arsip Sejarah",
      "Foto Sejarah",
      "Peta",
      "Reproduksi",
      "Akses Publik",
    ],
    iconName: "file-text",
    imageUrl: "/assets/services/salinan-arsip.jpg",
    imageAlt:
      "Foto lawas, bundel amplop arsip terikat tali rami, dan surat tulisan tangan bersejarah di atas meja kerja arsip",
    sourceCredit: "Pexels / Suzy Hazelwood",
    sourceUrl:
      "https://www.pexels.com/photo/close-up-shot-a-stack-of-letters-5207601/",
    license: "Pexels License",
  },
  {
    id: "izin-penelitian-riset",
    code: "LAY-02",
    name: "Izin Penelitian & Riset Arsip",
    category: "Akademik & Pers",
    estimatedTime: "3 Hari Kerja",
    shortDescription:
      "Penerbitan kartu akses peneliti dan pers untuk penelaahan khazanah arsip tertutup, manuskrip kuno, maupun dokumentasi liputan sejarah.",
    requirements: [
      "Surat pengantar resmi dari universitas, lembaga riset, atau redaksi pers",
      "Proposal singkat topik penelitian & daftar periode arsip",
      "Formulir pernyataan etika pelestarian dokumen",
    ],
    outputFormat: "Surat Izin Riset Elektronik (TTE) & Jadwal Ruang Baca",
    fee: "Gratis",
    keywords: [
      "Izin Riset",
      "Penelitian",
      "Akademik",
      "Pers",
      "Jurnalis",
      "Manuskrip Kuno",
    ],
    iconName: "book-open",
    imageUrl: "/assets/services/izin-riset.jpg",
    imageAlt:
      "Ruang baca perpustakaan bersejarah dengan lengkungan kayu dan rak tinggi berisi koleksi jilid arsip klasik",
    sourceCredit: "Pexels / Ann Marie Ludlow",
    sourceUrl:
      "https://www.pexels.com/photo/low-angle-photography-of-library-1296000/",
    license: "Pexels License",
  },
  {
    id: "konsultasi-restorasi-alih-media",
    code: "LAY-03",
    name: "Konsultasi Restorasi & Alih Media Dokumen",
    category: "Konservasi",
    estimatedTime: "5 Hari Kerja",
    shortDescription:
      "Asesmen teknis bersama konservator LADS untuk penyelamatan naskah rapuh, penanganan kertas berasam, serta rencana alih media berstandar kearsipan.",
    requirements: [
      "Foto kondisi terkini dan dimensi dokumen atau bundel arsip",
      "Surat permohonan konsultasi konservasi dari pemilik/instansi",
      "Catatan riwayat penyimpanan dan estimasi tahun dokumen",
    ],
    outputFormat: "Berita Acara Asesmen Konservasi & Rekomendasi Teknis",
    fee: "Gratis (Konsultasi Awal)",
    keywords: [
      "Restorasi",
      "Konservasi",
      "Perbaikan Naskah",
      "Kertas Rapuh",
      "Alih Media",
    ],
    iconName: "shield-check",
    imageUrl: "/assets/services/restorasi-dokumen.jpg",
    imageAlt:
      "Manuskrip kuno dan buku antik terbuka di atas penopang kayu untuk pemeriksaan dan konservasi naskah",
    sourceCredit: "Unsplash / Bernd Dittrich",
    sourceUrl:
      "https://unsplash.com/photos/an-old-book-and-ancient-manuscript-on-display-qJ8zcLobRg4",
    license: "Unsplash License",
  },
  {
    id: "peminjaman-ruang-pameran-aula",
    code: "LAY-04",
    name: "Peminjaman Ruang Pameran & Aula Arsip",
    category: "Fasilitas Publik",
    estimatedTime: "2 Hari Kerja",
    shortDescription:
      "Reservasi Galeri Khazanah Nusantara atau Aula Utama LADS untuk pameran temporer, bedah buku sejarah, seminar kearsipan, dan diseminasi publik.",
    requirements: [
      "Surat permohonan resmi berisi tanggal, durasi, dan estimasi peserta",
      "Kerangka acuan kegiatan (TOR) sesuai SOP Ruang Pameran LADS",
      "Penanggung jawab teknis tata pamer dan keamanan koleksi",
    ],
    outputFormat: "Surat Konfirmasi Jadwal & Nota Kesepahaman Fasilitas",
    fee: "Sesuai PNBP / Bebas Biaya untuk Edukasi",
    keywords: [
      "Peminjaman Aula",
      "Ruang Pameran",
      "Galeri",
      "Seminar",
      "Fasilitas Publik",
    ],
    iconName: "building",
    imageUrl: "/assets/services/ruang-pameran-aula.jpg",
    imageAlt:
      "Galeri pameran museum bernuansa batu pasir hangat dengan arsitektur lengkung klasik, vitrin pajang, dan pencahayaan hangat",
    sourceCredit: "Pexels / Michael D Beckwith",
    sourceUrl:
      "https://www.pexels.com/photo/elegant-interior-of-art-gallery-in-scotland-31267774/",
    license: "Pexels License",
  },
  {
    id: "validasi-autentikasi-arsip",
    code: "LAY-05",
    name: "Validasi & Autentikasi Arsip",
    category: "Legalitas",
    estimatedTime: "1 Hari Kerja",
    shortDescription:
      "Verifikasi keabsahan salinan dokumen sejarah, penerbitan lembar legalisasi kearsipan, serta pembubuhan Tanda Tangan Elektronik (TTE) tersertifikasi BSrE.",
    requirements: [
      "Salinan dokumen atau nomor register arsip yang akan divalidasi",
      "Surat permohonan legalisasi untuk keperluan hukum/administrasi",
      "Identitas pemohon atau surat kuasa resmi instansi",
    ],
    outputFormat: "Sertifikat Autentikasi & Dokumen PDF bertanda TTE BSrE",
    fee: "Rp 0 – Sesuai Tarif PNBP Legalisasi",
    keywords: [
      "Validasi TTE",
      "Autentikasi",
      "Legalisasi",
      "Sertifikat",
      "Legalitas",
    ],
    iconName: "stamp",
    imageUrl: "/assets/services/validasi-autentikasi.jpg",
    imageAlt:
      "Amplop dokumen bersegel lilin perunggu, stempel kuningan, dan mesin tik klasik bernuansa teal di atas kertas perkamen",
    sourceCredit: "Unsplash / Ranurte",
    sourceUrl:
      "https://unsplash.com/photos/envelopes-typewriter-and-wax-seals-are-arranged-Prtz_RA7jvA",
    license: "Unsplash License",
  },
  {
    id: "alih-media-digitalisasi-instansi",
    code: "LAY-06",
    name: "Alih Media & Digitalisasi Arsip Instansi",
    category: "Transformasi Digital",
    estimatedTime: "4 Hari Kerja",
    shortDescription:
      "Pendampingan alih media bundel arsip statis instansi atau komunitas ke format digital preservation PDF/A beserta penyusunan metadata inventaris.",
    requirements: [
      "Daftar pertelaan arsip (volume halaman, jenis media, dan tahun)",
      "Surat tugas atau permohonan kerja sama alih media instansi",
      "Kesepakatan standar metadata dan jadwal serah terima sementara",
    ],
    outputFormat: "Paket Arsip Digital PDF/A, Indeks CSV & Berita Acara",
    fee: "Sesuai Perjanjian Kerja Sama Instansi",
    keywords: [
      "Digitalisasi",
      "Alih Media",
      "Transformasi Digital",
      "PDF/A",
      "Metadata",
    ],
    iconName: "scan-line",
    imageUrl: "/assets/services/alih-media-digitalisasi.jpg",
    imageAlt:
      "Tumpukan bundel dokumen arsip tertata rapi terikat tali biru teal untuk proses alih media dan digitalisasi instansi",
    sourceCredit: "Pexels / Božo Gunjajević",
    sourceUrl:
      "https://www.pexels.com/photo/organized-stacks-of-paper-bound-with-string-34568328/",
    license: "Pexels License",
  },
];
