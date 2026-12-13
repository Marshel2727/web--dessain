"use client";

import React, { useMemo, useState } from "react";
import type { ArchiveItem } from "@/types/sapa";

export interface ArchivesGallerySectionProps {
  archives: ArchiveItem[];
  onInspectArchive: (archive: ArchiveItem) => void;
}

const DEFAULT_VISIBLE_COUNT = 9;

export function ArchivesGallerySection({
  archives,
  onInspectArchive,
}: ArchivesGallerySectionProps) {
  const [showAll, setShowAll] = useState(false);

  const curatedNine = useMemo(() => {
    if (archives.length <= DEFAULT_VISIBLE_COUNT) return archives;

    // Pick a visually diverse 9-item exhibition set across archive categories
    const buckets = new Map<ArchiveItem["category"], ArchiveItem[]>();
    for (const item of archives) {
      const list = buckets.get(item.category) ?? [];
      list.push(item);
      buckets.set(item.category, list);
    }
    const lists = Array.from(buckets.values());
    const picked: ArchiveItem[] = [];
    for (let round = 0; picked.length < DEFAULT_VISIBLE_COUNT; round++) {
      let addedInRound = false;
      for (const list of lists) {
        if (list[round] && picked.length < DEFAULT_VISIBLE_COUNT) {
          picked.push(list[round]);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
    }
    return picked;
  }, [archives]);

  const visibleArchives = showAll ? archives : curatedNine;

  return (
    <section
      className="section folder f-sand"
      id="galeri"
      aria-labelledby="galeri-title"
      data-tab="Galeri Arsip"
    >
      <div className="container">
        <div className="section-head section-head-stack reveal">
          <h2 id="galeri-title">Koleksi yang sudah dialihmediakan</h2>
          <p className="section-desc">
            Klik arsip untuk melihat detail dan meminta salinan.
          </p>
        </div>

        <ul className="gallery" id="gallery" data-anim="stagger">
          {visibleArchives.map((archive, i) => (
            <li
              key={archive.id}
              className="g-item"
              style={{ "--i": i } as React.CSSProperties}
            >
              <button
                type="button"
                className="g-open"
                aria-label={`Lihat ${archive.title}`}
                onClick={() => onInspectArchive(archive)}
              >
                <span className="g-mat">
                  <img
                    src={archive.imageUrl}
                    alt={archive.imageAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="g-label">
                  <span className="g-type mono">
                    {archive.category} · {archive.era}
                  </span>
                  <span className="g-title">{archive.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {archives.length > DEFAULT_VISIBLE_COUNT && (
          <div className="gallery-more-wrap">
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll
                ? `Tampilkan koleksi pilihan (${DEFAULT_VISIBLE_COUNT})`
                : `Lihat semua koleksi (${archives.length})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
