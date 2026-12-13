"use client";

import { useSapa } from "@/context/SapaContext";
import { DownloadsFaqSection } from "@/components/sections/DownloadsFaqSection";

export default function UnduhanPage() {
  const { templates, faqs, downloadTemplate } = useSapa();

  return (
    <DownloadsFaqSection
      templates={templates}
      faqs={faqs}
      onDownloadTemplate={downloadTemplate}
    />
  );
}
