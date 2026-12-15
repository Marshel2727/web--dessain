"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ServiceItem } from "@/types/sapa";
import { HeritageIcon } from "@/components/ui/HeritageIcons";

export interface ServiceCatalogProps {
  services: ServiceItem[];
  highlightedServiceId: string | null;
  onApplyService: (serviceId: string) => void;
}

export function ServiceCatalog({
  services,
  highlightedServiceId,
  onApplyService,
}: ServiceCatalogProps) {
  const [selectedId, setSelectedId] = useState<string>(
    () => services[0]?.id ?? ""
  );
  const [prevHighlightedId, setPrevHighlightedId] = useState<string | null>(
    null
  );
  const [canHover, setCanHover] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const previewRef = useRef<HTMLElement | null>(null);
  const prevActiveIdRef = useRef<string>("");

  if (highlightedServiceId !== prevHighlightedId) {
    setPrevHighlightedId(highlightedServiceId);
    if (
      highlightedServiceId &&
      services.some((s) => s.id === highlightedServiceId)
    ) {
      setSelectedId(highlightedServiceId);
    }
  }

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

  const activeIndex = useMemo(() => {
    if (!services.length) return -1;
    const found = services.findIndex((s) => s.id === selectedId);
    return found >= 0 ? found : 0;
  }, [selectedId, services]);

  const activeService = activeIndex >= 0 ? services[activeIndex] : null;
  const activeNumber =
    activeIndex >= 0 ? String(activeIndex + 1).padStart(2, "0") : "01";

  // Sync highlight pulse & scroll when highlightedServiceId changes from Smart Search
  useEffect(() => {
    if (!highlightedServiceId) return;
    if (!services.some((s) => s.id === highlightedServiceId)) return;

    const drawerEl = document.getElementById(`svc-${highlightedServiceId}`);
    if (!drawerEl) return;

    drawerEl.classList.remove("is-highlight");
    void drawerEl.offsetWidth;
    drawerEl.classList.add("is-highlight");
    drawerEl.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });

    const timer = setTimeout(() => {
      drawerEl.classList.remove("is-highlight");
    }, 1900);

    return () => clearTimeout(timer);
  }, [highlightedServiceId, reduceMotion, services]);

  const handleScrollToDownloads = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    const target = document.querySelector<HTMLElement>("#unduhan");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    if (window.location.hash !== "#unduhan") {
      window.history.replaceState(null, "", "#unduhan");
    }
  };

  // Replay index-card swap animation when active drawer changes
  useEffect(() => {
    const currentId = activeService?.id ?? "";
    const prevId = prevActiveIdRef.current;
    prevActiveIdRef.current = currentId;
    if (!prevId || prevId === currentId) return;

    const previewEl = previewRef.current;
    if (!previewEl) return;
    previewEl.classList.remove("is-swap");
    void previewEl.offsetWidth;
    previewEl.classList.add("is-swap");
  }, [activeService?.id]);

  return (
    <section
      className="section folder f-paper"
      id="layanan"
      aria-labelledby="layanan-title"
      data-tab="Katalog Layanan"
    >
      <div className="container">
        <div className="section-head section-head-stack reveal">
          <h2 id="layanan-title">Pilih layanan, ajukan dari mana saja</h2>
          <p className="section-desc">
            Tarik laci untuk melihat syarat dan estimasi waktu tiap layanan.
          </p>
        </div>

        <div
          className="service-grid"
          id="service-grid"
          data-anim="catalog"
        >
          <ol className="cabinet" aria-label="Daftar layanan">
            {services.map((service, i) => {
              const num = String(i + 1).padStart(2, "0");
              const isActive = activeService?.id === service.id;

              return (
                <li
                  key={service.id}
                  id={`svc-${service.id}`}
                  data-svc={service.id}
                  className={`drawer${isActive ? " is-active" : ""}`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <button
                    type="button"
                    className="drawer-front"
                    aria-pressed={isActive}
                    aria-controls="svc-preview"
                    onClick={() => setSelectedId(service.id)}
                    onFocus={() => setSelectedId(service.id)}
                    onMouseEnter={() => {
                      if (canHover) setSelectedId(service.id);
                    }}
                  >
                    <span className="drawer-plate">
                      <span className="svc-num">{num}</span>
                      <span className="svc-title">{service.name}</span>
                    </span>
                    <span className="drawer-pull" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>

          <article
            ref={previewRef}
            className="index-card"
            id="svc-preview"
            aria-live="polite"
            aria-label="Kartu layanan"
          >
            {activeService && (
              <>
                <figure className="card-photo">
                  <Image
                    src={activeService.imageUrl}
                    alt={activeService.imageAlt}
                    width={320}
                    height={240}
                    sizes="160px"
                  />
                </figure>
                <span className="card-code">
                  LAYANAN {activeNumber} · {activeService.category}
                </span>
                <h3>{activeService.name}</h3>
                <p>{activeService.shortDescription}</p>
                <ul className="card-reqs" aria-label="Syarat utama">
                  {activeService.requirements.map((req) => (
                    <li key={req}>
                      <HeritageIcon id="i-check" className="icon" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
                <div className="index-foot">
                  <span className="card-time">
                    <HeritageIcon id="i-clock" className="icon" />
                    <span>
                      <span className="sr-only">Estimasi </span>
                      {activeService.estimatedTime}
                    </span>
                  </span>
                  <div className="index-foot-actions">
                    <Link
                      href="/#unduhan"
                      className="btn btn-ghost"
                      onClick={handleScrollToDownloads}
                    >
                      <HeritageIcon id="i-download" className="icon" />
                      <span>Template berkas</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onApplyService(activeService.id)}
                    >
                      Ajukan layanan ini
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>
        </div>

        <div className="section-more-wrap">
          <Link href="/layanan" className="btn btn-primary">
            Lihat Semua Layanan ({services.length}){" "}
            <HeritageIcon id="i-arrow" className="icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
