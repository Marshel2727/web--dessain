"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  X,
  ArrowRight,
  Clock,
  FileText,
  Archive,
  CheckCircle2,
  Eye,
  LayoutGrid,
  Radar,
} from "lucide-react";
import type { ArchiveItem, ServiceItem } from "@/types/sapa";
import { POPULAR_KEYWORDS, SERVICE_CATEGORIES } from "@/data/services";

export interface HeroSmartSearchProps {
  services: ServiceItem[];
  archives: ArchiveItem[];
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedCategory: string;
  onSelectedCategoryChange: (category: string) => void;
  onApplyService: (serviceId: string) => void;
  onInspectArchive: (archive: ArchiveItem) => void;
  onQuickTrack: (receiptNumber: string) => void;
  onGoToCatalog: () => void;
}

const DIGITIZED_STATUS_STYLES: Record<
  ArchiveItem["digitizedStatus"],
  string
> = {
  "Tersedia Digital":
    "bg-[#E8F0EF] text-[#143A3B] border-[#143A3B]/20",
  "Proses Alih Media":
    "bg-[#F7EDE3] text-[#945421] border-[#B4692D]/25",
  "Akses Terbatas (Fisik)":
    "bg-[#EFECE4] text-[#5F5B52] border-[#CFC8B8]",
};

const SPOTLIGHT_IDS = ["arsip-02", "arsip-01", "arsip-04"] as const;

const ARCHIVE_CATEGORY_FILTERS = [
  "Semua",
  "Foto Sejarah",
  "Manuskrip Kuno",
  "Peta & Kartografi",
  "Arsip Negara",
] as const;

const TRANSFORMATION_STEPS = [
  {
    code: "01 · Syarat & Layanan Jelas",
    text: "Pemohon langsung melihat jenis layanan, estimasi hari kerja, dan berkas wajib sebelum mengunggah surat.",
  },
  {
    code: "02 · Preservasi Lewat Alih Media",
    text: "Naskah kuno dan foto sejarah diakses sebagai salinan digital agar fisik asli terlindungi dari kerusakan.",
  },
  {
    code: "03 · Transparansi 4 Tahap + TTE",
    text: "Progres pemeriksaan arsiparis hingga pembubuhan Tanda Tangan Elektronik terpantau daring lewat nomor resi.",
  },
];

function matchesSearch(haystack: string, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;
  const normalizedHaystack = haystack.toLowerCase();
  if (normalizedHaystack.includes(normalizedQuery)) return true;

  const tokens = normalizedQuery
    .split(/\s+/)
    .filter((token) => token.length >= 3);
  return (
    tokens.length > 0 &&
    tokens.every((token) => normalizedHaystack.includes(token))
  );
}

