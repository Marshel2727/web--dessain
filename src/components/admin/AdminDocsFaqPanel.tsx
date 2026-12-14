"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSapa } from "@/context/SapaContext";
import {
  FileSpreadsheet,
  FileText,
  FolderDown,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  AdminConfirmDialog,
  AdminModal,
} from "@/components/admin/AdminModal";
import type { FaqItem, TemplateDocument } from "@/types/sapa";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type ConfirmDeleteTarget =
  | { kind: "template"; item: TemplateDocument }
  | { kind: "faq"; item: FaqItem };

export interface AdminDocsFaqPanelProps {
  templates: TemplateDocument[];
  faqs: FaqItem[];
  onAddTemplate: (item: Omit<TemplateDocument, "id">) => void;
  onUpdateTemplate: (id: string, updates: Partial<TemplateDocument>) => void;
  onDeleteTemplate: (id: string) => void;
  onAddFaq: (item: Omit<FaqItem, "id">) => void;
  onUpdateFaq: (id: string, updates: Partial<FaqItem>) => void;
  onDeleteFaq: (id: string) => void;
}

type SubTab = "templates" | "faqs";
type FormatFilter = "Semua" | "PDF" | "DOCX";
type FaqCategoryFilter = "Semua" | FaqItem["category"];

const FORMAT_FILTERS: FormatFilter[] = ["Semua", "PDF", "DOCX"];

const FAQ_CATEGORIES: FaqItem["category"][] = [
  "Syarat Pengajuan",
  "Biaya Layanan",
  "Validitas TTE",
  "Pelestarian Arsip",
];

const FAQ_FILTERS: FaqCategoryFilter[] = ["Semua", ...FAQ_CATEGORIES];

const TEMPLATE_CATEGORY_OPTIONS = [
  "Akses Publik",
  "Akademik & Pers",
  "Konservasi",
  "Fasilitas Publik",
  "Legalitas",
];

function buildTemplateFileName(
  title: string,
  format: TemplateDocument["format"]
): string {
  const sanitized = title
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .join("_");
  const base = sanitized || "Template_Dokumen_LADS";
  return `${base}_LADS_2026.${format.toLowerCase()}`;
}

function getCurrentMonthYearLabel(): string {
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
  const now = new Date();
  return `${months[now.getMonth()]} ${now.getFullYear()}`;
}

