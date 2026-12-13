"use client";

import React, { useEffect, useId, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  FileText,
  Layers,
  Maximize2,
  ShieldAlert,
  X,
} from "lucide-react";
import type { ArchiveItem } from "@/types/sapa";

export interface ArchiveDetailModalProps {
  archive: ArchiveItem | null;
  onClose: () => void;
  onRequestCopy: (archive: ArchiveItem) => void;
}

function getStatusBadgeClasses(status: ArchiveItem["digitizedStatus"]): string {
  switch (status) {
    case "Tersedia Digital":
      return "border-[#143A3B]/25 bg-[#E8F0EF] text-[#143A3B]";
    case "Proses Alih Media":
      return "border-[#B4692D]/30 bg-[#F7EDE3] text-[#945421]";
    case "Akses Terbatas (Fisik)":
      return "border-[#CFC8B8] bg-[#EFECE4] text-[#5F5B52]";
  }
}

export function ArchiveDetailModal({
  archive,
  onClose,
  onRequestCopy,
}: ArchiveDetailModalProps) {
  const titleId = useId();
  const [imageFit, setImageFit] = useState<"contain" | "cover">("contain");

  useEffect(() => {
    if (!archive) return;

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
  }, [archive, onClose]);

  return (
    <AnimatePresence>
      {archive && (
        <motion.div
          key="archive-detail-backdrop"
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
            key={archive.id}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#CFC8B8] bg-[#FFFFFF] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DFD3] bg-[#F7F5F0] px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-[#CFC8B8] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#143A3B]">
                    {archive.catalogCode}
                  </span>
                  <span className="rounded-full border border-[#E4DFD3] bg-[#EFECE4] px-2.5 py-0.5 text-xs font-medium text-[#5F5B52]">
                    {archive.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
                      archive.digitizedStatus
                    )}`}
                  >
                    {archive.digitizedStatus}
                  </span>
                </div>

                <h2
                  id={titleId}
                  className="mt-3 font-serif text-2xl font-semibold leading-snug text-[#1C1B18]"
                >
                  {archive.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-lg border border-transparent p-1.5 text-[#5F5B52] transition-colors hover:border-[#CFC8B8] hover:bg-[#EFECE4] hover:text-[#1C1B18]"
                aria-label="Tutup lembar katalog arsip"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              {/* Pratinjau Digital Arsip */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5F5B52]">
                    Pratinjau Digital Arsip
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setImageFit((prev) =>
                        prev === "contain" ? "cover" : "contain"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#CFC8B8] bg-[#F7F5F0] px-2.5 py-1 text-[11px] font-semibold text-[#143A3B] transition-colors hover:bg-[#EFECE4] cursor-pointer"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>
                      {imageFit === "contain"
                        ? "Sesuaikan Utuh"
                        : "Penuh"}
                    </span>
                  </button>
                </div>

                <div className="relative aspect-[4/3] max-h-[420px] w-full overflow-hidden rounded-lg border border-[#CFC8B8] bg-[#EFECE4]">
                  <Image
                    src={archive.imageUrl}
                    alt={archive.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    className={
                      imageFit === "contain"
                        ? "object-contain object-center p-1.5"
                        : "object-cover object-center"
                    }
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-lg border border-[#E4DFD3] bg-[#F7F5F0] px-3.5 py-2.5 text-[11px] text-[#5F5B52]">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-medium text-[#1C1B18]">
                      {archive.sourceCredit}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-[#143A3B]">
                        {archive.license}
                      </span>
                      {archive.originLocation && (
                        <span>&middot; {archive.originLocation}</span>
                      )}
                      {archive.resolution && (
                        <span className="font-mono">
                          &middot; {archive.resolution}
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={archive.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#143A3B] hover:text-[#B4692D] transition-colors"
                  >
                    <span>Sumber Repositori</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4DFD3] bg-[#F7F5F0]/75 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#B4692D]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5B52]">
                      Kurun Waktu / Era
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#1C1B18]">
                      {archive.era}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#143A3B]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5B52]">
                      Kondisi Fisik Arsip
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#1C1B18]">
                      {archive.condition}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5F5B52]">
                  <FileText className="h-4 w-4 text-[#143A3B]" />
                  <span>Deskripsi &amp; Ringkasan Katalog</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#1C1B18]">
                  {archive.summary}
                </p>
              </div>

              {archive.keywords.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5B52]">
                    Kata Kunci Indeks
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {archive.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded-md border border-[#E4DFD3] bg-[#F7F5F0] px-2.5 py-1 text-xs font-medium text-[#5F5B52]"
                      >
                        #{keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#B4692D]/30 bg-[#F7EDE3]/70 p-3.5">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B4692D]" />
                  <p className="text-xs leading-relaxed text-[#5F5B52]">
                    <strong className="font-semibold text-[#1C1B18]">
                      Pelestarian Fisik:
                    </strong>{" "}
                    LADS memprioritaskan salinan digital tervalidasi TTE untuk
                    mencegah kerusakan fisik manuskrip dan foto asli.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#E4DFD3] bg-[#F7F5F0] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#EFECE4]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => onRequestCopy(archive)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#143A3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2829]"
              >
                <span>Ajukan Salinan Arsip Ini</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
