"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { HeritageIcon } from "@/components/ui/HeritageIcons";
import { getArchiveImageDimensions } from "@/data/archives";
import type { ArchiveItem } from "@/types/sapa";

export interface ArchiveDetailModalProps {
  archive: ArchiveItem | null;
  archives: ArchiveItem[];
  onSelectArchive: (archive: ArchiveItem) => void;
  onClose: () => void;
  onRequestCopy: (archive: ArchiveItem) => void;
}

function getRequestCtaLabel(status: ArchiveItem["digitizedStatus"]): string {
  switch (status) {
    case "Tersedia Digital":
      return "Minta salinan digital";
    case "Akses Terbatas (Fisik)":
      return "Ajukan izin riset";
    case "Proses Alih Media":
      return "Konsultasi restorasi";
  }
}

export function ArchiveDetailModal({
  archive,
  archives,
  onSelectArchive,
  onClose,
  onRequestCopy,
}: ArchiveDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const handoffRef = useRef(false);
  const isUnmountingRef = useRef(false);
  const restoredOnCloseRef = useRef(false);

  const currentIndex = archive
    ? archives.findIndex((item) => item.id === archive.id)
    : -1;
  const archiveDims = archive
    ? getArchiveImageDimensions(archive.imageUrl)
    : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (archive) {
      if (!dialog.open) {
        handoffRef.current = false;
        isUnmountingRef.current = false;
        restoredOnCloseRef.current = false;
        lastTriggerRef.current = document.activeElement as HTMLElement | null;
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [archive]);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [archive?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      isUnmountingRef.current = true;
      if (dialog?.open) {
        dialog.close();
      }
      if (
        !handoffRef.current &&
        !restoredOnCloseRef.current &&
        lastTriggerRef.current &&
        document.contains(lastTriggerRef.current)
      ) {
        lastTriggerRef.current.focus({ preventScroll: true });
      }
    };
  }, []);

  const handlePrev = () => {
    if (!archives.length || currentIndex < 0) return;
    const prevIdx = (currentIndex - 1 + archives.length) % archives.length;
    onSelectArchive(archives[prevIdx]);
  };

  const handleNext = () => {
    if (!archives.length || currentIndex < 0) return;
    const nextIdx = (currentIndex + 1) % archives.length;
    onSelectArchive(archives[nextIdx]);
  };

  const handleDialogClose = () => {
    if (isUnmountingRef.current) return;
    const isHandoff = handoffRef.current;
    if (archive && !isHandoff) {
      onClose();
    }
    if (
      !isHandoff &&
      lastTriggerRef.current &&
      document.contains(lastTriggerRef.current)
    ) {
      restoredOnCloseRef.current = true;
      lastTriggerRef.current.focus({ preventScroll: true });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="sapa-lightbox lightbox"
      id="lightbox"
      aria-labelledby="lb-title"
      onClose={handleDialogClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          handlePrev();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handleNext();
        }
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <figure className="lb-figure">
        {archive && archiveDims ? (
          <Image
            id="lb-img"
            src={archive.imageUrl}
            alt={archive.imageAlt || archive.title}
            width={archiveDims.width}
            height={archiveDims.height}
            sizes="(max-width: 900px) 92vw, 60vw"
            style={{ width: "auto", height: "auto" }}
          />
        ) : null}
      </figure>

      <div className="lb-panel">
        <button
          type="button"
          className="icon-btn lb-close"
          onClick={onClose}
          aria-label="Tutup galeri"
        >
          <HeritageIcon id="i-x" />
        </button>

        <div ref={scrollBodyRef} className="lb-scroll">
          <div className="lb-head">
            <span className="lb-code mono" id="lb-code">
              {archive?.catalogCode ?? ""}
            </span>
            <h3 id="lb-title">{archive?.title ?? ""}</h3>
          </div>

          {archive?.summary ? (
            <p className="lb-summary" id="lb-summary">
              {archive.summary}
            </p>
          ) : null}

          <dl className="lb-meta" id="lb-meta">
            {archive ? (
              <>
                <div>
                  <dt>Jenis</dt>
                  <dd>{archive.category}</dd>
                </div>
                <div>
                  <dt>Tahun</dt>
                  <dd>{archive.era}</dd>
                </div>
                <div>
                  <dt>Akses</dt>
                  <dd>{archive.digitizedStatus}</dd>
                </div>
                <div>
                  <dt>Lokasi</dt>
                  <dd>{archive.originLocation ?? "Koleksi LADS"}</dd>
                </div>
                {archive.condition ? (
                  <div>
                    <dt>Kondisi</dt>
                    <dd>{archive.condition}</dd>
                  </div>
                ) : null}
                {archive.resolution ? (
                  <div>
                    <dt>Resolusi</dt>
                    <dd className="mono">{archive.resolution}</dd>
                  </div>
                ) : null}
              </>
            ) : null}
          </dl>

          {archive ? (
            <p className="lb-credit" id="lb-credit">
              Sumber:{" "}
              <a
                href={archive.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {archive.sourceCredit}
              </a>
              , {archive.license}.
            </p>
          ) : null}
        </div>

        <div className="lb-footer">
          {archive ? (
            <button
              type="button"
              className="btn btn-brass lb-request-btn"
              id="lb-request"
              onClick={() => {
                handoffRef.current = true;
                const dialog = dialogRef.current;
                if (dialog?.open) {
                  dialog.close();
                }
                if (
                  lastTriggerRef.current &&
                  document.contains(lastTriggerRef.current)
                ) {
                  lastTriggerRef.current.focus({ preventScroll: true });
                }
                onRequestCopy(archive);
              }}
            >
              {getRequestCtaLabel(archive.digitizedStatus)}
            </button>
          ) : null}

          <div className="lb-nav">
            <button
              type="button"
              className="icon-btn"
              id="lb-prev"
              aria-label="Arsip sebelumnya"
              onClick={handlePrev}
              disabled={archives.length <= 1}
            >
              <HeritageIcon id="i-arrow" style={{ transform: "rotate(180deg)" }} />
            </button>
            <span className="mono" id="lb-count">
              {currentIndex >= 0 ? `${currentIndex + 1} / ${archives.length}` : ""}
            </span>
            <button
              type="button"
              className="icon-btn"
              id="lb-next"
              aria-label="Arsip berikutnya"
              onClick={handleNext}
              disabled={archives.length <= 1}
            >
              <HeritageIcon id="i-arrow" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
