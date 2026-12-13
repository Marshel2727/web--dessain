"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Paperclip,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import type { TrackingRecord, TrackingStage } from "@/types/sapa";

export interface TrackingSectionProps {
  records: Record<string, TrackingRecord>;
  activeReceipt: string;
  onActiveReceiptChange: (receipt: string) => void;
  onNotify: (title: string, description?: string) => void;
}

const DEFAULT_RECEIPTS = new Set([
  "LADS-2026-0891",
  "LADS-2026-0745",
  "LADS-2026-0914",
]);

const STEP_STYLE_MAP: Record<
  1 | 2 | 3 | 4,
  {
    color: string;
    softBg: string;
    borderColor: string;
    badgeText: string;
  }
> = {
  1: {
    color: "#2B5B84",
    softBg: "#EDF3F8",
    borderColor: "#B7CCE0",
    badgeText: "#1F4769",
  },
  2: {
    color: "#B4692D",
    softBg: "#F7EDE3",
    borderColor: "#E3C5AB",
    badgeText: "#8C4E1D",
  },
  3: {
    color: "#143A3B",
    softBg: "#E8F0EF",
    borderColor: "#B3CCC9",
    badgeText: "#0D2829",
  },
  4: {
    color: "#246A47",
    softBg: "#E9F3EE",
    borderColor: "#B4D6C4",
    badgeText: "#1A5236",
  },
};

const STAGE_STATUS_LABEL: Record<TrackingStage["status"], string> = {
  completed: "Selesai",
  current: "Sedang Diproses",
  pending: "Menunggu",
};

function findRecordByReceipt(
  records: Record<string, TrackingRecord>,
  receiptQuery: string
): TrackingRecord | undefined {
  const trimmed = receiptQuery.trim();
  if (!trimmed) return undefined;
  if (records[trimmed]) return records[trimmed];

  const normalized = trimmed.toUpperCase();
  if (records[normalized]) return records[normalized];

  return Object.values(records).find(
    (item) => item.receiptNumber.toUpperCase() === normalized
  );
}

