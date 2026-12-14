"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Paperclip,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { INITIAL_TRACKING_RECORDS } from "@/data/tracking";
import type { TrackingRecord } from "@/types/sapa";

export type AdminStageFilter =
  | "all"
  | 1
  | 2
  | 3
  | 4
  | "processing"
  | "rejected";

export interface AdminRequestsPanelProps {
  records: Record<string, TrackingRecord>;
  selectedReceipt: string;
  onSelectReceipt: (receiptNumber: string) => void;
  onAdvanceStage: (receiptNumber: string, officerNote?: string) => void;
  onRejectRequest: (receiptNumber: string, reason?: string) => void;
  stageFilter?: AdminStageFilter;
  onStageFilterChange?: (stage: AdminStageFilter) => void;
}

const ARCHIVAL_EASE = [0.22, 1, 0.36, 1] as const;

const DEFAULT_RECEIPTS = new Set(Object.keys(INITIAL_TRACKING_RECORDS));

const STAGE_FILTERS: Array<{ label: string; value: AdminStageFilter }> = [
  { label: "Semua", value: "all" },
  { label: "Tahap 1", value: 1 },
  { label: "Tahap 2", value: 2 },
  { label: "Tahap 3", value: 3 },
  { label: "Tahap 4", value: 4 },
  { label: "Ditolak", value: "rejected" },
];

const STAGE_BADGE_MAP: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-[#EFE6D3] text-[#2C4C45] border-[#D3C6AE]",
  2: "bg-[#F3EBD9] text-[#7A5E33] border-[#D9BF8E]",
  3: "bg-[#E6EFEA] text-[#1F3A34] border-[#B6C9C2]",
  4: "bg-[#E6F0E8] text-[#285A3D] border-[#B6D4BE]",
};

const STEP_SHORT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: "Diajukan",
  2: "Diverifikasi",
  3: "Alih Media",
  4: "Selesai",
};

function dataUrlToBlob(dataUrl: string, fallbackMime?: string): Blob | null {
  const commaIdx = dataUrl.indexOf(",");
  if (!dataUrl.startsWith("data:") || commaIdx === -1) return null;
  const meta = dataUrl.slice(5, commaIdx);
  const payload = dataUrl.slice(commaIdx + 1);
  const isBase64 = meta.includes(";base64");
  const mime =
    meta.split(";")[0]?.trim() || fallbackMime || "application/octet-stream";

  try {
    if (isBase64) {
      const binary = window.atob(payload);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    }
    const decoded = decodeURIComponent(payload);
    return new Blob([decoded], { type: mime });
  } catch {
    return null;
  }
}

