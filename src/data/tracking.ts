import { SERVICES } from "@/data/services";
import { SubmissionFormData, TrackingRecord, TrackingStage } from "@/types/sapa";

export const STAGE_DEFINITIONS: Array<{
  step: 1 | 2 | 3 | 4;
  title: string;
  description: string;
}> = [
  {
    step: 1,
    title: "Diajukan",
    description: "Berkas permohonan diterima sistem.",
  },
  {
    step: 2,
    title: "Diverifikasi",
    description: "Kelengkapan syarat diperiksa arsiparis.",
  },
  {
    step: 3,
    title: "Ditandatangani / Alih Media",
    description: "Proses digitalisasi & Tanda Tangan Elektronik (TTE).",
  },
  {
    step: 4,
    title: "Selesai",
    description: "Dokumen digital siap diunduh / jadwal terkonfirmasi.",
  },
];

function buildStages(
  currentStep: 1 | 2 | 3 | 4,
  details: Partial<Record<1 | 2 | 3 | 4, { timestamp?: string; officerNote?: string }>>
): TrackingStage[] {
  return STAGE_DEFINITIONS.map((def) => {
    const status: TrackingStage["status"] =
      def.step < currentStep
        ? "completed"
        : def.step === currentStep
          ? "current"
          : "pending";
    const meta = details[def.step];
    return {
      step: def.step,
      title: def.title,
      description: def.description,
      timestamp: meta?.timestamp,
      officerNote: meta?.officerNote,
      status,
    };
  });
}

export const INITIAL_TRACKING_RECORDS: Record<string, TrackingRecord> = {
  "LADS-2026-0891": {
    receiptNumber: "LADS-2026-0891",
    applicantName: "Dr. Ratna Sari Dewi, M.Hum.",
    institution: "Departemen Ilmu Sejarah, Universitas Hasanuddin",
    serviceId: "salinan-arsip-sejarah",
    serviceName: "Permohonan Salinan Arsip Sejarah",
    submittedAt: "10 Des 2026, 09:14 WIB",
    estimatedCompletion: "12 Des 2026",
    currentStep: 3,
    documentFileName: "Surat_Pengantar_Riset_Unhas_2026.pdf",
    stages: buildStages(3, {
      1: {
        timestamp: "10 Des 2026, 09:14 WIB",
        officerNote: "Registrasi daring tervalidasi otomatis beserta surat pengantar PDF.",
      },
      2: {
        timestamp: "10 Des 2026, 13:40 WIB",
        officerNote:
          "Arsiparis Madya (Hendra Wijaya) menyetujui akses koleksi foto LADS-FOT-1948-014.",
      },
      3: {
        timestamp: "11 Des 2026, 10:25 WIB",
        officerNote:
          "Pemindaian 600 DPI rampung; berkas sedang dalam antrean pembubuhan TTE Kepala LADS.",
      },
    }),
  },
  "LADS-2026-0456": {
    receiptNumber: "LADS-2026-0456",
    applicantName: "Rahmat Hidayat",
    institution: "Harian Fajar",
    serviceId: "salinan-arsip-sejarah",
    serviceName: "Permohonan Salinan Arsip Sejarah",
    submittedAt: "02 Des 2026, 08:30 WIB",
    estimatedCompletion: "04 Des 2026",
    currentStep: 4,
    documentFileName: "Surat_Tugas_Redaksi_Harian_Fajar.pdf",
    tteVerificationCode: "BSRE-LADS-2026-0456-TTE",
    stages: buildStages(4, {
      1: {
        timestamp: "02 Des 2026, 08:30 WIB",
        officerNote: "Permohonan salinan arsip foto Pelabuhan Makassar diterima sistem.",
      },
      2: {
        timestamp: "02 Des 2026, 13:05 WIB",
        officerNote: "Identitas pers dan formulir hak cipta arsip telah diverifikasi arsiparis.",
      },
      3: {
        timestamp: "03 Des 2026, 11:20 WIB",
        officerNote: "Salinan digital 600 DPI dan tanda tangan elektronik (TTE) BSrE selesai diterbitkan.",
      },
      4: {
        timestamp: "04 Des 2026, 09:15 WIB",
        officerNote: "Dokumen digital ber-TTE resmi siap diunduh oleh pemohon.",
      },
    }),
  },
  "LADS-2026-1024": {
    receiptNumber: "LADS-2026-1024",
    applicantName: "Andi Sitti Aisyah",
    institution: "Komunitas Sejarah Makassar",
    serviceId: "peminjaman-ruang-pameran-aula",
    serviceName: "Peminjaman Ruang Pameran & Aula Arsip",
    submittedAt: "12 Des 2026, 16:48 WIB",
    estimatedCompletion: "15 Des 2026",
    currentStep: 1,
    documentFileName: "TOR_Pameran_Jejak_Maritim_Makassar.pdf",
    stages: buildStages(1, {
      1: {
        timestamp: "12 Des 2026, 16:48 WIB",
        officerNote: "Proposal peminjaman Ruang Pameran LADS diterima dan masuk antrean verifikasi arsiparis.",
      },
    }),
  },
  "LADS-2026-0745": {
    receiptNumber: "LADS-2026-0745",
    applicantName: "Bagas Prakoso",
    institution: "Redaksi Harian Nusantara Merdeka",
    serviceId: "validasi-autentikasi-arsip",
    serviceName: "Validasi & Autentikasi Arsip",
    submittedAt: "08 Des 2026, 10:02 WIB",
    estimatedCompletion: "09 Des 2026",
    currentStep: 4,
    documentFileName: "Permohonan_Autentikasi_KAA1955.pdf",
    tteVerificationCode: "BSRE-LADS-2026-0745-A92C",
    stages: buildStages(4, {
      1: {
        timestamp: "08 Des 2026, 10:02 WIB",
        officerNote: "Permohonan verifikasi bundel LADS-NEG-1955-087 diterima sistem.",
      },
      2: {
        timestamp: "08 Des 2026, 11:30 WIB",
        officerNote: "Kecocokan register dan nomor inventaris arsip negara terkonfirmasi.",
      },
      3: {
        timestamp: "08 Des 2026, 15:48 WIB",
        officerNote: "Sertifikat autentikasi ditandatangani secara elektronik (BSrE).",
      },
      4: {
        timestamp: "09 Des 2026, 08:15 WIB",
        officerNote: "Dokumen salinan ber-TTE resmi tersedia dan siap diunduh.",
      },
    }),
  },
  "LADS-2026-0914": {
    receiptNumber: "LADS-2026-0914",
    applicantName: "Nadia Kusumawardhani, S.Ars.",
    institution: "Komunitas Jelajah Pusaka Nusantara",
    serviceId: "peminjaman-ruang-pameran-aula",
    serviceName: "Peminjaman Ruang Pameran & Aula Arsip",
    submittedAt: "11 Des 2026, 14:20 WIB",
    estimatedCompletion: "13 Des 2026",
    currentStep: 2,
    documentFileName: "Proposal_Pameran_Peta_Nusantara.docx",
    stages: buildStages(2, {
      1: {
        timestamp: "11 Des 2026, 14:20 WIB",
        officerNote: "Permohonan reservasi Galeri Khazanah Nusantara diterima sistem.",
      },
      2: {
        timestamp: "12 Des 2026, 09:05 WIB",
        officerNote:
          "Arsiparis layanan publik sedang memeriksa kesesuaian jadwal dan TOR tata pamer.",
      },
    }),
  },
};

