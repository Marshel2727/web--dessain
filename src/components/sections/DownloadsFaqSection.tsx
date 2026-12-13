"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  FolderDown,
  HelpCircle,
} from "lucide-react";
import type { FaqItem, TemplateDocument } from "@/types/sapa";

export interface DownloadsFaqSectionProps {
  templates: TemplateDocument[];
  faqs: FaqItem[];
  onDownloadTemplate: (doc: TemplateDocument) => void;
}

type FormatFilter = "Semua" | "PDF" | "DOCX";
type FaqCategoryFilter =
  | "Semua"
  | "Syarat Pengajuan"
  | "Biaya Layanan"
  | "Validitas TTE"
  | "Pelestarian Arsip";

const FORMAT_FILTERS: FormatFilter[] = ["Semua", "PDF", "DOCX"];

const FAQ_CATEGORIES: FaqCategoryFilter[] = [
  "Semua",
  "Syarat Pengajuan",
  "Biaya Layanan",
  "Validitas TTE",
  "Pelestarian Arsip",
];

export function DownloadsFaqSection({
  templates,
  faqs,
  onDownloadTemplate,
}: DownloadsFaqSectionProps) {
  const [selectedFormat, setSelectedFormat] = useState<FormatFilter>("Semua");
  const [selectedFaqCategory, setSelectedFaqCategory] =
    useState<FaqCategoryFilter>("Semua");
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqs[0]?.id ?? null
  );

  const filteredTemplates =
    selectedFormat === "Semua"
      ? templates
      : templates.filter((doc) => doc.format === selectedFormat);

  const filteredFaqs =
    selectedFaqCategory === "Semua"
      ? faqs
      : faqs.filter((faq) => faq.category === selectedFaqCategory);

  const handleSelectFaqCategory = (category: FaqCategoryFilter) => {
    setSelectedFaqCategory(category);
    const nextList =
      category === "Semua"
        ? faqs
        : faqs.filter((faq) => faq.category === category);
    if (nextList.length > 0 && !nextList.some((item) => item.id === openFaqId)) {
      setOpenFaqId(nextList[0].id);
    }
  };

  return (
    <section
      id="unduhan-faq"
      className="bg-[#F7F5F0] py-10 min-h-[calc(100vh-116px)]"
    >
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {/* Compact Page Header */}
        <div className="mb-6">
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-[#1C1B18] tracking-tight">
            Pusat Unduhan Template &amp; Panduan (FAQ)
          </h1>
          <p className="mt-1 text-sm text-[#5F5B52]">
            Unduh templat berkas resmi dan telusuri jawaban seputar syarat,
            biaya, serta validitas TTE.
          </p>
        </div>

        {/* Balanced 2-Column Desktop Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Left 6 Cols: Pusat Unduhan Template Dokumen */}
          <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-6 shadow-[0_1px_2px_rgba(28,27,24,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E4DFD3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#E8F0EF] border border-[#B3CCC9] flex items-center justify-center shrink-0">
                  <FolderDown className="w-4 h-4 text-[#143A3B]" />
                </div>
                <h2 className="font-serif text-lg font-bold text-[#1C1B18]">
                  Unduh Template Dokumen
                </h2>
              </div>

              {/* Format Filter Pills */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE4] border border-[#E4DFD3] self-start"
                role="group"
                aria-label="Filter format dokumen"
              >
                {FORMAT_FILTERS.map((format) => {
                  const isActive = selectedFormat === format;
                  return (
                    <button
                      key={format}
                      type="button"
                      onClick={() => setSelectedFormat(format)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#143A3B] text-white"
                          : "text-[#5F5B52] hover:text-[#1C1B18]"
                      }`}
                    >
                      {format}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Template List */}
            <div className="mt-4 space-y-3">
              {filteredTemplates.map((doc) => {
                const isPdf = doc.format === "PDF";
                return (
                  <article
                    key={doc.id}
                    className="bg-[#F7F5F0]/70 border border-[#E4DFD3] hover:border-[#CFC8B8] rounded-lg p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                            isPdf
                              ? "bg-[#F7EDE3] text-[#945421] border-[#E3C5AB]"
                              : "bg-[#EDF3F8] text-[#1F4769] border-[#B7CCE0]"
                          }`}
                        >
                          {isPdf ? (
                            <FileText className="w-3 h-3" />
                          ) : (
                            <FileSpreadsheet className="w-3 h-3" />
                          )}
                          {doc.format}
                        </span>
                        <span className="font-mono text-xs text-[#5F5B52] tabular-nums">
                          {doc.fileSize}
                        </span>
                        <span className="text-[#CFC8B8]">·</span>
                        <span className="text-xs text-[#5F5B52]">
                          {doc.category}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-[#1C1B18] leading-snug">
                        {doc.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5F5B52] leading-relaxed">
                        {doc.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDownloadTemplate(doc)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FFFFFF] border border-[#143A3B] text-[#143A3B] hover:bg-[#143A3B] hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh</span>
                    </button>
                  </article>
                );
              })}

              {filteredTemplates.length === 0 && (
                <div className="bg-[#F7F5F0] border border-[#E4DFD3] rounded-lg p-6 text-center text-sm text-[#5F5B52]">
                  Belum ada templat untuk format {selectedFormat}.
                </div>
              )}
            </div>
          </div>

          {/* Right 6 Cols: FAQ Interaktif (Accordion) */}
          <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl p-6 shadow-[0_1px_2px_rgba(28,27,24,0.04)]">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E4DFD3]">
              <div className="w-9 h-9 rounded-lg bg-[#F7EDE3] border border-[#E3C5AB] flex items-center justify-center shrink-0">
                <HelpCircle className="w-4 h-4 text-[#B4692D]" />
              </div>
              <h2 className="font-serif text-lg font-bold text-[#1C1B18]">
                FAQ Interaktif
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div
              className="mt-4 flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Filter kategori FAQ"
            >
              {FAQ_CATEGORIES.map((category) => {
                const isActive = selectedFaqCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectFaqCategory(category)}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#143A3B] border-[#143A3B] text-white"
                        : "bg-[#F7F5F0] border-[#E4DFD3] text-[#5F5B52] hover:border-[#CFC8B8] hover:text-[#1C1B18]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Accordion List */}
            <div className="mt-4 space-y-2.5">
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `faq-panel-${faq.id}`;
                const buttonId = `faq-trigger-${faq.id}`;

                return (
                  <div
                    key={faq.id}
                    className={`rounded-lg border transition-colors overflow-hidden ${
                      isOpen
                        ? "bg-[#FFFFFF] border-[#143A3B]/50"
                        : "bg-[#F7F5F0]/70 border-[#E4DFD3] hover:border-[#CFC8B8]"
                    }`}
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))
                      }
                      className="w-full px-4 py-3 text-left flex items-start justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#B4692D]">
                          {faq.category}
                        </span>
                        <p className="text-sm font-semibold text-[#1C1B18] leading-snug">
                          {faq.question}
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5F5B52] shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#143A3B]" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3.5 pt-2 border-t border-[#EFECE4] text-sm text-[#5F5B52] leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