export function TrackingSection({
  records,
  activeReceipt,
  onActiveReceiptChange,
  onNotify,
}: TrackingSectionProps) {
  const [inputValue, setInputValue] = useState<string>(activeReceipt);
  const [prevActiveReceipt, setPrevActiveReceipt] =
    useState<string>(activeReceipt);
  const [copiedReceipt, setCopiedReceipt] = useState<string | null>(null);

  if (activeReceipt !== prevActiveReceipt) {
    setPrevActiveReceipt(activeReceipt);
    setInputValue(activeReceipt);
  }

  const receiptKeys = Object.keys(records);
  const currentRecord = findRecordByReceipt(records, activeReceipt);
  const activeStepMeta = currentRecord
    ? STEP_STYLE_MAP[currentRecord.currentStep]
    : STEP_STYLE_MAP[1];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = inputValue.trim().toUpperCase();
    if (!normalized) {
      onNotify(
        "Nomor Resi Diperlukan",
        "Masukkan nomor resi permohonan, misalnya LADS-2026-0891."
      );
      return;
    }
    setInputValue(normalized);
    onActiveReceiptChange(normalized);
  };

  const handleCopyReceipt = async (receiptNumber: string) => {
    try {
      await navigator.clipboard.writeText(receiptNumber);
      setCopiedReceipt(receiptNumber);
      onNotify(
        "Nomor Resi Disalin",
        `${receiptNumber} berhasil disalin ke papan klip.`
      );
      window.setTimeout(() => {
        setCopiedReceipt((prev) => (prev === receiptNumber ? null : prev));
      }, 2200);
    } catch {
      onNotify(
        "Salin Manual",
        `Silakan salin nomor resi secara manual: ${receiptNumber}`
      );
    }
  };

  const handleDownloadCertificate = (record: TrackingRecord) => {
    const verificationCode =
      record.tteVerificationCode ?? `BSRE-LADS-${record.receiptNumber}`;
    const stageSummary = record.stages
      .map(
        (stage) =>
          `[Tahap ${stage.step}] ${stage.title} (${STAGE_STATUS_LABEL[stage.status]})\n  Keterangan : ${stage.description}\n  Waktu      : ${stage.timestamp ?? "-"}\n  Catatan    : ${stage.officerNote ?? "-"}`
      )
      .join("\n\n");

    const certificateContent = [
      "====================================================================",
      "LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)",
      "PORTAL LAYANAN ADMINISTRASI & KEARSIPAN TERPADU — SAPA DIGITAL",
      "====================================================================",
      "SURAT KETERANGAN PENYELESAIAN LAYANAN & RINGKASAN TTE",
      "",
      `Nomor Resi Permohonan : ${record.receiptNumber}`,
      `Nama Pemohon          : ${record.applicantName}`,
      `Instansi / Asal       : ${record.institution}`,
      `Jenis Layanan         : ${record.serviceName}`,
      `Tanggal Pengajuan     : ${record.submittedAt}`,
      `Tanggal Penyelesaian  : ${record.estimatedCompletion}`,
      `Berkas Pengantar      : ${record.documentFileName ?? "-"}`,
      `Kode Verifikasi TTE   : ${verificationCode}`,
      "",
      "--------------------------------------------------------------------",
      "RIWAYAT PROSES VERIFIKASI & ALIH MEDIA",
      "--------------------------------------------------------------------",
      stageSummary,
      "",
      "--------------------------------------------------------------------",
      "CATATAN KEABSAHAN ELEKTRONIK",
      "Dokumen digital ini telah ditandatangani secara elektronik menggunakan",
      "Tanda Tangan Elektronik (TTE) tersertifikasi BSrE-BSSN sesuai ketentuan",
      "peraturan perundang-undangan kearsipan nasional.",
      "====================================================================",
    ].join("\n");

    const blob = new Blob([certificateContent], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Dokumen-TTE-${record.receiptNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onNotify(
      "Dokumen Digital (TTE) Diunduh",
      `Berkas pengesahan untuk resi ${record.receiptNumber} telah disimpan.`
    );
  };

  return (
    <section
      id="pelacakan"
      className="bg-[#F7F5F0] py-10 min-h-[calc(100vh-116px)]"
    >
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {/* Compact Header */}
        <div className="mb-6">
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-[#1C1B18] tracking-tight">
            Pelacakan Status Dokumen
          </h1>
          <p className="mt-1 text-sm text-[#5F5B52]">
            Masukkan nomor resi permohonan untuk memantau progres 4 tahap layanan LADS.
          </p>
        </div>

        {/* Receipt Search Console */}
        <div className="bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-5 shadow-[0_1px_2px_rgba(28,27,24,0.04)]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col md:flex-row gap-3 items-stretch md:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="receipt-search-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5F5B52] mb-1.5"
              >
                Nomor Resi Permohonan
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5F5B52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="receipt-search-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Contoh: LADS-2026-0891"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#F7F5F0] border border-[#CFC8B8] font-mono text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/70 focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-11 px-6 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Lacak</span>
            </button>
          </form>

          {/* Simulation Quick-Click Receipt Pills */}
          <div className="mt-4 pt-3.5 border-t border-[#E4DFD3] flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5F5B52] mr-1">
              Simulasi Resi:
            </span>
            {receiptKeys.map((receiptKey) => {
              const rec = records[receiptKey];
              const isSelected =
                currentRecord?.receiptNumber.toUpperCase() ===
                receiptKey.toUpperCase();
              const isPrimarySimulation = receiptKey === "LADS-2026-0891";
              const isNew = !DEFAULT_RECEIPTS.has(receiptKey);

              return (
                <button
                  key={receiptKey}
                  type="button"
                  onClick={() => {
                    setInputValue(receiptKey);
                    onActiveReceiptChange(receiptKey);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#143A3B] border-[#143A3B] text-white"
                      : isPrimarySimulation
                        ? "bg-[#E8F0EF] border-[#143A3B]/40 text-[#143A3B] hover:border-[#143A3B]"
                        : "bg-[#EFECE4] border-[#CFC8B8] text-[#1C1B18] hover:bg-[#E4DFD3]/60"
                  }`}
                >
                  <span className="font-mono font-medium">{receiptKey}</span>
                  {isPrimarySimulation && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-[#143A3B] text-white"
                      }`}
                    >
                      Contoh
                    </span>
                  )}
                  {isNew && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                        isSelected
                          ? "bg-[#B4692D] text-white"
                          : "bg-[#F7EDE3] text-[#945421] border border-[#E3C5AB]"
                      }`}
                    >
                      Baru
                    </span>
                  )}
                  <span
                    className={`hidden sm:inline text-[11px] ${
                      isSelected ? "text-white/80" : "text-[#5F5B52]"
                    }`}
                  >
                    · Tahap {rec.currentStep}/4
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tracking Result Card or Not-Found Panel */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            {currentRecord ? (
              <motion.div
                key={currentRecord.receiptNumber}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(28,27,24,0.05)]"
              >
                {/* Result Card Top Ledger Header */}
                <div className="bg-[#EFECE4] border-b border-[#E4DFD3] px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-lg lg:text-xl font-bold text-[#1C1B18] tracking-tight">
                      {currentRecord.receiptNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyReceipt(currentRecord.receiptNumber)
                      }
                      aria-label={`Salin nomor resi ${currentRecord.receiptNumber}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FFFFFF] border border-[#CFC8B8] hover:border-[#143A3B] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer"
                    >
                      {copiedReceipt === currentRecord.receiptNumber ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#246A47]" />
                          <span className="text-[#246A47]">Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#5F5B52]" />
                          <span>Salin Resi</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Active Stage Status Pill + Optional Step 4 Download */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold"
                      style={{
                        backgroundColor: activeStepMeta.softBg,
                        borderColor: activeStepMeta.borderColor,
                        color: activeStepMeta.badgeText,
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: activeStepMeta.color }}
                      />
                      <span>
                        Tahap {currentRecord.currentStep}/4:{" "}
                        {
                          currentRecord.stages.find(
                            (s) => s.step === currentRecord.currentStep
                          )?.title
                        }
                      </span>
                    </div>

                    {currentRecord.currentStep === 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadCertificate(currentRecord)
                        }
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#246A47] hover:bg-[#1B5337] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Dokumen Digital (TTE)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Applicant & Service Metadata Grid */}
                <div className="px-6 py-4 border-b border-[#E4DFD3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 xl:gap-5">
                  <div className="flex items-start gap-2.5">
                    <User className="w-4 h-4 text-[#143A3B] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#5F5B52]">Nama Pemohon</p>
                      <p className="text-sm font-semibold text-[#1C1B18]">
                        {currentRecord.applicantName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Building2 className="w-4 h-4 text-[#143A3B] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#5F5B52]">
                        Instansi / Asal
                      </p>
                      <p className="text-sm font-semibold text-[#1C1B18]">
                        {currentRecord.institution}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-[#143A3B] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#5F5B52]">
                        Jenis Layanan
                      </p>
                      <p className="text-sm font-semibold text-[#1C1B18]">
                        {currentRecord.serviceName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-[#B4692D] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#5F5B52]">
                        Tanggal Pengajuan
                      </p>
                      <p className="text-sm font-medium text-[#1C1B18] tabular-nums">
                        {currentRecord.submittedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#B4692D] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#5F5B52]">
                        Estimasi Selesai
                      </p>
                      <p className="text-sm font-medium text-[#1C1B18] tabular-nums">
                        {currentRecord.estimatedCompletion}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 min-w-0">
                    <Paperclip className="w-4 h-4 text-[#5F5B52] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#5F5B52]">
                        Berkas Pengantar
                      </p>
                      <p className="text-sm font-mono text-[#1C1B18] truncate">
                        {currentRecord.documentFileName ?? "Belum dilampirkan"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4-Stage Desktop Progress Timeline */}
                <div className="px-6 py-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                    <h2 className="font-serif text-base font-bold text-[#1C1B18]">
                      Alur Progres 4 Tahap
                    </h2>
                    {currentRecord.tteVerificationCode && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-[#5F5B52]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#246A47]" />
                        <span>Kode TTE:</span>
                        <span className="font-mono font-semibold text-[#1C1B18]">
                          {currentRecord.tteVerificationCode}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
                    {currentRecord.stages.map((stage) => {
                      const stepStyle = STEP_STYLE_MAP[stage.step];
                      const isCompleted = stage.status === "completed";
                      const isCurrent = stage.status === "current";
                      const isPending = stage.status === "pending";

                      return (
                        <div
                          key={stage.step}
                          className={`rounded-lg p-3.5 flex flex-col justify-between transition-colors ${
                            isCurrent
                              ? "border-2 bg-[#FFFFFF]"
                              : isCompleted
                                ? "border border-[#CFC8B8] bg-[#FFFFFF]"
                                : "border border-dashed border-[#CFC8B8] bg-[#F7F5F0]/80"
                          }`}
                          style={
                            isCurrent
                              ? {
                                  borderColor: stepStyle.color,
                                  backgroundColor: stepStyle.softBg,
                                }
                              : undefined
                          }
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0"
                                  style={
                                    isPending
                                      ? {
                                          backgroundColor: "#EFECE4",
                                          color: "#5F5B52",
                                          border: "1px solid #CFC8B8",
                                        }
                                      : {
                                          backgroundColor: stepStyle.color,
                                          color: "#FFFFFF",
                                        }
                                  }
                                >
                                  {isCompleted ? (
                                    <Check className="w-3 h-3" />
                                  ) : (
                                    stage.step
                                  )}
                                </span>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5B52]">
                                  Tahap {stage.step}
                                </span>
                              </div>

                              <span
                                className="px-2 py-0.5 rounded text-[10px] font-semibold"
                                style={
                                  isPending
                                    ? {
                                        backgroundColor: "#EFECE4",
                                        color: "#5F5B52",
                                      }
                                    : {
                                        backgroundColor: isCurrent
                                          ? "#FFFFFF"
                                          : stepStyle.softBg,
                                        color: stepStyle.badgeText,
                                        border: `1px solid ${stepStyle.borderColor}`,
                                      }
                                }
                              >
                                {STAGE_STATUS_LABEL[stage.status]}
                              </span>
                            </div>

                            <h3
                              className={`text-sm font-bold leading-snug ${
                                isPending ? "text-[#5F5B52]" : "text-[#1C1B18]"
                              }`}
                            >
                              {stage.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#5F5B52]">
                              {stage.description}
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#E4DFD3] space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#5F5B52]">
                              {isCompleted ? (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: stepStyle.color }}
                                />
                              ) : (
                                <Clock className="w-3.5 h-3.5 shrink-0 text-[#5F5B52]" />
                              )}
                              <span>
                                {stage.timestamp ?? "Menunggu antrean"}
                              </span>
                            </div>
                            {stage.officerNote && (
                              <p className="text-[11px] text-[#1C1B18]/85 leading-snug">
                                {stage.officerNote}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Completed Banner CTA */}
                  {currentRecord.currentStep === 4 && (
                    <div className="mt-4 p-3.5 rounded-lg bg-[#E9F3EE] border border-[#B4D6C4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#246A47] shrink-0" />
                        <p className="text-xs font-medium text-[#1A5236]">
                          Dokumen digital telah disahkan dengan TTE BSrE dan siap diunduh.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadCertificate(currentRecord)
                        }
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#246A47] hover:bg-[#1B5337] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Dokumen Digital (TTE)</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="not-found"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-8 text-center"
              >
                <div className="w-11 h-11 rounded-full bg-[#F7EDE3] border border-[#E3C5AB] flex items-center justify-center mx-auto mb-3">
                  <AlertCircle className="w-5 h-5 text-[#B4692D]" />
                </div>
                <h2 className="font-serif text-xl font-bold text-[#1C1B18]">
                  Nomor Resi Tidak Ditemukan
                </h2>
                <p className="mt-1.5 text-sm text-[#5F5B52] max-w-md mx-auto">
                  Nomor resi{" "}
                  <span className="font-mono font-semibold text-[#1C1B18]">
                    {activeReceipt || "-"}
                  </span>{" "}
                  belum terdaftar pada sistem LADS. Periksa kode atau muat
                  contoh simulasi resmi.
                </p>
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setInputValue("LADS-2026-0891");
                      onActiveReceiptChange("LADS-2026-0891");
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Muat Contoh: LADS-2026-0891</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
