"use client";

import { useState, type CSSProperties } from "react";
import type { FaqItem } from "@/types/sapa";

export interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="section folder f-sand"
      id="faq"
      aria-labelledby="faq-title"
      data-tab="Pertanyaan Umum"
    >
      <div className="container faq-wrap">
        <div className="section-head section-head-stack reveal">
          <h2 id="faq-title">Yang sering ditanyakan</h2>
        </div>

        <div className="faq" id="faq-list" data-anim="stagger">
          {faqs.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={item.id}
                className={`faq-item${isOpen ? " is-open" : ""}`}
                style={{ "--i": i } as CSSProperties}
              >
                <h3 style={{ fontSize: "inherit", margin: 0 }}>
                  <button
                    type="button"
                    className="faq-q"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpenIndex((prev) => (prev === i ? null : i))}
                  >
                    <span>{item.question}</span>
                    <span className="faq-sign" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="faq-a"
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                >
                  <div>
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
