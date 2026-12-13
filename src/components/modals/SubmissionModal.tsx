"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  Loader2,
  Paperclip,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createNewTrackingRecord } from "@/data/tracking";
import type { ServiceItem, SubmissionFormData, TrackingRecord } from "@/types/sapa";

export interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: ServiceItem[];
  initialServiceId?: string;
  prefilledNote?: string;
  onSubmitSuccess: (record: TrackingRecord) => void;
  onTrackCreatedReceipt: (receiptNumber: string) => void;
  onNotify: (title: string, description?: string) => void;
}

interface SelectedFileMeta {
  name: string;
  sizeLabel: string;
}

const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isAcceptedFileName(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function SubmissionModal({
  isOpen,
  onClose,
  services,
  initialServiceId,
  prefilledNote,
  onSubmitSuccess,
  onTrackCreatedReceipt,
  onNotify,
}: SubmissionModalProps) {
  const titleId = useId();
  const modalKey = `${initialServiceId ?? "default"}::${prefilledNote ?? ""}`;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="submission-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/55 p-4 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            key={modalKey}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#CFC8B8] bg-[#FFFFFF] shadow-2xl"
          >
            <SubmissionModalContent
              titleId={titleId}
              services={services}
              initialServiceId={initialServiceId}
              prefilledNote={prefilledNote}
              onClose={onClose}
              onSubmitSuccess={onSubmitSuccess}
              onTrackCreatedReceipt={onTrackCreatedReceipt}
              onNotify={onNotify}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SubmissionModalContentProps {
  titleId: string;
  services: ServiceItem[];
  initialServiceId?: string;
  prefilledNote?: string;
  onClose: () => void;
  onSubmitSuccess: (record: TrackingRecord) => void;
  onTrackCreatedReceipt: (receiptNumber: string) => void;
  onNotify: (title: string, description?: string) => void;
}

function SubmissionModalContent({
  titleId,
  services,
  initialServiceId,
  prefilledNote,
  onClose,
  onSubmitSuccess,
  onTrackCreatedReceipt,
  onNotify,
}: SubmissionModalContentProps) {
  const defaultServiceId =
    services.find((service) => service.id === initialServiceId)?.id ??
    services[0]?.id ??
    "";

  const [applicantName, setApplicantName] = useState("");
  const [institution, setInstitution] = useState("");
  const [serviceId, setServiceId] = useState(defaultServiceId);
  const [notes, setNotes] = useState(prefilledNote ?? "");
  const [selectedFile, setSelectedFile] = useState<SelectedFileMeta | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<TrackingRecord | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const selectedService =
    services.find((service) => service.id === serviceId) ?? services[0];

  const handleAttachFile = (file: File | undefined) => {
    if (!file) return;
    if (!isAcceptedFileName(file.name)) {
      setValidationError(
        "Format berkas tidak didukung. Gunakan file PDF, DOC, DOCX, JPG, atau PNG."
      );
      return;
    }
    setValidationError(null);
    setSelectedFile({
      name: file.name,
      sizeLabel: formatFileSize(file.size),
    });
  };

  const handleUseDemoFile = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setValidationError(null);
    setSelectedFile({
      name: "Surat_Pengantar_Permohonan_LADS_2026.pdf",
      sizeLabel: "248 KB",
    });
    onNotify(
      "Berkas contoh dilampirkan",
      "Surat_Pengantar_Permohonan_LADS_2026.pdf (248 KB) siap dikirim."
    );
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    handleAttachFile(droppedFile);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedName = applicantName.trim();
    const trimmedInstitution = institution.trim();

    if (!trimmedName) {
      setValidationError("Mohon lengkapi Nama Pemohon terlebih dahulu.");
      return;
    }
    if (!trimmedInstitution) {
      setValidationError("Mohon lengkapi Instansi / Asal pemohon terlebih dahulu.");
      return;
    }
    if (!selectedService) {
      setValidationError("Mohon pilih jenis layanan yang diajukan.");
      return;
    }
    if (!selectedFile) {
      setValidationError(
        "Mohon unggah Surat Pengantar atau klik tombol \"Gunakan Berkas Contoh\" untuk uji coba cepat."
      );
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    const payload: SubmissionFormData = {
      applicantName: trimmedName,
      institution: trimmedInstitution,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      notes: notes.trim() || undefined,
      fileName: selectedFile.name,
      fileSizeLabel: selectedFile.sizeLabel,
    };

    submitTimerRef.current = window.setTimeout(() => {
      const record = createNewTrackingRecord(payload);
      onSubmitSuccess(record);
      setCreatedRecord(record);
      setIsSubmitting(false);
      onNotify(
        "Permohonan berhasil dikirim",
        `Nomor Resi ${record.receiptNumber} telah diterbitkan.`
      );
    }, 350);
  };

  const handleCopyReceipt = async () => {
    if (!createdRecord) return;
    try {
      await navigator.clipboard.writeText(createdRecord.receiptNumber);
      setCopiedReceipt(true);
      onNotify(
        "Nomor resi disalin",
        `${createdRecord.receiptNumber} siap ditempel ke kolom pelacakan.`
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedReceipt(false);
      }, 2200);
    } catch {
      onNotify(
        "Salin manual",
        `Silakan salin nomor resi: ${createdRecord.receiptNumber}`
      );
    }
  };

  if (createdRecord) {
    return (
      <>
        <div className="flex items-start justify-between border-b border-[#E4DFD3] bg-[#F7F5F0] px-6 py-5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#246A47]">
              RESI DIGITAL RESMI · LADS
            </p>
            <h2
              id={titleId}
              className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#1C1B18]"
            >
              Permohonan Berhasil Diterima Sistem
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-transparent p-1.5 text-[#5F5B52] transition-colors hover:border-[#CFC8B8] hover:bg-[#EFECE4] hover:text-[#1C1B18]"
            aria-label="Tutup jendela resi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          <div className="rounded-xl border border-[#143A3B]/20 bg-[#E8F0EF]/55 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#143A3B] text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#5F5B52]">
                    Nomor Resi Permohonan Anda
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-[#143A3B]">
                    {createdRecord.receiptNumber}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyReceipt}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:border-[#143A3B] hover:bg-[#F7F5F0]"
              >
                {copiedReceipt ? (
                  <>
                    <Check className="h-4 w-4 text-[#246A47]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#143A3B]" />
                    <span>Salin Nomor Resi</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#E4DFD3] bg-[#F7F5F0]/70 p-5">
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-[#5F5B52]">Nama Pemohon</dt>
                <dd className="mt-0.5 font-semibold text-[#1C1B18]">
                  {createdRecord.applicantName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#5F5B52]">Instansi / Asal</dt>
                <dd className="mt-0.5 font-semibold text-[#1C1B18]">
                  {createdRecord.institution}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-[#5F5B52]">Layanan Dipilih</dt>
                <dd className="mt-0.5 font-semibold text-[#143A3B]">
                  {createdRecord.serviceName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#5F5B52]">Status Saat Ini</dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#E8F0EF] px-2.5 py-0.5 text-xs font-semibold text-[#143A3B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2B5B84]" />
                  Tahap 1: Diajukan
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#5F5B52]">Estimasi Selesai</dt>
                <dd className="mt-0.5 font-medium text-[#1C1B18]">
                  {createdRecord.estimatedCompletion}
                </dd>
              </div>
              {createdRecord.documentFileName && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-[#5F5B52]">
                    Surat Pengantar Terlampir
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 font-mono text-xs text-[#1C1B18]">
                    <Paperclip className="h-3.5 w-3.5 text-[#B4692D]" />
                    <span>{createdRecord.documentFileName}</span>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#E4DFD3] bg-[#F7F5F0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#EFECE4]"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => onTrackCreatedReceipt(createdRecord.receiptNumber)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#143A3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2829]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Lacak Status Sekarang</span>
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-[#E4DFD3] bg-[#F7F5F0] px-6 py-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#B4692D]">
            FORMULIR PENGAJUAN · SAPA DIGITAL
          </p>
          <h2
            id={titleId}
            className="mt-0.5 font-serif text-xl font-bold tracking-tight text-[#1C1B18]"
          >
            Ajukan Layanan LADS
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-transparent p-1.5 text-[#5F5B52] transition-colors hover:border-[#CFC8B8] hover:bg-[#EFECE4] hover:text-[#1C1B18]"
          aria-label="Tutup formulir pengajuan"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#B4692D]/40 bg-[#F7EDE3] px-4 py-3 text-sm text-[#1C1B18]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B4692D]" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sapa-applicant-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#1C1B18]"
              >
                Nama Pemohon <span className="text-[#B4692D]">*</span>
              </label>
              <input
                id="sapa-applicant-name"
                type="text"
                required
                value={applicantName}
                onChange={(event) => setApplicantName(event.target.value)}
                placeholder="Contoh: Dr. Ratna Sari Dewi"
                className="mt-1.5 w-full rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/70 focus:border-[#143A3B] focus:outline-none focus:ring-2 focus:ring-[#143A3B]/15"
              />
            </div>

            <div>
              <label
                htmlFor="sapa-institution"
                className="block text-xs font-semibold uppercase tracking-wider text-[#1C1B18]"
              >
                Instansi / Asal <span className="text-[#B4692D]">*</span>
              </label>
              <input
                id="sapa-institution"
                type="text"
                required
                value={institution}
                onChange={(event) => setInstitution(event.target.value)}
                placeholder="Contoh: Universitas Hasanuddin / Umum"
                className="mt-1.5 w-full rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/70 focus:border-[#143A3B] focus:outline-none focus:ring-2 focus:ring-[#143A3B]/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sapa-service-select"
              className="block text-xs font-semibold uppercase tracking-wider text-[#1C1B18]"
            >
              Jenis Layanan yang Dipilih <span className="text-[#B4692D]">*</span>
            </label>
            <select
              id="sapa-service-select"
              value={serviceId}
              onChange={(event) => setServiceId(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#1C1B18] focus:border-[#143A3B] focus:outline-none focus:ring-2 focus:ring-[#143A3B]/15"
            >
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({service.category} · {service.estimatedTime})
                </option>
              ))}
            </select>

            {selectedService && (
              <div className="mt-3 rounded-lg border border-[#E4DFD3] bg-[#F7F5F0] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DFD3] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#E8F0EF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#143A3B]">
                      {selectedService.code}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#143A3B]">
                      <Clock className="h-3.5 w-3.5" />
                      Estimasi: {selectedService.estimatedTime}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#5F5B52]">
                    {selectedService.fee}
                  </span>
                </div>

                <div className="mt-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5B52]">
                    Syarat Berkas Utama:
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {selectedService.requirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-xs text-[#1C1B18]"
                      >
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4692D]" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="sapa-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#1C1B18]"
            >
              Catatan / Kode Arsip{" "}
              <span className="font-normal normal-case text-[#5F5B52]">
                (Opsional)
              </span>
            </label>
            <textarea
              id="sapa-notes"
              rows={2}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Tuliskan kode katalog arsip, keperluan riset, atau tanggal peminjaman yang diinginkan..."
              className="mt-1.5 w-full resize-none rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/70 focus:border-[#143A3B] focus:outline-none focus:ring-2 focus:ring-[#143A3B]/15"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sapa-file-upload"
                className="block text-xs font-semibold uppercase tracking-wider text-[#1C1B18]"
              >
                Unggah Surat Pengantar (Upload File){" "}
                <span className="text-[#B4692D]">*</span>
              </label>

              {!selectedFile && (
                <button
                  type="button"
                  onClick={handleUseDemoFile}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#B4692D]/35 bg-[#F7EDE3] px-2.5 py-1 text-xs font-semibold text-[#945421] transition-colors hover:bg-[#B4692D] hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Gunakan Berkas Contoh</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="sapa-file-upload"
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.png"
              onChange={(event) => {
                handleAttachFile(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="sr-only"
            />

            {selectedFile ? (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#143A3B]/30 bg-[#E8F0EF]/50 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#143A3B] text-white">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1C1B18]">
                      {selectedFile.name}
                    </p>
                    <p className="font-mono text-xs text-[#5F5B52]">
                      {selectedFile.sizeLabel} · Siap diunggah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#5F5B52] transition-colors hover:border-[#B4692D] hover:text-[#B4692D]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                role="button"
                tabIndex={0}
                className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                  isDragging
                    ? "border-[#143A3B] bg-[#E8F0EF]/70"
                    : "border-[#CFC8B8] bg-[#F7F5F0]/70 hover:border-[#143A3B]/60 hover:bg-[#EFECE4]/60"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E4DFD3] bg-[#FFFFFF] text-[#143A3B]">
                  <Upload className="h-4 w-4" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-[#1C1B18]">
                  Klik untuk memilih berkas atau seret ke area ini
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#5F5B52]">
                  Format diterima: PDF, DOC, DOCX, JPG, PNG (maks. 10 MB)
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E4DFD3] bg-[#F7F5F0] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#EFECE4] disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#143A3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2829] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Permohonan...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Kirim Permohonan</span>
                </>
              )}
            </button>
        </div>
      </form>
    </>
  );
}