export function HeroSmartSearch({
  services,
  archives,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectedCategoryChange,
  onApplyService,
  onInspectArchive,
  onQuickTrack,
  onGoToCatalog,
}: HeroSmartSearchProps) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [archiveCategoryFilter, setArchiveCategoryFilter] =
    useState<string>("Semua");
  const [showAllArchives, setShowAllArchives] = useState(false);

  const categories = useMemo(
    () =>
      SERVICE_CATEGORIES.includes("Semua")
        ? SERVICE_CATEGORIES
        : ["Semua", ...SERVICE_CATEGORIES],
    []
  );

  const spotlightArchives = useMemo(() => {
    const picked = SPOTLIGHT_IDS.map((id) =>
      archives.find((item) => item.id === id)
    ).filter((item): item is ArchiveItem => Boolean(item));
    return picked.length === 3 ? picked : archives.slice(0, 3);
  }, [archives]);

  const displayedRow2Archives = useMemo(() => {
    if (archiveCategoryFilter !== "Semua") {
      return archives.filter(
        (item) => item.category === archiveCategoryFilter
      );
    }
    if (showAllArchives) return archives;
    const spotlightSet = new Set(spotlightArchives.map((item) => item.id));
    const nonSpotlight = archives.filter((item) => !spotlightSet.has(item.id));
    return nonSpotlight.length >= 4
      ? nonSpotlight.slice(0, 4)
      : archives.slice(0, 4);
  }, [archives, archiveCategoryFilter, showAllArchives, spotlightArchives]);

  const activeSpotlight =
    spotlightArchives[spotlightIndex] ?? spotlightArchives[0] ?? null;

  const trimmedQuery = searchQuery.trim();
  const hasQuery = trimmedQuery.length > 0;

  const matchedServices = useMemo(() => {
    if (!hasQuery) return [];
    return services.filter((service) => {
      const categoryOk =
        selectedCategory === "Semua" || service.category === selectedCategory;
      if (!categoryOk) return false;

      const haystack = [
        service.code,
        service.name,
        service.category,
        service.shortDescription,
        service.outputFormat,
        ...service.keywords,
        ...service.requirements,
      ].join(" ");
      return matchesSearch(haystack, trimmedQuery);
    });
  }, [hasQuery, services, selectedCategory, trimmedQuery]);

  const matchedArchives = useMemo(() => {
    if (!hasQuery) return [];
    return archives.filter((archive) => {
      const haystack = [
        archive.catalogCode,
        archive.title,
        archive.era,
        archive.category,
        archive.digitizedStatus,
        archive.summary,
        ...archive.keywords,
      ].join(" ");
      return matchesSearch(haystack, trimmedQuery);
    });
  }, [hasQuery, archives, trimmedQuery]);

  const totalMatches = matchedServices.length + matchedArchives.length;

  return (
    <section id="pencarian" className="bg-[#F7F5F0]">
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16 pt-8 pb-10 min-h-[calc(100vh-116px)] flex flex-col justify-between gap-7">
        <div>
          {/* 1. Asymmetric 12-Col Editorial Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#5F5B52] mb-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D]" />
                MEMORI KOLEKTIF BANGSA · LADS
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl xl:text-[46px] 2xl:text-[52px] font-bold text-[#1C1B18] leading-[1.12] tracking-tight">
                Menjaga Memori Kolektif dalam Akses Digital.
              </h1>
            </div>

          <div className="lg:col-span-5">
            <p className="text-sm lg:text-[15px] text-[#5F5B52] leading-relaxed">
              Dari naskah Lontara hingga arsip negara lintas era — SAPA
              Digital menghadirkan salinan alih media autentik dan layanan
              administrasi terpadu agar sejarah tetap terbuka tanpa merusak
              fisik dokumen asli.
            </p>
          </div>
        </div>

        {/* 2. Full-Width Dominant Smart Search Bar */}
        <div className="mt-6">
          <div className="bg-[#FFFFFF] border-2 border-[#143A3B] rounded-md shadow-[0_6px_24px_rgba(20,58,59,0.08)] overflow-hidden">
            <div className="flex flex-col md:flex-row items-stretch">
              <div className="md:w-56 border-b md:border-b-0 md:border-r border-[#E4DFD3] bg-[#EFECE4]/50 px-4 py-3 flex flex-col justify-center">
                <label
                  htmlFor="smart-search-category"
                  className="text-[10px] font-mono uppercase tracking-wider text-[#5F5B52] mb-0.5"
                >
                  Kategori Layanan
                </label>
                <select
                  id="smart-search-category"
                  value={selectedCategory}
                  onChange={(e) => onSelectedCategoryChange(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-[#1C1B18] focus:outline-none cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 flex items-center px-4 py-3.5 gap-3">
                <Search className="w-5 h-5 text-[#143A3B] shrink-0" />
                <input
                  id="smart-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Cari layanan surat, izin riset, restorasi, atau kode/judul arsip sejarah..."
                  aria-label="Pencarian cepat layanan administrasi dan arsip sejarah"
                  className="w-full text-[15px] text-[#1C1B18] placeholder:text-[#5F5B52]/75 bg-transparent focus:outline-none"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange("")}
                    aria-label="Bersihkan pencarian"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    Bersihkan
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onGoToCatalog}
                className="border-t md:border-t-0 md:border-l border-[#E4DFD3] bg-[#143A3B] hover:bg-[#0D2829] px-6 py-3.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
              >
                Lihat Katalog
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 3. Live Search Results Panel */}
            {hasQuery && (
              <div className="border-t border-[#E4DFD3] bg-[#F7F5F0]/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <p className="text-xs font-mono text-[#5F5B52]">
                    Hasil untuk{" "}
                    <span className="font-semibold text-[#1C1B18]">
                      &ldquo;{trimmedQuery}&rdquo;
                    </span>{" "}
                    ·{" "}
                    <span className="font-semibold text-[#143A3B]">
                      {totalMatches}
                    </span>{" "}
                    entri ({matchedServices.length} layanan,{" "}
                    {matchedArchives.length} arsip sejarah)
                  </p>
                  {selectedCategory !== "Semua" && (
                    <button
                      type="button"
                      onClick={() => onSelectedCategoryChange("Semua")}
                      className="text-xs font-medium text-[#B4692D] hover:text-[#945421] underline cursor-pointer"
                    >
                      Tampilkan semua kategori
                    </button>
                  )}
                </div>

                {totalMatches === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-sm p-6 text-center">
                    <p className="text-sm font-medium text-[#1C1B18]">
                      Tidak ada layanan atau koleksi arsip yang cocok dengan
                      &ldquo;{trimmedQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onSearchQueryChange("");
                        onSelectedCategoryChange("Semua");
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-[#CFC8B8] bg-[#EFECE4] hover:bg-[#E4DFD3] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer"
                    >
                      Reset Pencarian
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Layanan Administrasi */}
                    <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-sm p-4">
                      <div className="flex items-center justify-between border-b border-[#E4DFD3] pb-2.5 mb-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#143A3B]" />
                          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#143A3B]">
                            Layanan Administrasi ({matchedServices.length})
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={onGoToCatalog}
                          className="text-xs font-medium text-[#5F5B52] hover:text-[#143A3B] cursor-pointer"
                        >
                          Semua Katalog →
                        </button>
                      </div>

                      {matchedServices.length === 0 ? (
                        <p className="text-xs text-[#5F5B52] py-3">
                          Tidak ada layanan yang cocok pada kategori ini.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#E4DFD3]">
                          {matchedServices.map((service) => (
                            <li
                              key={service.id}
                              className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[11px] font-mono text-[#5F5B52]">
                                    {service.code}
                                  </span>
                                  <span className="text-[11px] px-2 py-0.5 rounded-sm bg-[#EFECE4] text-[#5F5B52] font-medium">
                                    {service.category}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] text-[#143A3B] font-medium">
                                    <Clock className="w-3 h-3" />
                                    {service.estimatedTime}
                                  </span>
                                </div>
                                <p className="text-sm font-semibold text-[#1C1B18] mt-1">
                                  {service.name}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onApplyService(service.id)}
                                className="shrink-0 px-3 py-1.5 rounded-sm bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Ajukan
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Koleksi Arsip Sejarah */}
                    <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-sm p-4">
                      <div className="flex items-center justify-between border-b border-[#E4DFD3] pb-2.5 mb-3">
                        <div className="flex items-center gap-2">
                          <Archive className="w-4 h-4 text-[#B4692D]" />
                          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#B4692D]">
                            Koleksi Arsip Sejarah ({matchedArchives.length})
                          </h2>
                        </div>
                      </div>

                      {matchedArchives.length === 0 ? (
                        <p className="text-xs text-[#5F5B52] py-3">
                          Tidak ada koleksi arsip yang cocok.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#E4DFD3]">
                          {matchedArchives.map((archive) => (
                            <li
                              key={archive.id}
                              className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="w-20 aspect-[4/3] relative shrink-0 overflow-hidden rounded-sm border border-[#E4DFD3] bg-[#EFECE4]">
                                  <Image
                                    src={archive.imageUrl}
                                    alt={archive.imageAlt}
                                    fill
                                    sizes="80px"
                                    className="object-cover object-center"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-mono font-semibold text-[#1C1B18]">
                                      {archive.catalogCode}
                                    </span>
                                    <span className="text-[11px] text-[#5F5B52]">
                                      {archive.era}
                                    </span>
                                    <span
                                      className={`text-[11px] px-2 py-0.5 rounded-sm border font-medium ${
                                        DIGITIZED_STATUS_STYLES[
                                          archive.digitizedStatus
                                        ]
                                      }`}
                                    >
                                      {archive.digitizedStatus}
                                    </span>
                                  </div>
                                  <p className="text-sm font-semibold text-[#1C1B18] mt-1">
                                    {archive.title}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onInspectArchive(archive)}
                                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#B4692D] text-[#B4692D] hover:bg-[#F7EDE3] text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Lihat Arsip
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Popular Keyword Tags */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[#5F5B52] mr-1">
              Kata Kunci Populer:
            </span>
            {POPULAR_KEYWORDS.map((keyword) => {
              const isActive =
                trimmedQuery.toLowerCase() === keyword.toLowerCase();
              return (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => onSearchQueryChange(keyword)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#143A3B] text-white border-[#143A3B]"
                      : "bg-[#FFFFFF] text-[#1C1B18] border-[#CFC8B8] hover:border-[#143A3B] hover:bg-[#E8F0EF]/60"
                  }`}
                >
                  {isActive && <CheckCircle2 className="w-3 h-3" />}
                  {keyword}
                </button>
              );
            })}
          </div>
        </div>
        </div>

        {/* 4. Editorial Bento Grid (when searchQuery is empty) */}
        {!hasQuery && (
          <div className="space-y-5">
            {/* Row 1: Spotlight Card + Transformation & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
              {/* Left: Sorotan Khazanah Bulan Ini */}
              {activeSpotlight && (
                <div className="lg:col-span-7 xl:col-span-8 relative overflow-hidden rounded-md bg-[#143A3B] text-[#F7F5F0] border border-[#0D2829] p-6 lg:p-7 flex flex-col justify-between shadow-[0_4px_18px_rgba(20,58,59,0.12)]">
                  {/* Subtle Geometric Archival SVG Line-Art Motif */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 220"
                    className="pointer-events-none absolute -right-8 -top-8 w-56 h-56 text-[#F7EDE3] opacity-[0.08]"
                    fill="none"
                  >
                    <circle
                      cx="110"
                      cy="110"
                      r="96"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r="72"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r="44"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <path
                      d="M110 14V206M14 110H206M42 42L178 178M178 42L42 178"
                      stroke="currentColor"
                      strokeWidth="0.75"
                    />
                  </svg>

                  <div className="relative z-10">
                    {/* Header + 01 / 02 / 03 Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F7F5F0]/15">
                      <span className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#F7EDE3]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D]" />
                        SOROTAN KHAZANAH BULAN INI
                      </span>

                      <div
                        className="inline-flex items-center gap-1.5"
                        role="tablist"
                        aria-label="Pilih sorotan khazanah arsip"
                      >
                        {spotlightArchives.map((item, idx) => {
                          const numLabel = String(idx + 1).padStart(2, "0");
                          const isSelected = idx === spotlightIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => setSpotlightIndex(idx)}
                              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#B4692D] text-white border-[#B4692D]"
                                  : "bg-[#0D2829]/60 text-[#F7F5F0]/75 border-[#F7F5F0]/20 hover:border-[#F7F5F0]/45 hover:text-white"
                              }`}
                            >
                              {numLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Side-by-side Metadata & Archival Specimen Preview */}
                    <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      <div className="md:col-span-7">
                        {/* Metadata Badges */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-sm bg-[#0D2829] border border-[#F7F5F0]/20 text-[#F7EDE3]">
                            {activeSpotlight.catalogCode}
                          </span>
                          <span className="text-xs text-[#F7F5F0]/80">
                            {activeSpotlight.era}
                          </span>
                          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-sm bg-[#F7EDE3]/15 border border-[#B4692D]/60 text-[#F7EDE3]">
                            {activeSpotlight.digitizedStatus}
                          </span>
                        </div>

                        {/* Featured Archive Title & Summary */}
                        <h2 className="mt-3.5 font-serif text-2xl lg:text-[26px] font-bold text-[#F7F5F0] leading-snug">
                          {activeSpotlight.title}
                        </h2>
                        <p className="mt-2.5 text-sm text-[#F7F5F0]/85 leading-relaxed">
                          {activeSpotlight.summary}
                        </p>

                        {/* Condition Note */}
                        <div className="mt-4 border-l-2 border-[#B4692D] pl-3.5 py-0.5">
                          <p className="text-[11px] font-mono uppercase tracking-wider text-[#F7EDE3]/70">
                            Kondisi &amp; Preservasi ·{" "}
                            {activeSpotlight.category}
                          </p>
                          <p className="text-xs text-[#F7F5F0]/90 mt-0.5">
                            {activeSpotlight.condition}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-5">
                        <button
                          type="button"
                          onClick={() => onInspectArchive(activeSpotlight)}
                          aria-label={`Pratinjau ${activeSpotlight.title}`}
                          className="group w-full text-left cursor-pointer focus:outline-none"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#F7F5F0]/20 bg-[#0D2829] shadow-inner">
                            <Image
                              src={activeSpotlight.imageUrl}
                              alt={activeSpotlight.imageAlt}
                              fill
                              sizes="(max-width: 1024px) 100vw, 480px"
                              className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-sm bg-[#0D2829]/85 border border-[#F7F5F0]/20 px-2 py-0.5 text-[10px] font-mono text-[#F7F5F0] opacity-90 group-hover:opacity-100">
                              <Eye className="w-3 h-3" />
                              Lihat Utuh
                            </span>
                          </div>
                          <p className="mt-1.5 text-[10px] leading-snug text-[#F7F5F0]/70 line-clamp-2">
                            {activeSpotlight.sourceCredit}
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Spotlight Actions */}
                  <div className="relative z-10 mt-6 pt-4 border-t border-[#F7F5F0]/15 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onInspectArchive(activeSpotlight)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#F7F5F0] hover:bg-white text-[#143A3B] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Pratinjau Arsip
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyService(activeSpotlight.relatedServiceId)
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#B4692D] hover:bg-[#945421] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Ajukan Salinan
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Right Cols: Alur Transformasi + 2-Col Quick Actions */}
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
                {/* Top Card: Alur Transformasi Layanan LADS */}
                <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-md p-5 shadow-[0_1px_4px_rgba(28,27,24,0.03)]">
                  <div className="flex items-center justify-between border-b border-[#E4DFD3] pb-3 mb-3.5">
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#B4692D]">
                      Alur Transformasi Layanan LADS
                    </h2>
                    <span className="text-[11px] font-mono text-[#5F5B52]">
                      Tanpa Loket Fisik
                    </span>
                  </div>

                  <div className="space-y-3">
                    {TRANSFORMATION_STEPS.map((step) => (
                      <div
                        key={step.code}
                        className="pb-3 last:pb-0 border-b last:border-b-0 border-[#E4DFD3]"
                      >
                        <p className="font-mono text-xs font-bold text-[#143A3B]">
                          {step.code}
                        </p>
                        <p className="text-xs text-[#5F5B52] mt-1 leading-relaxed">
                          {step.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom 2-Col Quick Actions */}
                <div className="grid grid-cols-2 gap-4 flex-1">
                  <button
                    type="button"
                    onClick={onGoToCatalog}
                    className="group text-left bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#143A3B] rounded-md p-4 flex flex-col justify-between transition-all shadow-[0_1px_4px_rgba(28,27,24,0.03)] hover:shadow-[0_6px_18px_rgba(20,58,59,0.07)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full mb-3">
                      <span className="w-8 h-8 rounded-sm bg-[#E8F0EF] text-[#143A3B] flex items-center justify-center">
                        <LayoutGrid className="w-4 h-4" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#5F5B52] group-hover:text-[#143A3B] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#1C1B18]">
                        Katalog Layanan
                      </h3>
                      <p className="text-xs text-[#5F5B52] mt-1">
                        {services.length} layanan daring · 1–5 hari kerja
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onQuickTrack("LADS-2026-0891")}
                    className="group text-left bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#B4692D] rounded-md p-4 flex flex-col justify-between transition-all shadow-[0_1px_4px_rgba(28,27,24,0.03)] hover:shadow-[0_6px_18px_rgba(180,105,45,0.08)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full mb-3 gap-1">
                      <span className="w-8 h-8 rounded-sm bg-[#F7EDE3] text-[#B4692D] flex items-center justify-center shrink-0">
                        <Radar className="w-4 h-4" />
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-[#945421] bg-[#F7EDE3] border border-[#B4692D]/20 px-2 py-0.5 rounded-sm truncate">
                        LADS-2026-0891
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#1C1B18]">
                        Lacak Resi Cepat
                      </h3>
                      <p className="text-xs text-[#5F5B52] mt-1">
                        Tahap 3 · Alih Media &amp; TTE
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Khazanah Terdigitalisasi Pilihan */}
            <div className="pt-1">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h2 className="font-serif text-xl font-bold text-[#1C1B18]">
                  Khazanah Terdigitalisasi Siap Telusur
                </h2>
                <div className="flex items-center gap-3">
                  {archiveCategoryFilter === "Semua" && archives.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllArchives((prev) => !prev)}
                      className="px-3 py-1 rounded-sm border border-[#CFC8B8] bg-[#FFFFFF] hover:border-[#143A3B] text-xs font-semibold text-[#143A3B] transition-colors cursor-pointer"
                    >
                      {showAllArchives
                        ? "Tampilkan Ringkas"
                        : `Tampilkan Semua (${archives.length})`}
                    </button>
                  )}
                  <Link
                    href="/unduhan"
                    className="text-xs font-semibold text-[#143A3B] hover:text-[#B4692D] transition-colors"
                  >
                    Unduhan Template &amp; FAQ →
                  </Link>
                </div>
              </div>

              {/* Category Filter Pill Bar */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {ARCHIVE_CATEGORY_FILTERS.map((cat) => {
                  const isActive = archiveCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setArchiveCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#143A3B] text-white border-[#143A3B]"
                          : "bg-[#FFFFFF] text-[#5F5B52] border-[#E4DFD3] hover:border-[#143A3B] hover:text-[#1C1B18]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
                {displayedRow2Archives.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onInspectArchive(item)}
                    className="group text-left bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#143A3B] rounded-md overflow-hidden transition-all shadow-[0_1px_4px_rgba(28,27,24,0.03)] hover:shadow-[0_6px_18px_rgba(20,58,59,0.07)] flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[4/3] relative w-full overflow-hidden border-b border-[#E4DFD3] bg-[#EFECE4]">
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between w-full">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[11px] font-semibold text-[#1C1B18]">
                            {item.catalogCode}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-sm border font-medium ${
                              DIGITIZED_STATUS_STYLES[item.digitizedStatus]
                            }`}
                          >
                            {item.digitizedStatus}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5F5B52]">
                          {item.era} · {item.category}
                        </p>
                        <h3 className="font-serif text-base font-bold text-[#1C1B18] group-hover:text-[#143A3B] transition-colors mt-1 leading-snug line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#5F5B52] mt-1.5 line-clamp-1">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
