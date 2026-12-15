"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ArchiveItem, ServiceItem } from "@/types/sapa";
import {
  HeritageIcon,
  serviceIconToHeritageId,
  type HeritageIconId,
} from "@/components/ui/HeritageIcons";

export interface HeroSmartSearchProps {
  services: ServiceItem[];
  archives: ArchiveItem[];
  onSelectService: (serviceId: string) => void;
  onInspectArchive: (archive: ArchiveItem) => void;
  onApplyService: (serviceId: string, note?: string) => void;
}

const POPULAR_QUERIES = [
  "Salinan Arsip Foto",
  "Izin Riset",
  "Restorasi",
  "Peminjaman Aula",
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

interface DeskSlotConfig {
  key: string;
  tab: string;
  colorClass: string;
  searchTerm: string;
  preferredId: string;
  categories: ArchiveItem["category"][];
}

const DESK_SLOTS: DeskSlotConfig[] = [
  {
    key: "manuskrip",
    tab: "Manuskrip",
    colorClass: "p-brass",
    searchTerm: "manuskrip",
    preferredId: "arsip-23",
    categories: ["Manuskrip Kuno"],
  },
  {
    key: "foto",
    tab: "Foto",
    colorClass: "p-sand",
    searchTerm: "foto",
    preferredId: "arsip-01",
    categories: ["Foto Sejarah"],
  },
  {
    key: "peta",
    tab: "Peta",
    colorClass: "p-sage",
    searchTerm: "peta",
    preferredId: "arsip-03",
    categories: ["Peta & Kartografi"],
  },
  {
    key: "dokumen",
    tab: "Dokumen",
    colorClass: "p-ink",
    searchTerm: "dokumen",
    preferredId: "arsip-26",
    categories: ["Arsip Negara", "Dokumen Autentik"],
  },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function matchService(service: ServiceItem, query: string): boolean {
  const qNorm = normalizeText(query);
  if (!qNorm) return true;
  const hay = normalizeText(
    [
      service.name,
      service.category,
      service.keywords.join(" "),
      service.shortDescription,
      service.code,
    ].join(" ")
  );
  return qNorm.split(/\s+/).every((word) => hay.includes(word));
}

function getArchiveStatusMeta(status: ArchiveItem["digitizedStatus"]): {
  badgeClass: string;
  badgeLabel: string;
} {
  switch (status) {
    case "Tersedia Digital":
      return { badgeClass: "badge-digital", badgeLabel: "Tersedia digital" };
    case "Akses Terbatas (Fisik)":
      return {
        badgeClass: "badge-ruang-baca",
        badgeLabel: "Akses ruang baca",
      };
    case "Proses Alih Media":
      return {
        badgeClass: "badge-restorasi",
        badgeLabel: "Dalam restorasi",
      };
  }
}

function getContextualCtaLabel(archive: ArchiveItem): string {
  if (archive.relatedServiceId.includes("riset")) return "Ajukan izin riset";
  if (archive.relatedServiceId.includes("restorasi")) {
    return "Konsultasi restorasi";
  }
  if (archive.relatedServiceId.includes("validasi")) return "Validasi arsip";
  return "Minta salinan";
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const words = normalizeText(query)
    .split(/\s+/)
    .filter((w) => w.length > 1);
  if (!words.length) return text;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? <mark key={idx}>{part}</mark> : part
  );
}

type SearchOption =
  | { type: "service"; service: ServiceItem }
  | { type: "archive"; archive: ArchiveItem };

export function HeroSmartSearch({
  services,
  archives,
  onSelectService,
  onInspectArchive,
  onApplyService,
}: HeroSmartSearchProps) {
  const [deskActive, setDeskActive] = useState(0);
  const [tilt, setTilt] = useState<{ rx: string; ry: string } | null>(null);
  const [isTilting, setIsTilting] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const [selectedCat, setSelectedCat] = useState("all");
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setCanHover(hoverMq.matches);
      setReduceMotion(motionMq.matches);
    };
    sync();
    hoverMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    return () => {
      hoverMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
    };
  }, []);

  const deskItems = useMemo(() => {
    if (!archives.length) return [];
    const usedIds = new Set<string>();
    return DESK_SLOTS.map((slot, index) => {
      const match =
        archives.find(
          (a) => a.id === slot.preferredId && !usedIds.has(a.id)
        ) ??
        archives.find(
          (a) => slot.categories.includes(a.category) && !usedIds.has(a.id)
        ) ??
        archives.find((a) => !usedIds.has(a.id)) ??
        archives[index % archives.length];
      usedIds.add(match.id);
      return { slot, archive: match };
    });
  }, [archives]);

  const serviceCategories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category))),
    [services]
  );

  const serviceCategoryById = useMemo(() => {
    const map = new Map<string, ServiceItem["category"]>();
    services.forEach((s) => map.set(s.id, s.category));
    return map;
  }, [services]);

  const trimmedQuery = query.trim();
  const hasActiveSearch = trimmedQuery.length > 0 || selectedCat !== "all";

  const { matchedServices, matchedArchives, options } = useMemo(() => {
    if (!hasActiveSearch) {
      return {
        matchedServices: [] as ServiceItem[],
        matchedArchives: [] as ArchiveItem[],
        options: [] as SearchOption[],
      };
    }

    const inCategory = (cat: ServiceItem["category"] | undefined) =>
      selectedCat === "all" || cat === selectedCat;

    const svcMatches = trimmedQuery
      ? services.filter(
          (s) => inCategory(s.category) && matchService(s, trimmedQuery)
        )
      : services.filter((s) => inCategory(s.category));

    let arcMatches: ArchiveItem[];
    if (trimmedQuery) {
      const qNorm = normalizeText(trimmedQuery);
      const words = qNorm.split(/\s+/).filter(Boolean);
      const specificWords = words.filter(
        (w) => w.length > 1 && !ARCHIVE_STOPWORDS.has(w)
      );

      arcMatches = archives
        .filter((a) => {
          if (!inCategory(serviceCategoryById.get(a.relatedServiceId))) {
            return false;
          }
          const hay = normalizeText(
            [
              a.title,
              a.category,
              a.era,
              a.catalogCode,
              a.keywords.join(" "),
            ].join(" ")
          );
          if (specificWords.length > 0) {
            return specificWords.every((w) => hay.includes(w));
          }
          return words.every(
            (w) => (words.length === 1 || w.length > 1) && hay.includes(w)
          );
        })
        .slice(0, 5);
    } else {
      arcMatches = archives
        .filter((a) => inCategory(serviceCategoryById.get(a.relatedServiceId)))
        .slice(0, 5);
    }

    const builtOptions: SearchOption[] = [
      ...svcMatches.map((service) => ({ type: "service" as const, service })),
      ...arcMatches.map((archive) => ({ type: "archive" as const, archive })),
    ];

    return {
      matchedServices: svcMatches,
      matchedArchives: arcMatches,
      options: builtOptions,
    };
  }, [
    archives,
    hasActiveSearch,
    selectedCat,
    serviceCategoryById,
    services,
    trimmedQuery,
  ]);

  const servicesHref = useMemo(() => {
    const params = new URLSearchParams();
    if (trimmedQuery) params.set("q", trimmedQuery);
    if (selectedCat !== "all") params.set("kategori", selectedCat);
    const qs = params.toString();
    return qs ? `/layanan?${qs}` : "/layanan";
  }, [selectedCat, trimmedQuery]);

  const archivesHref = useMemo(() => {
    const params = new URLSearchParams();
    if (trimmedQuery) params.set("q", trimmedQuery);
    const qs = params.toString();
    return qs ? `/arsip?${qs}` : "/arsip";
  }, [trimmedQuery]);

  // Global "/" keyboard shortcut and click-outside dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest &&
        target.closest("input, textarea, select, [contenteditable]")
      ) {
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      const input = searchInputRef.current;
      if (!input) return;
      input.focus({ preventScroll: true });
      input.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    };

    const handleDocClick = (e: MouseEvent) => {
      const container = searchContainerRef.current;
      if (container && !container.contains(e.target as Node)) {
        setDropdownOpen(false);
        setActiveIdx(-1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleDocClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleDocClick);
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (activeIdx < 0) return;
    document.getElementById(`opt-${activeIdx}`)?.scrollIntoView({
      block: "nearest",
    });
  }, [activeIdx]);

  const selectDesk = (idx: number, focusTab = false) => {
    setDeskActive(idx);
    setTilt(null);
    setIsTilting(false);
    if (focusTab) {
      if (mobileTabRefs.current[idx]?.offsetParent !== null) {
        mobileTabRefs.current[idx]?.focus();
      } else {
        tabRefs.current[idx]?.focus();
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const count = deskItems.length;
    if (!count) return;
    const keyMap: Record<string, number> = {
      ArrowRight: (deskActive + 1) % count,
      ArrowLeft: (deskActive - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (e.key in keyMap) {
      e.preventDefault();
      selectDesk(keyMap[e.key], true);
    }
  };

  const handleCardPointerMove = (
    e: React.PointerEvent<HTMLElement>,
    pos: number
  ) => {
    if (!canHover || reduceMotion || pos !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setIsTilting(true);
    setTilt({
      rx: `${(-y * 6).toFixed(2)}deg`,
      ry: `${(x * 8).toFixed(2)}deg`,
    });
  };

  const clearTilt = () => {
    setIsTilting(false);
    setTilt(null);
  };

  const handleSearchSimilar = (term: string) => {
    setSelectedCat("all");
    setQuery(term);
    setDropdownOpen(true);
    setActiveIdx(-1);
    searchInputRef.current?.focus();
  };

  const chooseOption = (idx: number) => {
    const opt = options[idx];
    if (!opt) return;
    setDropdownOpen(false);
    setActiveIdx(-1);
    if (opt.type === "service") {
      onSelectService(opt.service.id);
    } else {
      onInspectArchive(opt.archive);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (options.length) {
        setActiveIdx((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (options.length) {
        setActiveIdx((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDropdownOpen(false);
      setActiveIdx(-1);
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      chooseOption(activeIdx);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasActiveSearch) {
      searchInputRef.current?.focus();
      return;
    }
    if (matchedServices.length > 0) {
      setDropdownOpen(false);
      setActiveIdx(-1);
      onSelectService(matchedServices[0].id);
      return;
    }
    if (matchedArchives.length > 0) {
      setDropdownOpen(false);
      setActiveIdx(-1);
      onInspectArchive(matchedArchives[0]);
      return;
    }
    setDropdownOpen(true);
    setActiveIdx(-1);
  };

  const archiveOffset = matchedServices.length;

  return (
    <section className="hero" id="beranda">
      <div className="hero-bg" aria-hidden="true">
        <Image
          src="/assets/heritage/hero-bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hero-bg-img"
        />
        <span className="hero-bg-scrim" />
      </div>
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">
            Portal Layanan Administrasi &amp; Kearsipan Terpadu LADS
          </p>
          <h1>
            Jejak sejarah,
            <br />
            <em>dilayani secara digital.</em>
          </h1>
          <p className="lead">
            Cari layanan, ajukan permohonan, dan pantau status dokumen Anda dari
            satu portal. Tanpa antre di loket, tanpa menyentuh naskah aslinya.
          </p>
          <p className="hero-note">
            Klik tab map pada tumpukan arsip untuk menariknya ke depan.
          </p>
        </div>

        <div
          className="hero-visual"
          role="group"
          aria-label="Arsip pilihan di meja arsiparis"
        >
          <div
            className="desk-tabs-mobile"
            role="tablist"
            aria-label="Pilih kategori arsip unggulan"
          >
            {deskItems.map(({ slot }, i) => {
              const isFront = i === deskActive;
              return (
                <button
                  key={slot.key}
                  ref={(el) => {
                    mobileTabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`desk-mtab-${i}`}
                  className={`desk-mtab ${slot.colorClass}${isFront ? " is-active" : ""}`}
                  aria-selected={isFront}
                  aria-controls={`desk-card-${i}`}
                  onClick={() => selectDesk(i)}
                  onKeyDown={handleTabKeyDown}
                >
                  {slot.tab}
                </button>
              );
            })}
          </div>

          <div
            className="desk-pile"
            id="desk-pile"
            onPointerLeave={clearTilt}
          >
            {deskItems.map(({ slot, archive }, i) => {
              const count = deskItems.length;
              const pos = (i - deskActive + count) % count;
              const isFront = pos === 0;
              const statusMeta = getArchiveStatusMeta(archive.digitizedStatus);
              const ctaLabel = getContextualCtaLabel(archive);

              const cardStyle: React.CSSProperties & Record<string, string | number> = {
                "--tab-i": i,
              };
              if (isFront && tilt) {
                cardStyle["--rx"] = tilt.rx;
                cardStyle["--ry"] = tilt.ry;
              }

              return (
                <article
                  key={slot.key}
                  className={`pile-card ${slot.colorClass}${isFront && isTilting ? " is-tilting" : ""}`}
                  id={`desk-card-${i}`}
                  aria-labelledby={`desk-tab-${i}`}
                  data-desk={i}
                  data-pos={pos}
                  style={cardStyle}
                  onClick={() => {
                    if (!isFront) selectDesk(i);
                  }}
                  onPointerMove={(e) => handleCardPointerMove(e, pos)}
                >
                  <button
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    className="pile-tab"
                    id={`desk-tab-${i}`}
                    aria-pressed={isFront}
                    data-desk={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk(i);
                    }}
                    onKeyDown={handleTabKeyDown}
                  >
                    {slot.tab}
                  </button>

                  <div className="pile-photo">
                    <Image
                      src={archive.imageUrl}
                      alt={archive.imageAlt}
                      fill
                      sizes="(max-width: 900px) 100vw, 480px"
                    />
                    <span className={`result-badge ${statusMeta.badgeClass}`}>
                      {statusMeta.badgeLabel}
                    </span>
                  </div>

                  <div className="pile-info" aria-hidden={!isFront}>
                    <span className="pile-code">{archive.catalogCode}</span>
                    <h3
                      className="pile-title"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {archive.title}
                    </h3>
                    <p
                      className="pile-meta"
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {slot.tab} · {archive.era} ·{" "}
                      {archive.originLocation || archive.condition}
                    </p>
                    <div className="pile-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        tabIndex={isFront ? 0 : -1}
                        onClick={(e) => {
                          e.stopPropagation();
                          onApplyService(
                            archive.relatedServiceId,
                            `Terkait arsip: ${archive.title} (${archive.era}), kode ${archive.catalogCode}`
                          );
                        }}
                      >
                        {ctaLabel}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        tabIndex={isFront ? 0 : -1}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSearchSimilar(slot.searchTerm);
                        }}
                      >
                        <HeritageIcon id="i-search" className="icon" />{" "}
                        {slot.tab} lain
                      </button>
                    </div>
                    <Image
                      className="pile-seal"
                      src="/assets/heritage/seal.svg"
                      alt=""
                      width={92}
                      height={92}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="search" id="search" ref={searchContainerRef}>
          <form
            className="search-bar"
            id="search-form"
            role="search"
            autoComplete="off"
            onSubmit={handleSearchSubmit}
          >
            <label htmlFor="search-cat" className="sr-only">
              Filter kategori
            </label>
            <select
              id="search-cat"
              className="search-cat"
              value={selectedCat}
              onChange={(e) => {
                const nextCat = e.target.value;
                setSelectedCat(nextCat);
                if (nextCat !== "all" || trimmedQuery) {
                  setDropdownOpen(true);
                  setActiveIdx(-1);
                } else {
                  setDropdownOpen(false);
                  setActiveIdx(-1);
                }
              }}
            >
              <option value="all">Semua kategori</option>
              {serviceCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <HeritageIcon id="i-search" className="icon search-icon" />

            <label htmlFor="search-input" className="sr-only">
              Cari layanan atau arsip
            </label>
            <input
              ref={searchInputRef}
              id="search-input"
              type="search"
              role="combobox"
              aria-expanded={dropdownOpen && hasActiveSearch}
              aria-controls="search-results"
              aria-autocomplete="list"
              aria-activedescendant={
                activeIdx >= 0 ? `opt-${activeIdx}` : undefined
              }
              placeholder="Cari layanan, judul arsip, atau kode arsip…"
              value={query}
              onChange={(e) => {
                const nextValue = e.target.value;
                setQuery(nextValue);
                setActiveIdx(-1);
                setDropdownOpen(
                  nextValue.trim().length > 0 || selectedCat !== "all"
                );
              }}
              onFocus={() => {
                if (hasActiveSearch) {
                  setDropdownOpen(true);
                }
              }}
              onKeyDown={handleSearchKeyDown}
            />

            <kbd
              className="search-kbd"
              aria-hidden="true"
              title="Tekan / untuk mencari"
            >
              /
            </kbd>
            <button type="submit" className="btn btn-primary search-btn">
              Cari
            </button>

            <div
              className="search-results"
              id="search-results"
              role="listbox"
              aria-label="Hasil pencarian"
              hidden={!dropdownOpen || !hasActiveSearch}
              onMouseDown={(e) => e.preventDefault()}
            >
              {options.length === 0 ? (
                <div className="result-empty">
                  Tidak ditemukan hasil untuk{" "}
                  {trimmedQuery ? (
                    <strong>&ldquo;{trimmedQuery}&rdquo;</strong>
                  ) : (
                    "pencarian ini"
                  )}
                  {selectedCat !== "all" ? ` di kategori ${selectedCat}` : ""}.
                  Coba kata lain seperti <strong>riset</strong>,{" "}
                  <strong>foto</strong>, atau <strong>aula</strong>.
                </div>
              ) : (
                <>
                  {matchedServices.length > 0 && (
                    <div
                      className="result-group"
                      role="group"
                      aria-label="Layanan"
                    >
                      <div className="result-group-title" aria-hidden="true">
                        Layanan
                      </div>
                      {matchedServices.map((svc, idx) => {
                        const isActive = idx === activeIdx;
                        const iconId: HeritageIconId = serviceIconToHeritageId(
                          svc.iconName
                        );
                        return (
                          <div
                            key={svc.id}
                            className={`result${isActive ? " is-active" : ""}`}
                            role="option"
                            id={`opt-${idx}`}
                            data-idx={idx}
                            aria-selected={isActive}
                            onClick={() => chooseOption(idx)}
                          >
                            <span className="result-icon">
                              <HeritageIcon id={iconId} className="icon" />
                            </span>
                            <span className="result-body">
                              <span className="result-title">
                                {renderHighlightedText(svc.name, trimmedQuery)}
                              </span>
                              <span className="result-meta">
                                {svc.category} · {svc.estimatedTime}
                              </span>
                            </span>
                            <HeritageIcon id="i-arrow" className="icon" />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {matchedArchives.length > 0 && (
                    <div
                      className="result-group"
                      role="group"
                      aria-label="Arsip sejarah"
                    >
                      <div className="result-group-title" aria-hidden="true">
                        Arsip sejarah
                      </div>
                      {matchedArchives.map((arc, idx) => {
                        const optIdx = archiveOffset + idx;
                        const isActive = optIdx === activeIdx;
                        const arcIconId: HeritageIconId =
                          arc.category === "Foto Sejarah"
                            ? "i-image"
                            : "i-file";
                        return (
                          <div
                            key={arc.id}
                            className={`result${isActive ? " is-active" : ""}`}
                            role="option"
                            id={`opt-${optIdx}`}
                            data-idx={optIdx}
                            aria-selected={isActive}
                            onClick={() => chooseOption(optIdx)}
                          >
                            <span className="result-icon">
                              <HeritageIcon id={arcIconId} className="icon" />
                            </span>
                            <span className="result-body">
                              <span className="result-title">
                                {renderHighlightedText(arc.title, trimmedQuery)}{" "}
                                ({arc.era})
                              </span>
                              <span className="result-meta mono">
                                {arc.catalogCode}
                              </span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="result-footer">
                    {matchedServices.length > 0 && (
                      <Link
                        href={servicesHref}
                        onClick={() => {
                          setDropdownOpen(false);
                          setActiveIdx(-1);
                        }}
                      >
                        Lihat semua di Katalog Layanan →
                      </Link>
                    )}
                    {matchedArchives.length > 0 && (
                      <Link
                        href={archivesHref}
                        onClick={() => {
                          setDropdownOpen(false);
                          setActiveIdx(-1);
                        }}
                      >
                        Jelajahi di Koleksi Arsip →
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </form>

          <p className="popular">
            <span>Populer:</span>
            {POPULAR_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                className="tag-link"
                onClick={() => {
                  setQuery(term);
                  setDropdownOpen(true);
                  setActiveIdx(-1);
                  searchInputRef.current?.focus();
                }}
              >
                {term}
              </button>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
