"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Paperclip,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { TrackingRecord } from "@/types/sapa";

export interface AdminRequestsPanelProps {
  records: Record<string, TrackingRecord>;
  selectedReceipt: string;
  onSelectReceipt: (receiptNumber: string) => void;
  onAdvanceStage: (receiptNumber: string, officerNote?: string) => void;
  onViewPublicTracking: (receiptNumber: string) => void;
}

const DEFAULT_RECEIPTS = new Set([
  "LADS-2026-0891",
  "LADS-2026-0745",
  "LADS-2026-0914",
]);

const STAGE_FILTERS: Array<{ label: string; value: number | "all" }> = [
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
}: AdminRequestsPanelProps) {
  const [stageFilter, setStageFilter] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const [officerNote, setOfficerNote] = useState("");

  const recordList = useMemo(() => Object.values(records), [records]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recordList.filter((rec) => {
      if (stageFilter !== "all" && rec.currentStep !== stageFilter) {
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
    records[selectedReceipt] ?? filteredRecords[0] ?? recordList[0];

  const nextStageTitle = activeRecord
    ? activeRecord.stages.find((s) => s.step === activeRecord.currentStep + 1)
        ?.title
    : undefined;

  const handleAdvance = () => {
    if (!activeRecord || activeRecord.currentStep >= 4) return;
    onAdvanceStage(activeRecord.receiptNumber, officerNote);
    setOfficerNote("");
  };

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGE_FILTERS.map((item) => {
            const active = stageFilter === item.value;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setStageFilter(item.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#143A3B] text-white border-[#143A3B]"
                    : "bg-[#F7F5F0] text-[#5F5B52] border-[#E4DFD3] hover:text-[#1C1B18]"
                }`}
              >
                {item.label}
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
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F7F5F0] border border-[#CFC8B8] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
          />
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
            <div className="p-8 text-center text-sm text-[#5F5B52]">
              Tidak ada permohonan pada filter ini.
            </div>
          ) : (
            <div className="divide-y divide-[#E4DFD3]">
              {filteredRecords.map((rec) => {
                const isSelected =
                  activeRecord?.receiptNumber === rec.receiptNumber;
                const isNew = !DEFAULT_RECEIPTS.has(rec.receiptNumber);
                const stageTitle =
                  rec.stages.find((s) => s.step === rec.currentStep)?.title ??
                  "";

                return (
                  <button
                    key={rec.receiptNumber}
                    type="button"
                    onClick={() => onSelectReceipt(rec.receiptNumber)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? "bg-[#E8F0EF]/70 border-l-4 border-l-[#143A3B]"
                        : "hover:bg-[#F7F5F0]"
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
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Archivist Action Panel */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-5">
          {activeRecord ? (
            <div className="space-y-4">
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
              <div className="space-y-2 pt-2 border-t border-[#E4DFD3]">
                {activeRecord.stages.map((stage) => {
                  const isDone = stage.status === "completed";
                  const isCurrent = stage.status === "current";
                  return (
                    <div
                      key={stage.step}
                      className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                        isCurrent
                          ? "bg-[#E8F0EF]/60 border-[#143A3B]/40"
                          : isDone
                            ? "bg-[#F7F5F0] border-[#E4DFD3]"
                            : "bg-[#FFFFFF] border-dashed border-[#E4DFD3] opacity-70"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5 ${
                          isDone || isCurrent
                            ? "bg-[#143A3B] text-white"
                            : "bg-[#EFECE4] text-[#5F5B52]"
                        }`}
                      >
                        {isDone ? <Check className="w-3 h-3" /> : stage.step}
                      </span>
                      <div className="min-w-0 flex-1">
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
                      className="w-full rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] px-3 py-2 text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAdvance}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer"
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
                <div className="p-3 rounded-lg bg-[#E9F3EE] border border-[#B4D6C4] flex items-center gap-2.5 text-xs text-[#1A5236]">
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
                </div>
              )}

              <button
                type="button"
                onClick={() => onViewPublicTracking(activeRecord.receiptNumber)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] hover:bg-[#F7F5F0] text-xs font-semibold text-[#1C1B18] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#143A3B]" />
                <span>Lihat di Pelacakan Publik</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#5F5B52]" />
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#5F5B52] text-center py-8">
              Pilih nomor resi di daftar sebelah kiri.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
