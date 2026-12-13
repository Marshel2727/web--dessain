"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { getArchiveImageDimensions } from "@/data/archives";
import type { ArchiveItem } from "@/types/sapa";
import { HeritageIcon } from "@/components/ui/HeritageIcons";

export interface ArchivesGallerySectionProps {
  archives: ArchiveItem[];
  onInspectArchive: (archive: ArchiveItem) => void;
}

const DEFAULT_VISIBLE_COUNT = 6;

export function ArchivesGallerySection({
  archives,
  onInspectArchive,
}: ArchivesGallerySectionProps) {
  const curatedArchives = useMemo(() => {
    if (archives.length <= DEFAULT_VISIBLE_COUNT) return archives;

    // Pick a visually diverse 6-item exhibition set across archive categories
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
          {curatedArchives.map((archive, i) => {
            const dims = getArchiveImageDimensions(archive.imageUrl);
            return (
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
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="gallery-more-wrap">
          <Link href="/arsip" className="btn btn-primary">
            Jelajahi Semua Koleksi ({archives.length}){" "}
            <HeritageIcon id="i-arrow" className="icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
