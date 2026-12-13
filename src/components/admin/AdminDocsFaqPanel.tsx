"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  FileSpreadsheet,
  FileText,
  FolderDown,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { FaqItem, TemplateDocument } from "@/types/sapa";

export interface AdminDocsFaqPanelProps {
  templates: TemplateDocument[];
  faqs: FaqItem[];
  onAddTemplate: (item: Omit<TemplateDocument, "id">) => void;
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
  onDeleteTemplate,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
}: AdminDocsFaqPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("templates");

  // Template filters & modal state
  const [formatFilter, setFormatFilter] = useState<FormatFilter>("Semua");
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [tplTitle, setTplTitle] = useState("");
  const [tplFormat, setTplFormat] =
    useState<TemplateDocument["format"]>("PDF");
  const [tplFileSize, setTplFileSize] = useState("");
  const [tplCategory, setTplCategory] = useState("Akses Publik");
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

  const filteredTemplates = useMemo(() => {
    if (formatFilter === "Semua") return templates;
    return templates.filter((doc) => doc.format === formatFilter);
  }, [templates, formatFilter]);

  const filteredFaqs = useMemo(() => {
    if (faqFilter === "Semua") return faqs;
    return faqs.filter((item) => item.category === faqFilter);
  }, [faqs, faqFilter]);

  const openAddTemplateModal = () => {
    setTplTitle("");
    setTplFormat("PDF");
    setTplFileSize("250 KB");
    setTplCategory("Akses Publik");
    setTplDescription("");
    setTplSampleContent("");
    setTemplateModalOpen(true);
  };

  const handleCreateTemplate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = tplTitle.trim();
    if (!cleanTitle) return;

    const generatedFileName = buildTemplateFileName(cleanTitle, tplFormat);
    onAddTemplate({
      title: cleanTitle,
      format: tplFormat,
      fileSize: tplFileSize.trim() || "240 KB",
      category: tplCategory.trim() || "Akses Publik",
      updatedAt: getCurrentMonthYearLabel(),
      fileName: generatedFileName,
      description:
        tplDescription.trim() ||
        "Template resmi layanan administrasi dan kearsipan LADS siap unduh.",
      sampleContent:
        tplSampleContent.trim() ||
        `LEMBAGA ARSIP & DOKUMENTASI SEJARAH (LADS)\nPORTAL SAPA DIGITAL — ${cleanTitle.toUpperCase()}\n\nDokumen contoh resmi siap isi untuk pengajuan layanan LADS.`,
    });

    setTemplateModalOpen(false);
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
    if (!cleanQuestion || !cleanAnswer) return;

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
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-2 inline-flex flex-wrap items-center gap-1.5 shadow-[0_1px_2px_rgba(28,27,24,0.03)]">
        <button
          type="button"
          onClick={() => setActiveSubTab("templates")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeSubTab === "templates"
              ? "bg-[#143A3B] text-white"
              : "text-[#5F5B52] hover:bg-[#EFECE4] hover:text-[#1C1B18]"
          }`}
        >
          <FolderDown className="w-4 h-4" />
          <span>Template Dokumen ({templates.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("faqs")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeSubTab === "faqs"
              ? "bg-[#143A3B] text-white"
              : "text-[#5F5B52] hover:bg-[#EFECE4] hover:text-[#1C1B18]"
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Panduan FAQ ({faqs.length})</span>
        </button>
      </div>

      {/* Sub-Tab 1: Template Dokumen */}
      {activeSubTab === "templates" ? (
        <div className="space-y-4">
          {/* Format Filter & Add Bar */}
          <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {FORMAT_FILTERS.map((format) => {
                const active = formatFilter === format;
                return (
                  <button
                    key={format}
                    type="button"
                    onClick={() => setFormatFilter(format)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#143A3B] text-white border-[#143A3B]"
                        : "bg-[#F7F5F0] text-[#5F5B52] border-[#E4DFD3] hover:text-[#1C1B18]"
                    }`}
                  >
                    {format}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openAddTemplateModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Tambah Template</span>
            </button>
          </div>

          {/* Templates Table */}
          <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EFECE4]/70 border-b border-[#E4DFD3] text-[11px] font-mono uppercase tracking-wider text-[#5F5B52]">
                    <th className="py-3 px-4">Format &amp; Ukuran</th>
                    <th className="py-3 px-4">Judul Template</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Nama Berkas</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD3] text-sm">
                  {filteredTemplates.map((doc) => {
                    const isPdf = doc.format === "PDF";
                    return (
                      <tr
                        key={doc.id}
                        className="hover:bg-[#F7F5F0]/70 transition-colors"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap align-top">
                          <div className="flex items-center gap-2">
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
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <p className="font-semibold text-[#1C1B18] leading-snug">
                            {doc.title}
                          </p>
                          <p className="text-xs text-[#5F5B52] mt-0.5 line-clamp-2">
                            {doc.description}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap align-top">
                          <span className="inline-flex px-2.5 py-1 rounded-md bg-[#EFECE4] border border-[#E4DFD3] text-xs font-medium text-[#1C1B18]">
                            {doc.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#5F5B52] align-top">
                          {doc.fileName}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap align-top">
                          <button
                            type="button"
                            onClick={() => onDeleteTemplate(doc.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3C5AB] bg-[#F7EDE3]/70 hover:bg-[#F7EDE3] text-[#945421] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredTemplates.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 px-4 text-center text-sm text-[#5F5B52]"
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
          <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {FAQ_FILTERS.map((cat) => {
                const active = faqFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFaqFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#143A3B] text-white border-[#143A3B]"
                        : "bg-[#F7F5F0] text-[#5F5B52] border-[#E4DFD3] hover:text-[#1C1B18]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openAddFaqModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Tambah FAQ</span>
            </button>
          </div>

          {/* FAQ List */}
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <article
                key={faq.id}
                className="bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#CFC8B8] rounded-xl p-5 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="inline-flex px-2.5 py-0.5 rounded-md bg-[#F7EDE3] border border-[#E3C5AB] text-[11px] font-semibold uppercase tracking-wide text-[#945421]">
                    {faq.category}
                  </span>
                  <h3 className="font-serif text-base font-bold text-[#1C1B18] leading-snug">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-[#5F5B52] leading-relaxed line-clamp-2">
                    {faq.answer}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditFaqModal(faq)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] hover:bg-[#EFECE4] text-[#1C1B18] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#143A3B]" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFaq(faq.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3C5AB] bg-[#F7EDE3]/70 hover:bg-[#F7EDE3] text-[#945421] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-8 text-center text-sm text-[#5F5B52]">
                Belum ada panduan FAQ untuk kategori {faqFilter}.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Tambah Template Dokumen */}
      {templateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Template Dokumen"
        >
          <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFECE4] border-b border-[#E4DFD3] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderDown className="w-4 h-4 text-[#143A3B]" />
                <h3 className="font-serif text-lg font-bold text-[#1C1B18]">
                  Tambah Template Dokumen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTemplateModalOpen(false)}
                aria-label="Tutup modal template"
                className="p-1 rounded-md text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#E4DFD3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="tpl-title-input"
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                  className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-sm text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="tpl-format-select"
                    className="block text-xs font-semibold text-[#1C1B18] mb-1"
                  >
                    Format
                  </label>
                  <select
                    id="tpl-format-select"
                    value={tplFormat}
                    onChange={(e) =>
                      setTplFormat(
                        e.target.value as TemplateDocument["format"]
                      )
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] font-mono text-xs font-semibold text-[#1C1B18] focus:outline-none focus:border-[#143A3B]"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tpl-size-input"
                    className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] font-mono text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tpl-category-select"
                    className="block text-xs font-semibold text-[#1C1B18] mb-1"
                  >
                    Kategori
                  </label>
                  <select
                    id="tpl-category-select"
                    value={tplCategory}
                    onChange={(e) => setTplCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B]"
                  >
                    {TEMPLATE_CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="tpl-desc-input"
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                  className="w-full p-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="tpl-sample-input"
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
                >
                  Isi Contoh (Untuk Unduhan Simulasi)
                </label>
                <textarea
                  id="tpl-sample-input"
                  rows={3}
                  value={tplSampleContent}
                  onChange={(e) => setTplSampleContent(e.target.value)}
                  placeholder="Konten teks yang akan diunduh saat pengguna menekan tombol Unduh..."
                  className="w-full p-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] font-mono text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#CFC8B8] text-xs font-semibold text-[#5F5B52] hover:text-[#1C1B18] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Tambah / Edit FAQ */}
      {faqModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingFaq ? "Edit Panduan FAQ" : "Tambah Panduan FAQ"}
        >
          <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFECE4] border-b border-[#E4DFD3] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#B4692D]" />
                <h3 className="font-serif text-lg font-bold text-[#1C1B18]">
                  {editingFaq ? "Edit Panduan FAQ" : "Tambah Panduan FAQ"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFaqModalOpen(false);
                  setEditingFaq(null);
                }}
                aria-label="Tutup modal FAQ"
                className="p-1 rounded-md text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#E4DFD3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="faq-category-select"
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
                >
                  Kategori FAQ
                </label>
                <select
                  id="faq-category-select"
                  value={faqCategory}
                  onChange={(e) =>
                    setFaqCategory(e.target.value as FaqItem["category"])
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs font-medium text-[#1C1B18] focus:outline-none focus:border-[#143A3B]"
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
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                  className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-sm text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="faq-answer-input"
                  className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                  className="w-full p-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-sm text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFaqModalOpen(false);
                    setEditingFaq(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-[#CFC8B8] text-xs font-semibold text-[#5F5B52] hover:text-[#1C1B18] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold cursor-pointer"
                >
                  {editingFaq ? "Simpan Perubahan" : "Simpan FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