export function AdminRequestsPanel({
  records,
  selectedReceipt,
  onSelectReceipt,
  onAdvanceStage,
  onRejectRequest,
  stageFilter: controlledStageFilter,
  onStageFilterChange,
}: AdminRequestsPanelProps) {
  const [internalStageFilter, setInternalStageFilter] =
    useState<AdminStageFilter>("all");
  const [sortMode, setSortMode] = useState<"priority" | "latest">("priority");
  const [query, setQuery] = useState("");
  const [officerNote, setOfficerNote] = useState("");
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [blobState, setBlobState] = useState<{
    source: string;
    url: string;
  } | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState<string | null>(null);

  const queueTopRef = useRef<HTMLDivElement | null>(null);
  const actionPanelRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const stageFilter = controlledStageFilter ?? internalStageFilter;
  const handleStageFilterChange = (nextStage: AdminStageFilter) => {
    if (onStageFilterChange) {
      onStageFilterChange(nextStage);
    }
    if (controlledStageFilter === undefined) {
      setInternalStageFilter(nextStage);
    }
  };

  const recordList = useMemo(() => Object.values(records), [records]);

  const stageCounts = useMemo(() => {
    const counts: Record<AdminStageFilter, number> = {
      all: recordList.length,
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      processing: 0,
      rejected: 0,
    };
    for (const rec of recordList) {
      if (rec.status === "rejected") {
        counts.rejected += 1;
        continue;
      }
      counts[rec.currentStep] += 1;
      if (rec.currentStep === 2 || rec.currentStep === 3) {
        counts.processing += 1;
      }
    }
    return counts;
  }, [recordList]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = recordList.filter((rec) => {
      if (stageFilter === "rejected") {
        if (rec.status !== "rejected") {
          return false;
        }
      } else if (stageFilter === "processing") {
        if (
          rec.status === "rejected" ||
          (rec.currentStep !== 2 && rec.currentStep !== 3)
        ) {
          return false;
        }
      } else if (stageFilter !== "all") {
        if (rec.status === "rejected" || rec.currentStep !== stageFilter) {
          return false;
        }
      }
      if (!q) return true;
      return (
        rec.receiptNumber.toLowerCase().includes(q) ||
        rec.applicantName.toLowerCase().includes(q) ||
        (rec.applicantEmail ?? "").toLowerCase().includes(q) ||
        rec.institution.toLowerCase().includes(q) ||
        rec.serviceName.toLowerCase().includes(q) ||
        (rec.documentFileName ?? "").toLowerCase().includes(q) ||
        (rec.rejectionReason ?? "").toLowerCase().includes(q) ||
        rec.stages.some((stage) =>
          (stage.officerNote ?? "").toLowerCase().includes(q)
        )
      );
    });

    const latestFirst = [...filtered].reverse();
    if (sortMode === "latest") return latestFirst;

    return latestFirst.sort((a, b) => {
      const aDone = a.currentStep === 4 || a.status === "rejected" ? 1 : 0;
      const bDone = b.currentStep === 4 || b.status === "rejected" ? 1 : 0;
      return aDone - bDone;
    });
  }, [recordList, stageFilter, query, sortMode]);

  const activeRecord =
    filteredRecords.find((r) => r.receiptNumber === selectedReceipt) ??
    filteredRecords[0];

  const activeIndex = activeRecord
    ? filteredRecords.findIndex(
        (r) => r.receiptNumber === activeRecord.receiptNumber
      )
    : -1;
  const prevRecord = activeIndex > 0 ? filteredRecords[activeIndex - 1] : undefined;
  const nextRecord =
    activeIndex >= 0 && activeIndex < filteredRecords.length - 1
      ? filteredRecords[activeIndex + 1]
      : undefined;

  const nextPendingRecord = useMemo(() => {
    return [...recordList]
      .reverse()
      .find(
        (r) =>
          r.currentStep < 4 &&
          r.status !== "rejected" &&
          r.receiptNumber !== activeRecord?.receiptNumber
      );
  }, [recordList, activeRecord?.receiptNumber]);

  const activeReceiptNumber = activeRecord?.receiptNumber;
  const activeCurrentStep = activeRecord?.currentStep ?? 1;
  const isActiveRejected = activeRecord?.status === "rejected";
  const [inspectedStep, setInspectedStep] = useState<1 | 2 | 3 | 4>(
    activeCurrentStep
  );
  const [prevReceiptNumber, setPrevReceiptNumber] =
    useState(activeReceiptNumber);
  const [prevCurrentStep, setPrevCurrentStep] = useState(activeCurrentStep);
  if (
    activeReceiptNumber !== prevReceiptNumber ||
    activeCurrentStep !== prevCurrentStep
  ) {
    if (activeReceiptNumber !== prevReceiptNumber) {
      setPrevReceiptNumber(activeReceiptNumber);
      setOfficerNote("");
      setIsRejectModalOpen(false);
      setRejectReason("");
      setPreviewOpen(false);
    }
    if (activeCurrentStep !== prevCurrentStep) {
      setPrevCurrentStep(activeCurrentStep);
    }
    setInspectedStep(activeCurrentStep);
  }

  const inspectedStage =
    activeRecord?.stages.find((s) => s.step === inspectedStep) ??
    activeRecord?.stages[0];

  const stepperProgress = activeRecord
    ? Math.max(
        0,
        Math.min(
          1,
          (activeRecord.currentStep - 1) /
            Math.max(activeRecord.stages.length - 1, 1)
        )
      )
    : 0;

  const selectRecord = (receiptNumber: string, scrollMobile = false) => {
    if (receiptNumber !== activeRecord?.receiptNumber) {
      setOfficerNote("");
      setIsRejectModalOpen(false);
      setRejectReason("");
      setPreviewOpen(false);
    }
    onSelectReceipt(receiptNumber);
    if (
      scrollMobile &&
      typeof window !== "undefined" &&
      window.innerWidth < 1024
    ) {
      window.requestAnimationFrame(() => {
        actionPanelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const handleCopyReceipt = async (receiptNumber: string) => {
    try {
      await navigator.clipboard.writeText(receiptNumber);
    } catch {
      // Fallback ignored on restricted contexts
    }
    setCopiedReceipt(receiptNumber);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedReceipt(null);
    }, 1800);
  };

  const handleResetFilters = () => {
    handleStageFilterChange("all");
    setQuery("");
  };

  const handleAdvance = () => {
    if (
      !activeRecord ||
      activeRecord.status === "rejected" ||
      activeRecord.currentStep >= 4
    ) {
      return;
    }
    onAdvanceStage(activeRecord.receiptNumber, officerNote);
    setOfficerNote("");
  };

  const handleOpenRejectModal = () => {
    if (
      !activeRecord ||
      activeRecord.status === "rejected" ||
      activeRecord.currentStep >= 4
    ) {
      return;
    }
    setRejectReason(officerNote);
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (
      !activeRecord ||
      activeRecord.status === "rejected" ||
      activeRecord.currentStep >= 4
    ) {
      setIsRejectModalOpen(false);
      return;
    }
    onRejectRequest(activeRecord.receiptNumber, rejectReason);
    setOfficerNote("");
    setRejectReason("");
    setIsRejectModalOpen(false);
  };

  const handleJumpToNextPending = () => {
    if (!nextPendingRecord) return;
    const matchesCurrent =
      stageFilter === "all" ||
      (stageFilter === "processing"
        ? nextPendingRecord.currentStep === 2 ||
          nextPendingRecord.currentStep === 3
        : nextPendingRecord.currentStep === stageFilter);
    if (!matchesCurrent) {
      handleStageFilterChange("all");
    }
    selectRecord(nextPendingRecord.receiptNumber);
  };

  const activeDocumentDataUrl = activeRecord?.documentDataUrl;
  const activeDocumentMimeType = activeRecord?.documentMimeType;

  useEffect(() => {
    if (!previewOpen || !activeDocumentDataUrl) {
      return;
    }

    const blob = dataUrlToBlob(activeDocumentDataUrl, activeDocumentMimeType);
    if (!blob) {
      return;
    }

    const nextUrl = URL.createObjectURL(blob);
    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (!cancelled) {
        setBlobState({ source: activeDocumentDataUrl, url: nextUrl });
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      URL.revokeObjectURL(nextUrl);
    };
  }, [previewOpen, activeDocumentDataUrl, activeDocumentMimeType]);

  const blobUrl =
    previewOpen &&
    activeDocumentDataUrl &&
    blobState?.source === activeDocumentDataUrl
      ? blobState.url
      : null;

  const previewFileName =
    activeRecord?.documentFileName ?? "Surat_Pengantar.pdf";
  const lowerPreviewName = previewFileName.toLowerCase();
  const lowerPreviewMime = (activeRecord?.documentMimeType ?? "").toLowerCase();
  const hasUploadedData = Boolean(activeRecord?.documentDataUrl);
  const isImageFile =
    hasUploadedData &&
    (lowerPreviewMime.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif)$/i.test(lowerPreviewName));
  const isPdfFile =
    hasUploadedData &&
    !isImageFile &&
    (lowerPreviewMime === "application/pdf" ||
      lowerPreviewName.endsWith(".pdf"));
  const isPreviewableInTab = Boolean(blobUrl && (isImageFile || isPdfFile));

  const triggerBlobDownload = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadAttachment = async () => {
    if (!activeRecord) return;
    const fileName = activeRecord.documentFileName ?? "Surat_Pengantar.pdf";

    if (activeRecord.documentDataUrl) {
      const blob = dataUrlToBlob(
        activeRecord.documentDataUrl,
        activeRecord.documentMimeType
      );
      if (blob) {
        triggerBlobDownload(blob, fileName);
        return;
      }
      const link = document.createElement("a");
      link.href = activeRecord.documentDataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const { buildValidDocxBlob, buildValidPdfBlob } = await import(
      "@/lib/documentGenerator"
    );
    const stage1Note =
      activeRecord.stages[0]?.officerNote ??
      activeRecord.stages[0]?.description ??
      "-";
    const title = `Surat Pengantar Permohonan - ${activeRecord.receiptNumber}`;
    const content = [
      `Nomor Resi: ${activeRecord.receiptNumber}`,
      `Tanggal Masuk: ${activeRecord.submittedAt}`,
      `Pemohon: ${activeRecord.applicantName}`,
      `Instansi: ${activeRecord.institution}`,
      `Layanan: ${activeRecord.serviceName}`,
      `Nama Berkas: ${fileName}`,
      "",
      "Catatan Awal / Uraian:",
      stage1Note,
      "",
      "Dokumen simulasi arsip SAPA Digital (LADS).",
    ].join("\n");

    const isDocx = fileName.toLowerCase().endsWith(".docx");
    const blob = isDocx
      ? buildValidDocxBlob(title, content)
      : buildValidPdfBlob(title, content);
    triggerBlobDownload(blob, fileName);
  };

  return (
    <div className="flex flex-col gap-3 xl:h-full xl:min-h-0">
      {/* Filter & Search Bar */}
      <div className="shrink-0 bg-[#FFFDF8] border border-[#E3DACA] rounded-xl px-3.5 py-2.5 space-y-2">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter tahap permohonan"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F6F1E7] border border-[#E3DACA]"
          >
            {STAGE_FILTERS.map((item) => {
              const active = stageFilter === item.value;
              const count = stageCounts[item.value];
              return (
                <button
                  key={item.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleStageFilterChange(item.value)}
                  className={`relative px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "text-[#6B675E] hover:text-[#2A2A28]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-requests-stage-filter"
                      transition={{ duration: 0.2, ease: ARCHIVAL_EASE }}
                      className="absolute inset-0 rounded-md bg-[#1F3A34] shadow-[0_1px_2px_rgba(31,58,52,0.2)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <span>{item.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? "text-[#DCE5DF]" : "text-[#6B675E]"
                      }`}
                    >
                      ({count})
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full xl:w-72">
            <Search className="w-4 h-4 text-[#6B675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari resi, pemohon, berkas, catatan..."
              aria-label="Cari permohonan"
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F6F1E7] border border-[#D3C6AE] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#6B675E] hover:text-[#2A2A28] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {stageFilter === "processing" && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F3EBD9]/75 border border-[#D9BF8E] text-xs text-[#7A5E33]">
            <span>
              Filter aktif: <strong>Alih Media &amp; TTE (Tahap 2 &amp; 3)</strong>{" "}
              <span className="font-mono">({stageCounts.processing} permohonan)</span>
            </span>
            <button
              type="button"
              onClick={() => handleStageFilterChange("all")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#D9BF8E] bg-[#FFFDF8] text-[11px] font-semibold text-[#1F3A34] hover:bg-[#F6F1E7] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      {/* Desktop Split-View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:flex-1 xl:min-h-0 items-stretch">
        {/* Left Cols: Queue List */}
        <div
          ref={queueTopRef}
          className="lg:col-span-6 xl:col-span-7 bg-[#FFFDF8] border border-[#E3DACA] rounded-xl overflow-hidden flex flex-col xl:h-full xl:min-h-0 scroll-mt-24"
        >
          <div className="shrink-0 px-4 py-2.5 bg-[#EFE6D3]/70 border-b border-[#E3DACA] flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1F3A34]">
              Antrean Permohonan ({filteredRecords.length})
            </span>

            <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-[#FFFDF8] border border-[#D3C6AE]">
              {(
                [
                  { id: "priority", label: "Prioritas" },
                  { id: "latest", label: "Terbaru" },
                ] as const
              ).map((option) => {
                const active = sortMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSortMode(option.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1F3A34] text-white"
                        : "text-[#6B675E] hover:text-[#1F3A34]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 xl:overflow-y-auto overscroll-contain relative">
            {filteredRecords.length === 0 ? (
              <motion.div
                key="queue-empty"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
                className="p-8 text-center space-y-3"
              >
                <p className="text-sm text-[#6B675E]">
                  Tidak ada permohonan pada filter ini.
                </p>
                {(stageFilter !== "all" || query.trim() !== "") && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] hover:bg-[#EFE6D3] text-xs font-semibold text-[#1F3A34] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filter &amp; Pencarian</span>
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="relative p-2 space-y-1.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredRecords.map((rec) => {
                    const isSelected =
                      activeRecord?.receiptNumber === rec.receiptNumber;
                    const isNew = !DEFAULT_RECEIPTS.has(rec.receiptNumber);
                    const isRecRejected = rec.status === "rejected";
                    const stageTitle =
                      rec.stages.find((s) => s.step === rec.currentStep)?.title ??
                      "";

                    return (
                      <motion.button
                        key={rec.receiptNumber}
                        layout="position"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectRecord(rec.receiptNumber, true)}
                        className={`relative w-full text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57] ${
                          isSelected
                            ? "border-[#D3C6AE]"
                            : "border-transparent hover:bg-[#F6F1E7]/80 hover:border-[#E3DACA]"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="admin-request-active"
                            transition={{ duration: 0.22, ease: ARCHIVAL_EASE }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-lg bg-[#F6F1E7] shadow-xs overflow-hidden"
                          >
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#B08D57]" />
                          </motion.span>
                        )}
                        <div className="relative z-10 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#2A2A28]">
                              {rec.receiptNumber}
                            </span>
                            {isNew && (
                              <span className="px-1.5 py-0.5 rounded bg-[#F3EBD9] text-[#7A5E33] border border-[#D9BF8E] text-[10px] font-semibold uppercase">
                                Baru
                              </span>
                            )}
                            <span className="text-[11px] text-[#6B675E]">
                              {rec.submittedAt}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#2A2A28] mt-1 truncate">
                            {rec.applicantName}
                          </p>
                          <p className="text-xs text-[#6B675E] truncate">
                            {rec.serviceName} · {rec.institution}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2.5">
                            <div
                              aria-hidden="true"
                              className="grid grid-cols-4 gap-1 w-24 h-1.5"
                            >
                              {[1, 2, 3, 4].map((stepNum) => {
                                const done =
                                  !isRecRejected && rec.currentStep === 4
                                    ? true
                                    : stepNum < rec.currentStep;
                                const rejectedAtStep =
                                  isRecRejected && stepNum === rec.currentStep;
                                const curr =
                                  !isRecRejected &&
                                  rec.currentStep < 4 &&
                                  stepNum === rec.currentStep;
                                return (
                                  <span
                                    key={stepNum}
                                    className={`rounded-full ${
                                      done
                                        ? "bg-[#3F7D58]"
                                        : rejectedAtStep
                                          ? "bg-[#B3402E]"
                                          : curr
                                            ? "bg-[#1F3A34]"
                                            : "bg-[#E3DACA]"
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <span className="text-[11px] text-[#6B675E]">
                              SLA: {rec.estimatedCompletion}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`relative z-10 shrink-0 max-w-[165px] sm:max-w-none truncate px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                            isRecRejected
                              ? "bg-[#F8E7E3] text-[#B3402E] border-[#E5B4AC]"
                              : STAGE_BADGE_MAP[rec.currentStep]
                          }`}
                        >
                          {isRecRejected
                            ? `Ditolak · Tahap ${rec.currentStep}`
                            : `Tahap ${rec.currentStep} · ${stageTitle}`}
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right Cols: Archivist Action Panel (3-Zone Fixed Header + Scrollable Body + Sticky Action Dock) */}
        <aside
          id="archivist-action-panel"
          ref={actionPanelRef}
          className="lg:col-span-6 xl:col-span-5 bg-[#FFFDF8] border border-[#D3C6AE] rounded-xl overflow-hidden flex flex-col xl:h-full xl:min-h-0 scroll-mt-24"
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeRecord ? (
              <motion.div
                key={activeRecord.receiptNumber}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
                className="flex flex-col flex-1 min-h-0"
              >
                {/* Zone 1: Fixed Compact Header */}
                <div className="shrink-0 px-4 py-3 border-b border-[#E3DACA] bg-[#FFFDF8]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#6B675E] truncate">
                        Panel Aksi Arsiparis
                      </p>
                      <span className="font-mono text-[11px] text-[#7A5E33] bg-[#F3EBD9] border border-[#D9BF8E] px-1.5 py-0.5 rounded">
                        {activeIndex + 1} / {filteredRecords.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                          isActiveRejected
                            ? "bg-[#F8E7E3] text-[#B3402E] border-[#E5B4AC]"
                            : STAGE_BADGE_MAP[activeRecord.currentStep]
                        }`}
                      >
                        {isActiveRejected
                          ? `Ditolak · Tahap ${activeRecord.currentStep}/4`
                          : `Tahap ${activeRecord.currentStep}/4`}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!prevRecord}
                          onClick={() =>
                            prevRecord && selectRecord(prevRecord.receiptNumber)
                          }
                          aria-label="Permohonan sebelumnya"
                          className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 sm:p-1 inline-flex items-center justify-center rounded border border-[#D3C6AE] bg-[#FFFDF8] text-[#1F3A34] hover:bg-[#F6F1E7] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={!nextRecord}
                          onClick={() =>
                            nextRecord && selectRecord(nextRecord.receiptNumber)
                          }
                          aria-label="Permohonan berikutnya"
                          className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 sm:p-1 inline-flex items-center justify-center rounded border border-[#D3C6AE] bg-[#FFFDF8] text-[#1F3A34] hover:bg-[#F6F1E7] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <h3 className="font-mono text-base sm:text-lg font-bold text-[#1F3A34] leading-tight">
                      {activeRecord.receiptNumber}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyReceipt(activeRecord.receiptNumber)
                      }
                      aria-label={`Salin nomor resi ${activeRecord.receiptNumber}`}
                      className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2 py-0.5 rounded border border-[#D3C6AE] bg-[#F6F1E7] hover:bg-[#EFE6D3] text-[11px] font-medium text-[#1F3A34] transition-colors cursor-pointer"
                    >
                      {copiedReceipt === activeRecord.receiptNumber ? (
                        <>
                          <Check className="w-3 h-3 text-[#3F7D58]" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Zone 2: Scrollable Info & Compact Horizontal Stepper */}
                <div className="flex-1 xl:overflow-y-auto overscroll-contain px-4 py-3 space-y-3 min-h-0">
                  {/* Compact Info Berkas Card */}
                  <div className="bg-[#F6F1E7] border border-[#E3DACA] rounded-lg p-2.5 space-y-2 text-xs">
                    <p className="font-semibold text-[13px] text-[#1F3A34] leading-snug">
                      {activeRecord.serviceName}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6B675E]">
                          Pemohon &amp; Instansi
                        </p>
                        <p className="font-semibold text-[#2A2A28] truncate">
                          {activeRecord.applicantName}
                        </p>
                        <p className="text-[11px] text-[#6B675E] truncate">
                          {activeRecord.institution}
                        </p>
                        {activeRecord.applicantEmail && (
                          <p className="text-[11px] font-mono text-[#1F3A34] truncate mt-0.5">
                            {activeRecord.applicantEmail}
                          </p>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6B675E]">
                          Masuk &amp; Target SLA
                        </p>
                        <p className="font-medium text-[#2A2A28]">
                          {activeRecord.submittedAt}
                        </p>
                        <p className="text-[11px] text-[#7A5E33] font-medium">
                          {activeRecord.estimatedCompletion}
                        </p>
                      </div>
                    </div>
                    <div className="pt-1.5 border-t border-[#E3DACA] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#1F3A34] bg-[#FFFDF8] hover:bg-[#EFE6D3] border border-[#D3C6AE] px-2 py-0.5 rounded max-w-full truncate transition-colors cursor-pointer"
                      >
                        <Paperclip className="w-3 h-3 shrink-0" />
                        <span className="truncate">{previewFileName}</span>
                        {activeRecord.documentFileSize && (
                          <span className="text-[10px] text-[#6B675E] shrink-0">
                            ({activeRecord.documentFileSize})
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded text-[11px] font-semibold bg-[#E6EFEA] border border-[#1F3A34]/25 text-[#1F3A34] hover:bg-[#1F3A34] hover:text-white transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Lihat Berkas</span>
                      </button>
                    </div>
                  </div>

                  {/* Pattern A: Compact Horizontal 4-Stage Stepper + Single Log Box */}
                  <div className="space-y-2.5">
                    <div className="relative pt-0.5">
                      <div
                        aria-hidden="true"
                        className="absolute left-[12.5%] right-[12.5%] top-[14px] h-[2px] -translate-y-1/2 rounded-full bg-[#E3DACA] overflow-hidden"
                      >
                        <motion.div
                          className="h-full w-full bg-[#1F3A34] origin-left"
                          initial={false}
                          animate={{ scaleX: stepperProgress }}
                          transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
                        />
                      </div>

                      <div className="relative z-10 grid grid-cols-4 gap-1">
                        {activeRecord.stages.map((stage) => {
                          const isRejectedStage = stage.status === "rejected";
                          const isDone =
                            !isRejectedStage &&
                            (stage.status === "completed" ||
                              (!isActiveRejected &&
                                activeRecord.currentStep === 4 &&
                                stage.step === 4));
                          const isCurrent =
                            !isDone &&
                            !isRejectedStage &&
                            stage.status === "current";
                          const isInspected = inspectedStep === stage.step;

                          return (
                            <button
                              key={stage.step}
                              type="button"
                              aria-pressed={isInspected}
                              onClick={() => setInspectedStep(stage.step)}
                              className="group flex flex-col items-center gap-1 text-center cursor-pointer focus:outline-none py-1.5 sm:py-0"
                            >
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-all ring-2 ring-[#FFFDF8] ${
                                  isDone
                                    ? "bg-[#3F7D58] text-white"
                                    : isRejectedStage
                                      ? "bg-[#B3402E] text-white"
                                      : isCurrent
                                        ? "bg-[#1F3A34] text-white"
                                        : "bg-[#EFE6D3] text-[#6B675E] group-hover:bg-[#E3DACA]"
                                } ${
                                  isInspected
                                    ? "outline-2 outline-offset-2 outline-[#B08D57]"
                                    : ""
                                }`}
                              >
                                {isDone ? (
                                  <Check className="w-3 h-3" />
                                ) : isRejectedStage ? (
                                  <X className="w-3 h-3" />
                                ) : (
                                  stage.step
                                )}
                              </span>
                              <span
                                className={`text-[10px] leading-tight transition-colors ${
                                  isRejectedStage
                                    ? "font-semibold text-[#B3402E]"
                                    : isInspected || isCurrent
                                      ? "font-semibold text-[#1F3A34]"
                                      : isDone
                                        ? "font-medium text-[#2A2A28]"
                                        : "text-[#6B675E]"
                                }`}
                              >
                                {STEP_SHORT_LABELS[stage.step]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inspected / Active Stage Compact Log Card */}
                    {inspectedStage && (
                      <div
                        className={`p-2.5 rounded-lg border text-xs transition-colors ${
                          inspectedStage.status === "rejected"
                            ? "bg-[#F8E7E3]/70 border-[#E5B4AC]"
                            : inspectedStage.status === "current"
                              ? "bg-[#E6EFEA]/60 border-[#1F3A34]/35"
                              : inspectedStage.status === "completed" ||
                                  (!isActiveRejected &&
                                    activeRecord.currentStep === 4 &&
                                    inspectedStage.step === 4)
                                ? "bg-[#F6F1E7] border-[#E3DACA]"
                                : "bg-[#FFFDF8] border-dashed border-[#D3C6AE]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FFFDF8] border ${
                                inspectedStage.status === "rejected"
                                  ? "border-[#E5B4AC] text-[#B3402E]"
                                  : "border-[#D3C6AE] text-[#1F3A34]"
                              }`}
                            >
                              Tahap {inspectedStage.step}
                            </span>
                            <span className="font-semibold text-[#2A2A28] truncate">
                              {inspectedStage.title}
                            </span>
                          </div>
                          {inspectedStage.timestamp && (
                            <span className="font-mono text-[10px] text-[#6B675E]">
                              {inspectedStage.timestamp}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6B675E] mt-1 leading-snug">
                          {inspectedStage.officerNote ??
                            (inspectedStage.status === "pending"
                              ? "Menunggu proses tahap sebelumnya selesai."
                              : inspectedStage.description)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Zone 3: Sticky Action Dock */}
                <div className="shrink-0 px-4 py-3 border-t border-[#E3DACA] bg-[#FAF8F4] space-y-2.5">
                  {isActiveRejected ? (
                    <div className="space-y-2">
                      <motion.div
                        key={`rejected-${activeRecord.receiptNumber}`}
                        initial={{ opacity: 0, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
                        className="p-2.5 rounded-lg bg-[#F8E7E3] border border-[#E5B4AC] flex items-start gap-2.5 text-xs text-[#B3402E]"
                      >
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="font-semibold">
                              Permohonan Ditolak pada Tahap{" "}
                              {activeRecord.currentStep}
                            </p>
                            {activeRecord.rejectedAt && (
                              <span className="font-mono text-[10px] text-[#993424]">
                                {activeRecord.rejectedAt}
                              </span>
                            )}
                          </div>
                          {activeRecord.rejectionReason && (
                            <p className="text-[11px] text-[#7D2B1F] leading-snug">
                              {activeRecord.rejectionReason}
                            </p>
                          )}
                        </div>
                      </motion.div>

                      {nextPendingRecord && (
                        <button
                          type="button"
                          onClick={handleJumpToNextPending}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer"
                        >
                          <span className="truncate">
                            Proses Antrean Aktif Berikutnya (
                            {nextPendingRecord.receiptNumber})
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      )}
                    </div>
                  ) : activeRecord.currentStep < 4 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="officer-note-input"
                          className="text-xs font-semibold text-[#2A2A28]"
                        >
                          Catatan Arsiparis (Opsional)
                        </label>
                        <span className="text-[11px] text-[#6B675E]">
                          <span className="font-mono">Ctrl + Enter</span> proses
                        </span>
                      </div>
                      <textarea
                        id="officer-note-input"
                        rows={2}
                        value={officerNote}
                        onChange={(e) => setOfficerNote(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                            e.preventDefault();
                            handleAdvance();
                          }
                        }}
                        placeholder="Catatan arsiparis atau alasan penolakan..."
                        className="w-full resize-none rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] px-3 py-1.5 text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] transition-colors"
                      />

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleOpenRejectModal}
                          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5B4AC] bg-[#F8E7E3] hover:bg-[#B3402E] hover:border-[#B3402E] hover:text-white active:scale-[0.98] text-[#B3402E] text-xs font-semibold transition-all cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Tolak</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleAdvance}
                          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#1F3A34] hover:bg-[#132622] active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer"
                        >
                          {activeRecord.currentStep === 1 ? (
                            <>
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">
                                Verifikasi (Tahap 2)
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </>
                          ) : activeRecord.currentStep === 2 ? (
                            <>
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">
                                Alih Media (Tahap 3)
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">
                                Sahkan TTE &amp; Selesai
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <motion.div
                        key={`tte-seal-${activeRecord.receiptNumber}`}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
                        className="p-2.5 rounded-lg bg-[#E6F0E8] border border-[#B6D4BE] flex items-center gap-2.5 text-xs text-[#285A3D]"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold">
                            Permohonan Selesai &amp; Tervalidasi TTE
                          </p>
                          <p className="font-mono text-[11px] truncate">
                            {activeRecord.tteVerificationCode ??
                              `BSRE-LADS-${activeRecord.receiptNumber}`}
                          </p>
                        </div>
                      </motion.div>

                      {nextPendingRecord && (
                        <button
                          type="button"
                          onClick={handleJumpToNextPending}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer"
                        >
                          <span className="truncate">
                            Proses Antrean Aktif Berikutnya (
                            {nextPendingRecord.receiptNumber})
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      queueTopRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="lg:hidden w-full inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-[#6B675E] hover:text-[#1F3A34] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Kembali ke daftar antrean</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="panel-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: ARCHIVAL_EASE }}
                className="flex-1 flex items-center justify-center p-6"
              >
                <p className="text-sm text-[#6B675E] text-center">
                  Pilih nomor resi di daftar sebelah kiri.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      <AdminModal
        isOpen={isRejectModalOpen && Boolean(activeRecord)}
        onClose={() => setIsRejectModalOpen(false)}
        title="Konfirmasi Penolakan Permohonan"
        subtitle={
          activeRecord
            ? `${activeRecord.receiptNumber} · ${activeRecord.applicantName}`
            : undefined
        }
        icon={<XCircle className="w-4 h-4 text-[#B3402E]" />}
        maxWidthClassName="max-w-md"
      >
        {activeRecord && (
          <div className="p-6 space-y-4">
            <div className="rounded-lg bg-[#F8E7E3]/70 border border-[#E5B4AC] p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#B3402E]">
                  {activeRecord.receiptNumber}
                </span>
                <span className="font-semibold text-[#B3402E]">
                  Tahap {activeRecord.currentStep}/4
                </span>
              </div>
              <p className="font-semibold text-[#2A2A28]">
                {activeRecord.applicantName}
              </p>
              <p className="text-[11px] text-[#6B675E]">
                {activeRecord.serviceName} · {activeRecord.institution}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reject-reason-input"
                className="block text-xs font-semibold text-[#2A2A28]"
              >
                Alasan Penolakan
              </label>
              <textarea
                id="reject-reason-input"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Tuliskan alasan penolakan atau kekurangan berkas untuk pemohon..."
                className="w-full resize-none rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] px-3 py-2 text-xs text-[#2A2A28] focus:outline-none focus:border-[#B3402E] transition-colors"
              />
              <p className="text-[11px] text-[#6B675E]">
                Alasan ini akan tampil pada pelacakan resi publik. Jika
                dikosongkan, sistem menggunakan pesan standar penolakan berkas.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E3DACA]">
              <button
                type="button"
                onClick={() => setIsRejectModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] text-xs font-semibold text-[#2A2A28] transition-all cursor-pointer active:scale-[0.98]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B3402E] hover:bg-[#993424] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Tolak Permohonan</span>
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      <AdminModal
        isOpen={previewOpen && Boolean(activeRecord)}
        onClose={() => setPreviewOpen(false)}
        title="Pratinjau Berkas Lampiran"
        subtitle={
          activeRecord
            ? `${previewFileName}${activeRecord.documentFileSize ? ` · ${activeRecord.documentFileSize}` : ""} · ${activeRecord.receiptNumber}`
            : undefined
        }
        icon={<FileText className="w-4 h-4 text-[#1F3A34]" />}
        maxWidthClassName="max-w-3xl"
      >
        {activeRecord && (
          <div className="p-5 sm:p-6 space-y-4">
            {isImageFile ? (
              <div className="rounded-xl bg-[#EFE6D3] border border-[#D3C6AE] p-3 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={blobUrl ?? activeRecord.documentDataUrl}
                  alt={previewFileName}
                  className="max-h-[60vh] w-auto mx-auto object-contain rounded"
                />
              </div>
            ) : isPdfFile ? (
              blobUrl ? (
                <iframe
                  src={blobUrl}
                  title={`Pratinjau ${previewFileName}`}
                  className="w-full h-[60vh] rounded-lg border border-[#D3C6AE] bg-white"
                />
              ) : (
                <div className="h-[60vh] rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] flex items-center justify-center text-xs text-[#6B675E]">
                  Memuat pratinjau dokumen PDF…
                </div>
              )
            ) : hasUploadedData ? (
              <div className="rounded-xl bg-[#F6F1E7] border border-[#D3C6AE] p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#EFE6D3] border border-[#D3C6AE] text-[#1F3A34] flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <p className="font-mono text-xs font-bold text-[#1F3A34] break-all">
                    {previewFileName}
                  </p>
                  <p className="text-xs text-[#6B675E]">
                    {activeRecord.documentFileSize
                      ? `Ukuran: ${activeRecord.documentFileSize}`
                      : "Berkas dokumen terlampir"}
                    {activeRecord.documentMimeType
                      ? ` · ${activeRecord.documentMimeType}`
                      : ""}
                  </p>
                  <p className="text-xs text-[#6B675E] leading-relaxed pt-1">
                    Format berkas ini (seperti DOCX) dibuka melalui aplikasi
                    dokumen setelah diunduh.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadAttachment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Berkas Asli</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FFFDF8] border border-[#D3C6AE] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E3DACA]">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#7A5E33]">
                      Lembar Pratinjau Surat Pengantar (Simulasi)
                    </p>
                    <h4 className="font-serif text-base font-bold text-[#1F3A34] mt-0.5">
                      {activeRecord.institution}
                    </h4>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#EFE6D3] border border-[#D3C6AE] text-[#1F3A34]">
                    {activeRecord.receiptNumber}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[11px] text-[#6B675E]">Nama Pemohon</p>
                    <p className="font-semibold text-[#2A2A28]">
                      {activeRecord.applicantName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6B675E]">Layanan</p>
                    <p className="font-semibold text-[#2A2A28]">
                      {activeRecord.serviceName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6B675E]">Nama Berkas</p>
                    <p className="font-mono font-semibold text-[#1F3A34] break-all">
                      {previewFileName}
                      {activeRecord.documentFileSize
                        ? ` (${activeRecord.documentFileSize})`
                        : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6B675E]">Tanggal Masuk</p>
                    <p className="font-medium text-[#2A2A28]">
                      {activeRecord.submittedAt}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-[#F6F1E7] border border-[#E3DACA] p-3 text-xs space-y-1">
                  <p className="text-[11px] font-semibold text-[#1F3A34]">
                    Catatan Tahap 1
                  </p>
                  <p className="text-[#2A2A28] leading-relaxed">
                    {activeRecord.stages[0]?.officerNote ??
                      activeRecord.stages[0]?.description}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleDownloadAttachment}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Berkas Simulasi</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E3DACA]">
              {isPreviewableInTab && blobUrl && (
                <a
                  href={blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] text-xs font-semibold text-[#1F3A34] transition-all active:scale-[0.98]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka di Tab Baru</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleDownloadAttachment}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Berkas</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] text-xs font-semibold text-[#2A2A28] transition-all cursor-pointer active:scale-[0.98]"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
