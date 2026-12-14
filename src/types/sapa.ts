export type ServiceCategory =
  | "Akses Publik"
  | "Akademik & Pers"
  | "Konservasi"
  | "Fasilitas Publik"
  | "Legalitas"
  | "Transformasi Digital";

export interface ServiceItem {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  estimatedTime: string;
  shortDescription: string;
  requirements: string[];
  outputFormat: string;
  fee: string;
  keywords: string[];
  iconName: "file-text" | "book-open" | "shield-check" | "building" | "stamp" | "scan-line";
  imageUrl: string;
  imageAlt: string;
  sourceCredit: string;
  sourceUrl: string;
  license: string;
}

export interface ArchiveItem {
  id: string;
  catalogCode: string;
  title: string;
  era: string;
  category: "Manuskrip Kuno" | "Foto Sejarah" | "Peta & Kartografi" | "Arsip Negara" | "Dokumen Autentik";
  digitizedStatus: "Tersedia Digital" | "Proses Alih Media" | "Akses Terbatas (Fisik)";
  condition: string;
  summary: string;
  relatedServiceId: string;
  keywords: string[];
  imageUrl: string;
  imageAlt: string;
  sourceCredit: string;
  sourceUrl: string;
  license: string;
  originLocation?: string;
  resolution?: string;
}

export interface TrackingStage {
  step: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  timestamp?: string;
  officerNote?: string;
  status: "completed" | "current" | "pending" | "rejected";
}

export interface TrackingRecord {
  receiptNumber: string;
  applicantName: string;
  applicantEmail?: string;
  institution: string;
  serviceId: string;
  serviceName: string;
  submittedAt: string;
  estimatedCompletion: string;
  currentStep: 1 | 2 | 3 | 4;
  status?: "active" | "completed" | "rejected";
  rejectionReason?: string;
  rejectedAt?: string;
  documentFileName?: string;
  documentFileSize?: string;
  documentMimeType?: string;
  documentDataUrl?: string;
  tteVerificationCode?: string;
  stages: TrackingStage[];
}

export interface TemplateDocument {
  id: string;
  title: string;
  description: string;
  format: "PDF" | "DOCX";
  fileSize: string;
  updatedAt: string;
  category: string;
  fileName: string;
  sampleContent: string;
  staticFileUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: "Syarat Pengajuan" | "Biaya Layanan" | "Validitas TTE" | "Pelestarian Arsip";
}

export interface SubmissionFormData {
  applicantName: string;
  applicantEmail?: string;
  institution: string;
  serviceId: string;
  serviceName: string;
  notes?: string;
  fileName: string;
  fileSizeLabel: string;
  fileMimeType?: string;
  fileDataUrl?: string;
}