export function AdminDocsFaqPanel({
  templates,
  faqs,
  onAddTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
}: AdminDocsFaqPanelProps) {
  const { notify } = useSapa();
  const prefersReducedMotion = useReducedMotion();
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("templates");

  // Template filters & modal state
  const [formatFilter, setFormatFilter] = useState<FormatFilter>("Semua");
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<TemplateDocument | null>(null);
  const [tplTitle, setTplTitle] = useState("");
  const [tplFormat, setTplFormat] =
    useState<TemplateDocument["format"]>("PDF");
  const [tplFileSize, setTplFileSize] = useState("");
  const [tplCategory, setTplCategory] = useState("Akses Publik");
  const [tplFileName, setTplFileName] = useState("");
  const [tplDescription, setTplDescription] = useState("");
  const [tplSampleContent, setTplSampleContent] = useState("");

  // FAQ filters & modal state
  const [faqFilter, setFaqFilter] = useState<FaqCategoryFilter>("Semua");
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqCategory, setFaqCategory] =
    useState<FaqItem["category"]>("Syarat Pengajuan");
  const [faqAnswer, setFaqAnswer] = useState("");

  // Shared delete confirmation state
  const [confirmDelete, setConfirmDelete] =
    useState<ConfirmDeleteTarget | null>(null);

  const formatCounts = useMemo(() => {
    const counts: Record<FormatFilter, number> = {
      Semua: templates.length,
      PDF: 0,
      DOCX: 0,
    };
    for (const doc of templates) {
      counts[doc.format] = (counts[doc.format] ?? 0) + 1;
    }
    return counts;
  }, [templates]);

  const faqCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: faqs.length };
    for (const cat of FAQ_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const item of faqs) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [faqs]);

  const filteredTemplates = useMemo(() => {
    if (formatFilter === "Semua") return templates;
    return templates.filter((doc) => doc.format === formatFilter);
  }, [templates, formatFilter]);

  const filteredFaqs = useMemo(() => {
    if (faqFilter === "Semua") return faqs;
    return faqs.filter((item) => item.category === faqFilter);
  }, [faqs, faqFilter]);

  const templateCategoryOptions = useMemo(() => {
    if (!tplCategory || TEMPLATE_CATEGORY_OPTIONS.includes(tplCategory)) {
      return TEMPLATE_CATEGORY_OPTIONS;
    }
    return [...TEMPLATE_CATEGORY_OPTIONS, tplCategory];
  }, [tplCategory]);

  const openAddTemplateModal = () => {
    setEditingTemplate(null);
    setTplTitle("");
    setTplFormat("PDF");
    setTplFileSize("250 KB");
    setTplCategory("Akses Publik");
    setTplFileName("");
    setTplDescription("");
    setTplSampleContent("");
    setTemplateModalOpen(true);
  };

  const openEditTemplateModal = (doc: TemplateDocument) => {
    setEditingTemplate(doc);
    setTplTitle(doc.title);
    setTplFormat(doc.format);
    setTplFileSize(doc.fileSize);
    setTplCategory(doc.category);
    setTplFileName(doc.fileName);
    setTplDescription(doc.description);
    setTplSampleContent(doc.sampleContent);
    setTemplateModalOpen(true);
  };

  const handleSaveTemplate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = tplTitle.trim();
    const cleanSize = tplFileSize.trim();
    const cleanDesc = tplDescription.trim();
    if (!cleanTitle || !cleanSize || !cleanDesc) {
      notify(
        "Data template belum lengkap",
        "Judul, ukuran file, dan deskripsi template tidak boleh kosong atau hanya spasi.",
        "info"
      );
      return;
    }

    const cleanFileName = tplFileName.trim();
    let resolvedFileName = cleanFileName
      ? cleanFileName
      : buildTemplateFileName(cleanTitle, tplFormat);

    if (
      editingTemplate &&
      cleanFileName === editingTemplate.fileName &&
      tplFormat !== editingTemplate.format
    ) {
      resolvedFileName = /\.(pdf|docx)$/i.test(cleanFileName)
        ? cleanFileName.replace(/\.(pdf|docx)$/i, `.${tplFormat.toLowerCase()}`)
        : `${cleanFileName}.${tplFormat.toLowerCase()}`;
    }

    const cleanSample =
      tplSampleContent.trim() ||
      `LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)\nPORTAL SAPA DIGITAL — ${cleanTitle.toUpperCase()}\n\nDokumen contoh resmi siap isi untuk pengajuan layanan LADS.`;

    if (editingTemplate) {
      const contentOrFormatChanged =
        tplFormat !== editingTemplate.format ||
        cleanSample !== editingTemplate.sampleContent.trim();
      onUpdateTemplate(editingTemplate.id, {
        title: cleanTitle,
        format: tplFormat,
        fileSize: cleanSize,
        category: tplCategory.trim() || "Akses Publik",
        updatedAt: getCurrentMonthYearLabel(),
        fileName: resolvedFileName,
        description: cleanDesc,
        sampleContent: cleanSample,
        staticFileUrl: contentOrFormatChanged
          ? undefined
          : editingTemplate.staticFileUrl,
      });
    } else {
      onAddTemplate({
        title: cleanTitle,
        format: tplFormat,
        fileSize: cleanSize,
        category: tplCategory.trim() || "Akses Publik",
        updatedAt: getCurrentMonthYearLabel(),
        fileName: resolvedFileName,
        description: cleanDesc,
        sampleContent: cleanSample,
      });
    }

    setTemplateModalOpen(false);
    setEditingTemplate(null);
  };

  const openAddFaqModal = () => {
    setEditingFaq(null);
    setFaqQuestion("");
    setFaqCategory("Syarat Pengajuan");
    setFaqAnswer("");
    setFaqModalOpen(true);
  };

  const openEditFaqModal = (faq: FaqItem) => {
    setEditingFaq(faq);
    setFaqQuestion(faq.question);
    setFaqCategory(faq.category);
    setFaqAnswer(faq.answer);
    setFaqModalOpen(true);
  };

  const handleSaveFaq = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanQuestion = faqQuestion.trim();
    const cleanAnswer = faqAnswer.trim();
    if (!cleanQuestion || !cleanAnswer) {
      notify(
        "Data FAQ belum lengkap",
        "Pertanyaan dan jawaban FAQ tidak boleh kosong atau hanya spasi.",
        "info"
      );
      return;
    }

    if (editingFaq) {
      onUpdateFaq(editingFaq.id, {
        question: cleanQuestion,
        category: faqCategory,
        answer: cleanAnswer,
      });
    } else {
      onAddFaq({
        question: cleanQuestion,
        category: faqCategory,
        answer: cleanAnswer,
      });
    }

    setFaqModalOpen(false);
    setEditingFaq(null);
  };

  return (
    <div className="space-y-5">
      {/* 2-Sub-Tab Switcher */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-1.5 inline-flex flex-wrap items-center gap-1 shadow-[0_1px_2px_rgba(31,58,52,0.03)]">
        <button
          type="button"
          onClick={() => setActiveSubTab("templates")}
          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] ${
            activeSubTab === "templates"
              ? "text-white"
              : "text-[#6B675E] hover:bg-[#EFE6D3]/70 hover:text-[#2A2A28]"
          }`}
        >
          {activeSubTab === "templates" && (
            <motion.span
              layoutId="admin-docs-subtab"
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="absolute inset-0 rounded-lg bg-[#1F3A34]"
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-2">
            <FolderDown className="w-4 h-4" />
            <span>Template Dokumen ({templates.length})</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("faqs")}
          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] ${
            activeSubTab === "faqs"
              ? "text-white"
              : "text-[#6B675E] hover:bg-[#EFE6D3]/70 hover:text-[#2A2A28]"
          }`}
        >
          {activeSubTab === "faqs" && (
            <motion.span
              layoutId="admin-docs-subtab"
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="absolute inset-0 rounded-lg bg-[#1F3A34]"
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            <span>Panduan FAQ ({faqs.length})</span>
          </span>
        </button>
      </div>

      {/* Sub-Tab Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
        >
          {activeSubTab === "templates" ? (
            /* Sub-Tab 1: Template Dokumen */
            <div className="space-y-4">
              {/* Format Filter & Add Bar */}
              <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FORMAT_FILTERS.map((format) => {
                    const active = formatFilter === format;
                    const count = formatCounts[format] ?? 0;
                    return (
                      <button
                        key={format}
                        type="button"
                        onClick={() => setFormatFilter(format)}
                        className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                          active
                            ? "text-white border-[#1F3A34]"
                            : "bg-[#F6F1E7] text-[#6B675E] border-[#E3DACA] hover:text-[#2A2A28] hover:border-[#D3C6AE]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="admin-docs-format-filter"
                            transition={{
                              duration: 0.2,
                              ease: EDITORIAL_EASE,
                            }}
                            className="absolute inset-0 rounded-[7px] bg-[#1F3A34]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{format}</span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              active ? "text-[#E3DACA]" : "text-[#6B675E]/80"
                            }`}
                          >
                            ({count})
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={openAddTemplateModal}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Template</span>
                </button>
              </div>

              {/* Templates Table */}
              <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E3DACA] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FolderDown className="w-4 h-4 text-[#1F3A34]" />
                    <h2 className="font-serif text-base font-bold text-[#1F3A34]">
                      Daftar Template Dokumen ({filteredTemplates.length})
                    </h2>
                  </div>
                  <span className="text-xs text-[#6B675E] hidden sm:inline">
                    Tersedia untuk diunduh pada halaman publik{" "}
                    <span className="font-mono text-[#1F3A34]">/unduhan</span>
                  </span>
                </div>

                <div className="overflow-x-auto pb-1">
                  <table className="w-full text-left border-separate border-spacing-0">
                    <thead>
                      <tr className="bg-[#EFE6D3]/70 [&_th]:border-b [&_th]:border-[#E3DACA] text-[11px] font-mono uppercase tracking-wider text-[#6B675E]">
                        <th className="py-3 px-4">Format &amp; Ukuran</th>
                        <th className="py-3 px-4">Judul Template</th>
                        <th className="py-3 px-4">Kategori</th>
                        <th className="py-3 px-4">Nama Berkas</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody
                      key={formatFilter}
                      className="text-sm"
                    >
                      {filteredTemplates.map((doc, index) => {
                        const isPdf = doc.format === "PDF";
                        return (
                          <motion.tr
                            key={doc.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.18,
                              delay: Math.min(index * 0.02, 0.12),
                              ease: EDITORIAL_EASE,
                            }}
                            whileHover={
                              prefersReducedMotion
                                ? undefined
                                : {
                                    y: -3,
                                    transition: { duration: 0.18, ease: EDITORIAL_EASE },
                                  }
                            }
                            className="admin-table-row [&_td]:border-b [&_td]:border-[#E3DACA] last:[&_td]:border-b-0 [&_td]:transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap align-top">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                                    isPdf
                                      ? "bg-[#F3EBD9] text-[#7A5E33] border-[#D9BF8E]"
                                      : "bg-[#EFE6D3] text-[#2C4C45] border-[#D3C6AE]"
                                  }`}
                                >
                                  {isPdf ? (
                                    <FileText className="w-3 h-3" />
                                  ) : (
                                    <FileSpreadsheet className="w-3 h-3" />
                                  )}
                                  {doc.format}
                                </span>
                                <span className="font-mono text-xs text-[#6B675E] tabular-nums">
                                  {doc.fileSize}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <p className="font-semibold text-[#2A2A28] leading-snug">
                                {doc.title}
                              </p>
                              <p className="text-xs text-[#6B675E] mt-0.5 line-clamp-2">
                                {doc.description}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap align-top">
                              <span className="inline-flex px-2.5 py-1 rounded-md bg-[#EFE6D3] border border-[#E3DACA] text-xs font-medium text-[#2A2A28]">
                                {doc.category}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#6B675E] align-top">
                              {doc.fileName}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap align-top">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditTemplateModal(doc)}
                                  className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:border-[#1F3A34] hover:text-[#1F3A34] text-xs font-semibold text-[#2A2A28] transition-colors cursor-pointer active:scale-[0.98]"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: "template",
                                      item: doc,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg border border-[#D9BF8E] bg-[#F3EBD9]/70 hover:bg-[#F3EBD9] text-[#7A5E33] text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}

                      {filteredTemplates.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-10 px-4 text-center text-sm text-[#6B675E]"
                          >
                            Tidak ada templat pada filter format {formatFilter}.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* Sub-Tab 2: Panduan FAQ */
            <div className="space-y-4">
              {/* Category Filter & Add Bar */}
              <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FAQ_FILTERS.map((cat) => {
                    const active = faqFilter === cat;
                    const count = faqCounts[cat] ?? 0;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFaqFilter(cat)}
                        className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                          active
                            ? "text-white border-[#1F3A34]"
                            : "bg-[#F6F1E7] text-[#6B675E] border-[#E3DACA] hover:text-[#2A2A28] hover:border-[#D3C6AE]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="admin-docs-faq-filter"
                            transition={{
                              duration: 0.2,
                              ease: EDITORIAL_EASE,
                            }}
                            className="absolute inset-0 rounded-[7px] bg-[#1F3A34]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{cat}</span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              active ? "text-[#E3DACA]" : "text-[#6B675E]/80"
                            }`}
                          >
                            ({count})
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={openAddFaqModal}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah FAQ</span>
                </button>
              </div>

              {/* FAQ List */}
              <div key={faqFilter} className="space-y-3">
                {filteredFaqs.map((faq, index) => (
                  <motion.article
                    key={faq.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.18,
                      delay: Math.min(index * 0.025, 0.14),
                      ease: EDITORIAL_EASE,
                    }}
                    className="bg-[#FFFDF8] border border-[#E3DACA] hover:border-[#D3C6AE] rounded-xl p-5 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-md bg-[#F3EBD9] border border-[#D9BF8E] text-[11px] font-semibold uppercase tracking-wide text-[#7A5E33]">
                        {faq.category}
                      </span>
                      <h3 className="font-serif text-base font-bold text-[#1F3A34] leading-snug">
                        {faq.question}
                      </h3>
                      <p className="text-sm text-[#6B675E] leading-relaxed line-clamp-2">
                        {faq.answer}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditFaqModal(faq)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] text-[#2A2A28] text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#1F3A34]" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: "faq", item: faq })
                        }
                        className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg border border-[#D9BF8E] bg-[#F3EBD9]/70 hover:bg-[#F3EBD9] text-[#7A5E33] text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </motion.article>
                ))}

                {filteredFaqs.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-8 text-center text-sm text-[#6B675E]"
                  >
                    Belum ada panduan FAQ untuk kategori {faqFilter}.
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Modal: Tambah / Edit Template Dokumen */}
      <AdminModal
        isOpen={templateModalOpen}
        onClose={() => {
          setTemplateModalOpen(false);
          setEditingTemplate(null);
        }}
        title={
          editingTemplate ? "Edit Template Dokumen" : "Tambah Template Dokumen"
        }
        subtitle={
          editingTemplate
            ? "Perubahan template langsung tersinkron ke Pusat Unduhan publik"
            : "Formulir siap unduh akan langsung tampil di halaman /unduhan"
        }
        icon={<FolderDown className="w-4 h-4 text-[#1F3A34]" />}
        maxWidthClassName="max-w-lg"
        ariaLabel={
          editingTemplate ? "Edit Template Dokumen" : "Tambah Template Dokumen"
        }
      >
        <form onSubmit={handleSaveTemplate} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="tpl-title-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Judul Template *
            </label>
            <input
              id="tpl-title-input"
              type="text"
              required
              value={tplTitle}
              onChange={(e) => setTplTitle(e.target.value)}
              placeholder="Contoh: Formulir Peminjaman Mikrofilm Arsip"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="tpl-format-select"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Format
              </label>
              <select
                id="tpl-format-select"
                value={tplFormat}
                onChange={(e) =>
                  setTplFormat(e.target.value as TemplateDocument["format"])
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs font-semibold text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="tpl-size-input"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Ukuran File *
              </label>
              <input
                id="tpl-size-input"
                type="text"
                required
                value={tplFileSize}
                onChange={(e) => setTplFileSize(e.target.value)}
                placeholder="250 KB"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="tpl-category-select"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kategori
              </label>
              <select
                id="tpl-category-select"
                value={tplCategory}
                onChange={(e) => setTplCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                {templateCategoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="tpl-filename-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Nama Berkas
            </label>
            <input
              id="tpl-filename-input"
              type="text"
              value={tplFileName}
              onChange={(e) => setTplFileName(e.target.value)}
              placeholder="Otomatis dari judul jika dikosongkan"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="tpl-desc-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Deskripsi *
            </label>
            <textarea
              id="tpl-desc-input"
              rows={2}
              required
              value={tplDescription}
              onChange={(e) => setTplDescription(e.target.value)}
              placeholder="Penjelasan singkat kegunaan formulir bagi pemohon..."
              className="w-full p-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="tpl-sample-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Isi Contoh (Untuk Unduhan Simulasi)
            </label>
            <textarea
              id="tpl-sample-input"
              rows={3}
              value={tplSampleContent}
              onChange={(e) => setTplSampleContent(e.target.value)}
              placeholder="Konten teks yang akan diunduh saat pengguna menekan tombol Unduh..."
              className="w-full p-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E3DACA]">
            <button
              type="button"
              onClick={() => {
                setTemplateModalOpen(false);
                setEditingTemplate(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#D3C6AE] text-xs font-semibold text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#F6F1E7] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {editingTemplate ? "Simpan Perubahan" : "Simpan Template"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Modal: Tambah / Edit FAQ */}
      <AdminModal
        isOpen={faqModalOpen}
        onClose={() => {
          setFaqModalOpen(false);
          setEditingFaq(null);
        }}
        title={editingFaq ? "Edit Panduan FAQ" : "Tambah Panduan FAQ"}
        subtitle="Perubahan panduan langsung tampil pada bagian FAQ di halaman /faq"
        icon={<HelpCircle className="w-4 h-4 text-[#B08D57]" />}
        maxWidthClassName="max-w-lg"
        ariaLabel={editingFaq ? "Edit Panduan FAQ" : "Tambah Panduan FAQ"}
      >
        <form onSubmit={handleSaveFaq} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="faq-category-select"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Kategori FAQ
            </label>
            <select
              id="faq-category-select"
              value={faqCategory}
              onChange={(e) =>
                setFaqCategory(e.target.value as FaqItem["category"])
              }
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs font-medium text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
            >
              {FAQ_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="faq-question-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Pertanyaan *
            </label>
            <input
              id="faq-question-input"
              type="text"
              required
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              placeholder="Contoh: Bagaimana prosedur legalisasi arsip foto sejarah?"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="faq-answer-input"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Jawaban *
            </label>
            <textarea
              id="faq-answer-input"
              rows={4}
              required
              value={faqAnswer}
              onChange={(e) => setFaqAnswer(e.target.value)}
              placeholder="Tuliskan penjelasan resmi yang ringkas dan mudah dipahami pemohon..."
              className="w-full p-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E3DACA]">
            <button
              type="button"
              onClick={() => {
                setFaqModalOpen(false);
                setEditingFaq(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#D3C6AE] text-xs font-semibold text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#F6F1E7] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {editingFaq ? "Simpan Perubahan" : "Simpan FAQ"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Delete Template / FAQ Confirmation */}
      <AdminConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (!confirmDelete) return;
          if (confirmDelete.kind === "template") {
            onDeleteTemplate(confirmDelete.item.id);
          } else {
            onDeleteFaq(confirmDelete.item.id);
          }
          setConfirmDelete(null);
        }}
        title={
          confirmDelete?.kind === "template"
            ? "Hapus Template Dokumen?"
            : "Hapus Panduan FAQ?"
        }
        description={
          confirmDelete?.kind === "template"
            ? `Template "${confirmDelete.item.title}" (${confirmDelete.item.format} · ${confirmDelete.item.fileName}) akan dihapus dari daftar unduhan publik.`
            : confirmDelete?.kind === "faq"
              ? `Pertanyaan "${confirmDelete.item.question}" pada kategori ${confirmDelete.item.category} akan dihapus dari halaman bantuan.`
              : ""
        }
        confirmLabel={
          confirmDelete?.kind === "template" ? "Hapus Template" : "Hapus FAQ"
        }
        cancelLabel="Batal"
      />
    </div>
  );
}
