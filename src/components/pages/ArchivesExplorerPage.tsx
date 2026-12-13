"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useSapa } from "@/context/SapaContext";
import { getArchiveImageDimensions } from "@/data/archives";
import type { ArchiveItem } from "@/types/sapa";
import { HeritageIcon } from "@/components/ui/HeritageIcons";

type CategoryFilter = "Semua" | ArchiveItem["category"];
type StatusFilter = "Semua Status" | ArchiveItem["digitizedStatus"];
type SortOption = "curated" | "era-asc" | "era-desc" | "title-asc";

const ARCHIVE_CATEGORIES: CategoryFilter[] = [
  "Semua",
  "Manuskrip Kuno",
  "Foto Sejarah",
  "Peta & Kartografi",
  "Arsip Negara",
  "Dokumen Autentik",
];

const STATUS_OPTIONS: StatusFilter[] = [
  "Semua Status",
  "Tersedia Digital",
  "Proses Alih Media",
  "Akses Terbatas (Fisik)",
];

const ARCHIVE_STOPWORDS = new Set([
  "salinan",
  "arsip",
  "izin",
  "layanan",
  "permohonan",
  "peminjaman",
  "konsultasi",
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getStatusLabel(status: ArchiveItem["digitizedStatus"]): string {
  switch (status) {
    case "Tersedia Digital":
      return "Tersedia digital";
    case "Akses Terbatas (Fisik)":
      return "Akses ruang baca";
    case "Proses Alih Media":
      return "Dalam restorasi";
  }
}

function extractEraYear(archive: ArchiveItem): number {
  const eraMatch = archive.era.match(/\b(1\d{3}|20\d{2})\b/);
  if (eraMatch) return Number(eraMatch[1]);

  const codeMatch = archive.catalogCode.match(/[-/](\d{4})[-/]/);
  if (codeMatch) return Number(codeMatch[1]);

  if (/abad\s*(v|5)\b/i.test(archive.era)) return 450;
  if (/abad\s*(xiv|14)\b/i.test(archive.era)) return 1350;
  if (/abad\s*(xviii|18)\b/i.test(archive.era)) return 1750;
  if (/abad\s*(xix|19)\b/i.test(archive.era)) return 1850;
  if (/abad\s*(xx|20)\b/i.test(archive.era)) return 1950;
  return 9999;
}

function parseCategoryParam(raw: string | null): CategoryFilter {
  if (!raw) return "Semua";
  const found = ARCHIVE_CATEGORIES.find(
    (cat) => normalizeText(cat) === normalizeText(raw)
  );
  return found ?? "Semua";
}

export function ArchivesExplorerPage() {
  const { archives, inspectArchive, openSubmission } = useSapa();
  const searchParams = useSearchParams();

  const paramCategory = searchParams.get("kategori");
  const paramQuery = searchParams.get("q") ?? "";
  const paramKey = `${paramCategory ?? ""}|${paramQuery}`;

  const [lastParamKey, setLastParamKey] = useState(paramKey);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(() =>
    parseCategoryParam(paramCategory)
  );
  const [searchQuery, setSearchQuery] = useState(paramQuery);
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>("Semua Status");
  const [sortBy, setSortBy] = useState<SortOption>("curated");

  if (paramKey !== lastParamKey) {
    setLastParamKey(paramKey);
    setSelectedCategory(parseCategoryParam(paramCategory));
    setSearchQuery(paramQuery);
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      Semua: archives.length,
      "Manuskrip Kuno": 0,
      "Foto Sejarah": 0,
      "Peta & Kartografi": 0,
      "Arsip Negara": 0,
      "Dokumen Autentik": 0,
    };
    for (const item of archives) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [archives]);

  const filteredArchives = useMemo(() => {
    const qNorm = normalizeText(searchQuery);
    const words = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
    const specificWords = words.filter(
      (w) => w.length > 1 && !ARCHIVE_STOPWORDS.has(w)
    );

    const matched = archives.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedStatus !== "Semua Status" &&
        item.digitizedStatus !== selectedStatus
      ) {
        return false;
      }
      if (!words.length) return true;

      const hay = normalizeText(
        [
          item.title,
          item.catalogCode,
          item.era,
          item.category,
          item.originLocation ?? "",
          item.summary,
          item.keywords.join(" "),
        ].join(" ")
      );
      if (specificWords.length > 0) {
        return specificWords.every((w) => hay.includes(w));
      }
      return words.every((w) => hay.includes(w));
    });

    if (sortBy === "curated") return matched;

    const sorted = [...matched];
    if (sortBy === "era-asc") {
      sorted.sort((a, b) => extractEraYear(a) - extractEraYear(b));
    } else if (sortBy === "era-desc") {
      sorted.sort((a, b) => extractEraYear(b) - extractEraYear(a));
    } else if (sortBy === "title-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, "id"));
    }
    return sorted;
  }, [archives, searchQuery, selectedCategory, selectedStatus, sortBy]);

  const isFiltered =
    selectedCategory !== "Semua" ||
    selectedStatus !== "Semua Status" ||
    searchQuery.trim().length > 0 ||
    sortBy !== "curated";

  const resetFilters = () => {
    setSelectedCategory("Semua");
    setSelectedStatus("Semua Status");
    setSearchQuery("");
    setSortBy("curated");
  };

  return (
    <section
      className="subpage f-sand"
      aria-labelledby="arsip-page-title"
    >
      <div className="container">
        <header className="subpage-header">
          <nav className="subpage-crumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Galeri Arsip</span>
          </nav>
          <h1 id="arsip-page-title">Koleksi Arsip Sejarah</h1>
          <p className="subpage-desc">
            Telusuri koleksi manuskrip, foto sejarah, peta, dan dokumen arsip
            yang telah dikurasi untuk akses publik dan riset.
          </p>
        </header>

          <div className="explorer-toolbar">
            <div className="explorer-search-row">
              <HeritageIcon id="i-search" className="icon" />
              <label htmlFor="archive-explorer-search" className="sr-only">
                Cari judul, kode katalog, era, atau lokasi asal arsip
              </label>
              <input
                id="archive-explorer-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul arsip, kode LADS, era, atau asal daerah…"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label="Hapus kata kunci"
                  onClick={() => setSearchQuery("")}
                >
                  <HeritageIcon id="i-x" className="icon" />
                </button>
              )}
            </div>

            <div className="chips" role="group" aria-label="Filter kategori arsip">
              {ARCHIVE_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    className="chip"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                  >
                    <span>{category}</span>
                    <span className="chip-count">
                      {categoryCounts[category]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="explorer-controls">
              <div className="explorer-selects">
                <label htmlFor="archive-status-filter" className="sr-only">
                  Filter status digitalisasi
                </label>
                <select
                  id="archive-status-filter"
                  value={selectedStatus}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value as StatusFilter)
                  }
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <label htmlFor="archive-sort-select" className="sr-only">
                  Urutkan koleksi
                </label>
                <select
                  id="archive-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="curated">Kurasi Utama</option>
                  <option value="era-asc">Era Terlama</option>
                  <option value="era-desc">Era Terbaru</option>
                  <option value="title-asc">Judul A–Z</option>
                </select>
              </div>

              <div className="explorer-meta">
                <span>
                  Menampilkan <strong>{filteredArchives.length}</strong> dari{" "}
                  <strong>{archives.length}</strong> koleksi
                </span>
                {isFiltered && (
                  <button
                    type="button"
                    className="explorer-reset"
                    onClick={resetFilters}
                  >
                    Reset filter
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredArchives.length === 0 ? (
            <div className="explorer-empty">
              <HeritageIcon id="i-archive" className="icon" />
              <h3>Koleksi arsip tidak ditemukan</h3>
              <p>
                Tidak ada arsip yang sesuai dengan filter atau kata kunci saat
                ini. Coba bersihkan filter atau ajukan permintaan penelusuran
                khusus ke arsiparis.
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  justifyContent: "center",
                  marginTop: 6,
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={resetFilters}
                >
                  Tampilkan Semua Koleksi
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => openSubmission("izin-penelitian-riset")}
                >
                  Konsultasi Penelusuran Arsip
                </button>
              </div>
            </div>
          ) : (
            <ul className="gallery" id="explorer-gallery">
              {filteredArchives.map((archive) => {
                const statusLabel = getStatusLabel(archive.digitizedStatus);
                const dims = getArchiveImageDimensions(archive.imageUrl);
                return (
                  <li key={archive.id} className="g-item">
                    <button
                      type="button"
                      className="g-open"
                      aria-label={`Lihat ${archive.title}`}
                      onClick={() => inspectArchive(archive)}
                    >
                      <span className="g-mat">
                        <Image
                          src={archive.imageUrl}
                          alt={archive.imageAlt}
                          width={dims.width}
                          height={dims.height}
                          sizes="(max-width: 720px) 100vw, (max-width: 1000px) 50vw, 380px"
                          style={{ width: "100%", height: "auto" }}
                        />
                      </span>
                      <span className="g-label">
                        <span className="g-type mono">
                          {archive.category} · {archive.era}
                        </span>
                        <span className="g-title">{archive.title}</span>
                        <span className="g-status-pill">{statusLabel}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
  );
}
