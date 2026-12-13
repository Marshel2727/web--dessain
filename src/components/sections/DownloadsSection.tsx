"use client";

import type { CSSProperties } from "react";
import { HeritageIcon } from "@/components/ui/HeritageIcons";
import type { TemplateDocument } from "@/types/sapa";

export interface DownloadsSectionProps {
  templates: TemplateDocument[];
  onDownloadTemplate: (doc: TemplateDocument) => void;
}

export function DownloadsSection({
  templates,
  onDownloadTemplate,
}: DownloadsSectionProps) {
  return (
    <section
      className="section folder f-paper"
      id="unduhan"
      aria-labelledby="unduhan-title"
      data-tab="Pusat Unduhan"
    >
      <div className="container">
        <div className="section-head section-head-stack reveal">
          <h2 id="unduhan-title">Template &amp; panduan siap pakai</h2>
        </div>

        <ul className="downloads" id="downloads" data-anim="stagger">
          {templates.map((doc, i) => (
            <li
              key={doc.id}
              className="download"
              style={{ "--i": i } as CSSProperties}
            >
              <span
                className={`file-type ${doc.format.toLowerCase()}`}
                aria-hidden="true"
              >
                {doc.format}
              </span>
              <div className="download-body">
                <strong>{doc.title}</strong>
                <span>{doc.description}</span>
                <span className="download-meta">
                  {doc.format} · {doc.fileSize}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => onDownloadTemplate(doc)}
                aria-label={`Unduh ${doc.title} (${doc.format}, ${doc.fileSize})`}
              >
                <HeritageIcon id="i-download" /> Unduh
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
