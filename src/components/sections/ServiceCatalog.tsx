"use client";

import { useMemo } from "react";
import Image from "next/image";
import {
  FileText,
  BookOpen,
  ShieldCheck,
  Building,
  Stamp,
  ScanLine,
  Clock,
  ArrowRight,
  RotateCcw,
  Check,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { ServiceItem } from "@/types/sapa";
import { SERVICE_CATEGORIES } from "@/data/services";

export interface ServiceCatalogProps {
  services: ServiceItem[];
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedCategory: string;
  onSelectedCategoryChange: (category: string) => void;
  onResetFilters: () => void;
  onApplyService: (serviceId: string) => void;
}

function renderServiceIcon(iconName: ServiceItem["iconName"]) {
  const cls = "w-4 h-4 text-[#143A3B]";
  switch (iconName) {
    case "file-text":
      return <FileText className={cls} />;
    case "book-open":
      return <BookOpen className={cls} />;
    case "shield-check":
      return <ShieldCheck className={cls} />;
    case "building":
      return <Building className={cls} />;
    case "stamp":
      return <Stamp className={cls} />;
    case "scan-line":
      return <ScanLine className={cls} />;
  }
}

function matchesCatalogQuery(service: ServiceItem, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const haystack = [
    service.code,
    service.name,
    service.category,
    service.shortDescription,
    service.outputFormat,
    ...service.keywords,
    ...service.requirements,
  ]
    .join(" ")
    .toLowerCase();

  if (haystack.includes(normalizedQuery)) return true;

  const tokens = normalizedQuery
    .split(/\s+/)
    .filter((token) => token.length >= 3);
  return (
    tokens.length > 0 && tokens.every((token) => haystack.includes(token))
  );
}

export function ServiceCatalog({
  services,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectedCategoryChange,
  onResetFilters,
  onApplyService,
}: ServiceCatalogProps) {
  const categories = useMemo(
    () =>
      SERVICE_CATEGORIES.includes("Semua")
        ? SERVICE_CATEGORIES
        : ["Semua", ...SERVICE_CATEGORIES],
    []
  );

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const categoryMatch =
        selectedCategory === "Semua" || service.category === selectedCategory;
      if (!categoryMatch) return false;
      return matchesCatalogQuery(service, searchQuery);
    });
  }, [services, selectedCategory, searchQuery]);

  const isFiltered =
    selectedCategory !== "Semua" || searchQuery.trim().length > 0;

  return (
    <section
      id="katalog"
      className="bg-[#F7F5F0] py-6 lg:py-7 min-h-[calc(100vh-116px)]"
    >
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {/* Compact Header + Inline Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1B18] tracking-tight">
              Katalog Layanan
            </h1>
            <span className="text-xs font-mono text-[#5F5B52] bg-[#FFFFFF] border border-[#E4DFD3] px-2.5 py-1 rounded-sm">
              Menampilkan{" "}
              <strong className="text-[#1C1B18]">
                {filteredServices.length}
              </strong>{" "}
              dari{" "}
              <strong className="text-[#1C1B18]">{services.length}</strong>{" "}
              layanan
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-72 lg:w-80">
              <Search className="w-4 h-4 text-[#5F5B52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Cari layanan (misal: Peminjaman Aula)..."
                aria-label="Cari di katalog layanan"
                className="w-full h-9 pl-9 pr-8 rounded-sm bg-[#FFFFFF] border border-[#CFC8B8] text-xs text-[#1C1B18] placeholder:text-[#5F5B52]/75 focus:outline-none focus:border-[#143A3B]"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange("")}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5F5B52] hover:text-[#1C1B18] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-sm border border-[#CFC8B8] bg-[#EFECE4] hover:bg-[#E4DFD3] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectedCategoryChange(category)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#143A3B] text-white border-[#143A3B]"
                    : "bg-[#FFFFFF] text-[#5F5B52] border-[#E4DFD3] hover:border-[#143A3B] hover:text-[#1C1B18]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Service Cards Grid or Empty State */}
        {filteredServices.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#CFC8B8] rounded-md p-10 text-center max-w-lg mx-auto">
            <div className="w-11 h-11 rounded-sm bg-[#EFECE4] border border-[#E4DFD3] flex items-center justify-center mx-auto mb-3">
              <SearchX className="w-5 h-5 text-[#5F5B52]" />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#1C1B18]">
              Layanan Tidak Ditemukan
            </h2>
            <p className="text-sm text-[#5F5B52] mt-1.5">
              Tidak ada layanan yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
            {filteredServices.map((service) => {
              const previewReqs = service.requirements.slice(0, 2);

              return (
                <article
                  key={service.id}
                  className="group bg-[#FFFFFF] border border-[#E4DFD3] hover:border-[#CFC8B8] rounded-md overflow-hidden flex flex-col transition-all shadow-[0_1px_4px_rgba(28,27,24,0.03)] hover:shadow-[0_8px_22px_rgba(20,58,59,0.07)]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#E4DFD3] bg-[#EFECE4]">
                    <Image
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#1C1B18]/30 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#FFFFFF]/95 backdrop-blur-xs text-[#143A3B] border border-[#E4DFD3] text-[11px] font-semibold">
                        {renderServiceIcon(service.iconName)}
                        {service.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-sm bg-[#1C1B18]/80 text-[#F7F5F0] text-[10px] font-mono font-medium">
                        {service.code}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Title & Short Description */}
                      <h2 className="font-serif text-[17px] font-bold text-[#1C1B18] leading-snug">
                        {service.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#5F5B52] leading-relaxed line-clamp-2">
                        {service.shortDescription}
                      </p>

                      {/* Compact 2-item Syarat List */}
                      <ul className="mt-2.5 pt-2.5 border-t border-[#E4DFD3] space-y-1">
                        {previewReqs.map((req) => (
                          <li
                            key={req}
                            className="flex items-start gap-1.5 text-[11px] text-[#1C1B18]/85"
                          >
                            <Check className="w-3.5 h-3.5 text-[#143A3B] shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Card Footer: SLA & Ajukan Button */}
                    <div className="mt-3 pt-2.5 border-t border-[#E4DFD3] flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#F7EDE3] border border-[#B4692D]/20 text-[#945421] text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {service.estimatedTime}
                      </div>

                      <button
                        type="button"
                        onClick={() => onApplyService(service.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Ajukan
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
