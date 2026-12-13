"use client";

import "@/styles/public-heritage.css";
import { useEffect } from "react";
import { useSapa } from "@/context/SapaContext";
import { ArchivesGallerySection } from "@/components/sections/ArchivesGallerySection";
import { DownloadsSection } from "@/components/sections/DownloadsSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSmartSearch } from "@/components/sections/HeroSmartSearch";
import { PublicCtaSection } from "@/components/sections/PublicCtaSection";
import { PublicFlowSection } from "@/components/sections/PublicFlowSection";
import { ServiceCatalog } from "@/components/sections/ServiceCatalog";
import { TrackingSection } from "@/components/sections/TrackingSection";

export default function HomePage() {
  const {
    services,
    archives,
    trackingRecords,
    activeReceipt,
    setActiveReceipt,
    trackTrigger,
    templates,
    faqs,
    highlightedServiceId,
    focusServiceInCatalog,
    openSubmission,
    inspectArchive,
    downloadTemplate,
  } = useSapa();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const folders = Array.from(document.querySelectorAll<HTMLElement>(".folder[data-tab]"));
    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const animEls = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
    const timers: number[] = [];

    animEls.forEach((el) => {
      if (el.dataset.anim === "catalog") {
        Array.from(el.querySelectorAll<HTMLElement>(".drawer")).forEach((drawer, i) => {
          if (!drawer.style.getPropertyValue("--i")) {
            drawer.style.setProperty("--i", String(i));
          }
        });
      } else {
        Array.from(el.children).forEach((child, i) => {
          const htmlChild = child as HTMLElement;
          if (!htmlChild.style.getPropertyValue("--i")) {
            htmlChild.style.setProperty("--i", String(i));
          }
        });
      }
    });

    const observers: IntersectionObserver[] = [];

    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      folders.forEach((el) => el.classList.add("is-tab-in"));
      reveals.forEach((el) => el.classList.add("is-in"));
      animEls.forEach((el) => {
        el.classList.add("is-in", "anim-done");
      });
    } else {
      const tabIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("is-tab-in");
              tabIo.unobserve(en.target);
            }
          });
        },
        { rootMargin: "0px 0px -15% 0px" }
      );
      folders.forEach((f) => tabIo.observe(f));
      observers.push(tabIo);

      const revealIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("is-in");
              revealIo.unobserve(en.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach((el) => revealIo.observe(el));
      observers.push(revealIo);

      const animIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const target = en.target as HTMLElement;
            target.classList.add("is-in");
            animIo.unobserve(target);
            const timerId = window.setTimeout(() => {
              target.classList.add("anim-done");
            }, 1600);
            timers.push(timerId);
          });
        },
        { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
      );
      animEls.forEach((el) => animIo.observe(el));
      observers.push(animIo);
    }

    if (window.location.hash) {
      const hashTarget = document.querySelector<HTMLElement>(window.location.hash);
      if (hashTarget) {
        requestAnimationFrame(() => {
          hashTarget.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }
    }

    return () => {
      observers.forEach((io) => io.disconnect());
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <>
      <HeroSmartSearch
        services={services}
        archives={archives}
        onSelectService={focusServiceInCatalog}
        onInspectArchive={inspectArchive}
        onApplyService={openSubmission}
      />

      <ServiceCatalog
        services={services}
        highlightedServiceId={highlightedServiceId}
        onApplyService={(id) => openSubmission(id)}
      />

      <ArchivesGallerySection
        archives={archives}
        onInspectArchive={inspectArchive}
      />

      <PublicFlowSection />

      <TrackingSection
        records={trackingRecords}
        services={services}
        activeReceipt={activeReceipt}
        trackTrigger={trackTrigger}
        onActiveReceiptChange={setActiveReceipt}
      />

      <DownloadsSection
        templates={templates}
        onDownloadTemplate={downloadTemplate}
      />

      <FaqSection faqs={faqs} />

      <PublicCtaSection onOpenSubmission={openSubmission} />
    </>
  );
}
