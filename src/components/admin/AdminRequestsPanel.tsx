"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Paperclip,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { INITIAL_TRACKING_RECORDS } from "@/data/tracking";
import type { TrackingRecord } from "@/types/sapa";

export type AdminStageFilter = "all" | 1 | 2 | 3 | 4 | "processing";

export interface AdminRequestsPanelProps {
  records: Record<string, TrackingRecord>;
  selectedReceipt: string;
  onSelectReceipt: (receiptNumber: string) => void;
  onAdvanceStage: (receiptNumber: string, officerNote?: string) => void;
  onViewPublicTracking: (receiptNumber: string) => void;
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
];

const STAGE_BADGE_MAP: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-[#EDF3F8] text-[#1F4769] border-[#B7CCE0]",
  2: "bg-[#F7EDE3] text-[#8C4E1D] border-[#E3C5AB]",
  3: "bg-[#E8F0EF] text-[#143A3B] border-[#B3CCC9]",
  4: "bg-[#E9F3EE] text-[#1A5236] border-[#B4D6C4]",
};

export function AdminRequestsPanel({
  records,
  selectedReceipt,
  onSelectReceipt,
  onAdvanceStage,
  onViewPublicTracking,
  stageFilter: controlledStageFilter,
  onStageFilterChange,
}: AdminRequestsPanelProps) {
  const [internalStageFilter, setInternalStageFilter] =
    useState<AdminStageFilter>("all");
  const [query, setQuery] = useState("");
  const [officerNote, setOfficerNote] = useState("");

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
    };
    for (const rec of recordList) {
      counts[rec.currentStep] += 1;
      if (rec.currentStep === 2 || rec.currentStep === 3) {
        counts.processing += 1;
      }
    }
    return counts;
  }, [recordList]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recordList.filter((rec) => {
      if (stageFilter === "processing") {
        if (rec.currentStep !== 2 && rec.currentStep !== 3) {
          return false;
        }
      } else if (stageFilter !== "all" && rec.currentStep !== stageFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.receiptNumber.toLowerCase().includes(q) ||
        rec.applicantName.toLowerCase().includes(q) ||
        rec.institution.toLowerCase().includes(q) ||
        rec.serviceName.toLowerCase().includes(q)
      );
    });
  }, [recordList, stageFilter, query]);

  const activeRecord =
    filteredRecords.find((r) => r.receiptNumber === selectedReceipt) ??
    filteredRecords[0];

  const activeReceiptNumber = activeRecord?.receiptNumber;
  const [prevReceiptNumber, setPrevReceiptNumber] =
    useState(activeReceiptNumber);
  if (activeReceiptNumber !== prevReceiptNumber) {
    setPrevReceiptNumber(activeReceiptNumber);
    setOfficerNote("");
  }

  const nextStageTitle = activeRecord
    ? activeRecord.stages.find((s) => s.step === activeRecord.currentStep + 1)
        ?.title
    : undefined;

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

  const handleAdvance = () => {
    if (!activeRecord || activeRecord.currentStep >= 4) return;
    onAdvanceStage(activeRecord.receiptNumber, officerNote);
    setOfficerNote("");
  };

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter tahap permohonan"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] border border-[#E4DFD3]"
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
                    : "text-[#5F5B52] hover:text-[#1C1B18]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-requests-stage-filter"
                    transition={{ duration: 0.2, ease: ARCHIVAL_EASE }}
                    className="absolute inset-0 rounded-md bg-[#143A3B] shadow-[0_1px_2px_rgba(20,58,59,0.2)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? "text-[#D4E2E1]" : "text-[#5F5B52]"
                    }`}
                  >
                    ({count})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#5F5B52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari no. resi atau pemohon..."
            aria-label="Cari permohonan"
            className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F7F5F0] border border-[#CFC8B8] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#5F5B52] hover:text-[#1C1B18] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Split-View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Queue List */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#EFECE4]/70 border-b border-[#E4DFD3] flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#143A3B]">
              Antrean Permohonan ({filteredRecords.length})
            </span>
            <span className="text-[11px] text-[#5F5B52]">
              Klik baris untuk memproses
            </span>
          </div>

          {filteredRecords.length === 0 ? (
            <motion.div
              key="queue-empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
              className="p-8 text-center text-sm text-[#5F5B52]"
            >
              Tidak ada permohonan pada filter ini.
            </motion.div>
          ) : (
            <div className="relative">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredRecords.map((rec) => {
                  const isSelected =
                    activeRecord?.receiptNumber === rec.receiptNumber;
                  const isNew = !DEFAULT_RECEIPTS.has(rec.receiptNumber);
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
                      onClick={() => {
                        if (rec.receiptNumber !== activeRecord?.receiptNumber) {
                          setOfficerNote("");
                        }
                        onSelectReceipt(rec.receiptNumber);
                      }}
                      className={`w-full text-left px-5 py-4 border-l-4 border-b border-b-[#E4DFD3] last:border-b-0 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? "bg-[#E8F0EF]/70 border-l-[#143A3B]"
                          : "border-l-transparent hover:bg-[#F7F5F0]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#1C1B18]">
                            {rec.receiptNumber}
                          </span>
                          {isNew && (
                            <span className="px-1.5 py-0.5 rounded bg-[#F7EDE3] text-[#945421] border border-[#E3C5AB] text-[10px] font-semibold uppercase">
                              Baru
                            </span>
                          )}
                          <span className="text-[11px] text-[#5F5B52]">
                            {rec.submittedAt}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#1C1B18] mt-1">
                          {rec.applicantName}
                        </p>
                        <p className="text-xs text-[#5F5B52] truncate">
                          {rec.serviceName} · {rec.institution}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                          STAGE_BADGE_MAP[rec.currentStep]
                        }`}
                      >
                        Tahap {rec.currentStep} · {stageTitle}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Archivist Action Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-5">
          <AnimatePresence mode="wait" initial={false}>
            {activeRecord ? (
              <motion.div
                key={activeRecord.receiptNumber}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
                className="space-y-4"
              >
                <div className="pb-3.5 border-b border-[#E4DFD3] flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#5F5B52]">
                      Panel Aksi Arsiparis
                    </p>
                    <h3 className="font-mono text-lg font-bold text-[#1C1B18] mt-0.5">
                      {activeRecord.receiptNumber}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                      STAGE_BADGE_MAP[activeRecord.currentStep]
                    }`}
                  >
                    Tahap {activeRecord.currentStep}/4
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="font-semibold text-sm text-[#1C1B18]">
                    {activeRecord.serviceName}
                  </p>
                  <p className="text-[#5F5B52]">
                    Pemohon:{" "}
                    <strong className="text-[#1C1B18]">
                      {activeRecord.applicantName}
                    </strong>{" "}
                    ({activeRecord.institution})
                  </p>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#143A3B] bg-[#F7F5F0] border border-[#E4DFD3] px-2.5 py-1 rounded">
                    <Paperclip className="w-3.5 h-3.5" />
                    {activeRecord.documentFileName ?? "Surat_Pengantar.pdf"}
                  </p>
                </div>

                {/* Mini 4-Stage Stepper */}
                <div className="pt-3 border-t border-[#E4DFD3]">
                  <div className="relative space-y-2">
                    {/* Vertical Progress Track */}
                    <div
                      aria-hidden="true"
                      className="absolute left-[9px] top-4 bottom-4 w-[2px] rounded-full bg-[#E4DFD3] overflow-hidden"
                    >
                      <motion.div
                        className="w-full h-full bg-[#143A3B] origin-top"
                        initial={false}
                        animate={{ scaleY: stepperProgress }}
                        transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
                      />
                    </div>

                    {activeRecord.stages.map((stage) => {
                      const isDone =
                        stage.status === "completed" ||
                        (activeRecord.currentStep === 4 && stage.step === 4);
                      const isCurrent = !isDone && stage.status === "current";
                      return (
                        <div
                          key={stage.step}
                          className="relative flex items-start gap-2.5"
                        >
                          <span
                            className={`relative z-10 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-2.5 ring-2 ring-[#FFFFFF] transition-colors duration-200 ${
                              isDone || isCurrent
                                ? "bg-[#143A3B] text-white"
                                : "bg-[#EFECE4] text-[#5F5B52]"
                            }`}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {isDone ? (
                                <motion.span
                                  key="done"
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.6, opacity: 0 }}
                                  transition={{
                                    duration: 0.2,
                                    ease: ARCHIVAL_EASE,
                                  }}
                                  className="inline-flex items-center justify-center"
                                >
                                  <Check className="w-3 h-3" />
                                </motion.span>
                              ) : (
                                <motion.span
                                  key={`num-${stage.step}`}
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.8, opacity: 0 }}
                                  transition={{
                                    duration: 0.16,
                                    ease: ARCHIVAL_EASE,
                                  }}
                                >
                                  {stage.step}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </span>

                          <div
                            className={`min-w-0 flex-1 p-2.5 rounded-lg border text-xs transition-colors duration-200 ${
                              isCurrent
                                ? "bg-[#E8F0EF]/60 border-[#143A3B]/40"
                                : isDone
                                  ? "bg-[#F7F5F0] border-[#E4DFD3]"
                                  : "bg-[#FFFFFF] border-dashed border-[#E4DFD3] opacity-70"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#1C1B18]">
                                {stage.title}
                              </span>
                              {stage.timestamp && (
                                <span className="font-mono text-[10px] text-[#5F5B52]">
                                  {stage.timestamp}
                                </span>
                              )}
                            </div>
                            {stage.officerNote && (
                              <p className="text-[11px] text-[#5F5B52] mt-0.5 leading-snug">
                                {stage.officerNote}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Controls */}
                {activeRecord.currentStep < 4 ? (
                  <div className="space-y-3 pt-2 border-t border-[#E4DFD3]">
                    <div>
                      <label
                        htmlFor="officer-note-input"
                        className="block text-xs font-semibold text-[#1C1B18] mb-1.5"
                      >
                        Catatan Arsiparis (Opsional)
                      </label>
                      <textarea
                        id="officer-note-input"
                        rows={2}
                        value={officerNote}
                        onChange={(e) => setOfficerNote(e.target.value)}
                        placeholder={`Catatan untuk Tahap ${activeRecord.currentStep + 1} (${nextStageTitle ?? ""})...`}
                        className="w-full rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] px-3 py-2 text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAdvance}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Naikkan ke Tahap {activeRecord.currentStep + 1}:{" "}
                        {nextStageTitle}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <motion.div
                    key={`tte-seal-${activeRecord.receiptNumber}`}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
                    className="p-3 rounded-lg bg-[#E9F3EE] border border-[#B4D6C4] flex items-center gap-2.5 text-xs text-[#1A5236]"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        Permohonan Selesai &amp; Tervalidasi TTE
                      </p>
                      <p className="font-mono text-[11px]">
                        {activeRecord.tteVerificationCode ??
                          `BSRE-LADS-${activeRecord.receiptNumber}`}
                      </p>
                    </div>
                  </motion.div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onViewPublicTracking(activeRecord.receiptNumber)
                  }
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] hover:bg-[#F7F5F0] active:scale-[0.98] text-xs font-semibold text-[#1C1B18] transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#143A3B]" />
                  <span>Lihat di Pelacakan Publik</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#5F5B52]" />
                </button>
              </motion.div>
            ) : (
              <motion.p
                key="panel-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: ARCHIVAL_EASE }}
                className="text-sm text-[#5F5B52] text-center py-8"
              >
                Pilih nomor resi di daftar sebelah kiri.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