function formatIndonesianDateTime(date: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const day = String(date.getDate()).padStart(2, "0");
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
}

function formatEstimatedCompletion(date: Date, estimatedTime: string): string {
  const match = estimatedTime.match(/\d+/);
  const daysToAdd = match ? Number(match[0]) : 2;
  const target = new Date(date.getTime());
  let added = 0;
  while (added < daysToAdd) {
    target.setDate(target.getDate() + 1);
    const dayOfWeek = target.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      added += 1;
    }
  }
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  return `${String(target.getDate()).padStart(2, "0")} ${months[target.getMonth()]} ${target.getFullYear()}`;
}

export type CreateTrackingRecordInput = SubmissionFormData & {
  estimatedTime?: string;
  existingReceipts?: Iterable<string>;
};

export function createNewTrackingRecord(
  data: CreateTrackingRecordInput
): TrackingRecord {
  const now = new Date();
  const knownReceipts = new Set<string>(Object.keys(INITIAL_TRACKING_RECORDS));
  if (data.existingReceipts) {
    for (const code of data.existingReceipts) {
      knownReceipts.add(code);
    }
  }

  let receiptNumber = "";
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const randomSuffix = String(1000 + Math.floor(Math.random() * 9000));
    const candidate = `LADS-2026-${randomSuffix}`;
    if (!knownReceipts.has(candidate)) {
      receiptNumber = candidate;
      break;
    }
  }
  if (!receiptNumber) {
    receiptNumber = `LADS-2026-${Date.now().toString().slice(-4)}`;
  }

  const matchedService = SERVICES.find((s) => s.id === data.serviceId);
  const estimatedTime =
    data.estimatedTime ?? matchedService?.estimatedTime ?? "2 Hari Kerja";
  const submittedAt = formatIndonesianDateTime(now);
  const estimatedCompletion = formatEstimatedCompletion(now, estimatedTime);

  const noteSuffix = data.notes?.trim()
    ? ` Catatan pemohon: "${data.notes.trim()}".`
    : "";

  return {
    receiptNumber,
    applicantName: data.applicantName.trim(),
    applicantEmail: data.applicantEmail?.trim() || undefined,
    institution: data.institution.trim(),
    serviceId: data.serviceId,
    serviceName: data.serviceName,
    submittedAt,
    estimatedCompletion,
    currentStep: 1,
    documentFileName: data.fileName,
    documentFileSize: data.fileSizeLabel,
    documentMimeType: data.fileMimeType,
    documentDataUrl: data.fileDataUrl,
    stages: buildStages(1, {
      1: {
        timestamp: submittedAt,
        officerNote: `Berkas pengantar (${data.fileName}, ${data.fileSizeLabel}) berhasil diregistrasi ke antrean arsiparis.${noteSuffix}`,
      },
    }),
  };
}
