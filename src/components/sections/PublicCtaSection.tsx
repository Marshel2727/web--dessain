"use client";

import Image from "next/image";

export interface PublicCtaSectionProps {
  onOpenSubmission: (serviceId?: string) => void;
}

export function PublicCtaSection({ onOpenSubmission }: PublicCtaSectionProps) {
  return (
    <section
      className="cta folder f-deep"
      aria-labelledby="cta-title"
      data-tab="Ajukan Layanan"
    >
      <div className="container cta-grid">
        <div className="reveal">
          <h2 id="cta-title">Ajukan sekarang, pantau lewat nomor resi</h2>
          <div className="cta-actions">
            <button
              type="button"
              className="btn btn-brass"
              onClick={() => onOpenSubmission()}
            >
              Ajukan Layanan
            </button>
            <a href="#lacak" className="btn btn-ghost-light">
              Lacak Permohonan
            </a>
          </div>
        </div>

        <div className="cta-visual" data-anim="cta" aria-hidden="true">
          <div className="cta-form">
            <span className="cta-form-head">FORMULIR PERMOHONAN</span>
            <i />
            <i />
            <i className="short" />
            <i />
            <i className="short" />
            <Image
              className="cta-stamp"
              src="/assets/heritage/seal.svg"
              alt=""
              width={104}
              height={104}
            />
          </div>
          <div className="cta-slip">
            <span>No. Resi</span>
            <strong>LADS-2026-0891</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
