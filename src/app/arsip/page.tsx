import "@/styles/public-heritage.css";
import "@/styles/public-subpages.css";
import React, { Suspense } from "react";
import { ArchivesExplorerPage } from "@/components/pages/ArchivesExplorerPage";

export default function ArsipPage() {
  return (
    <Suspense
      fallback={
        <div className="section">
          <div className="container">Memuat...</div>
        </div>
      }
    >
      <ArchivesExplorerPage />
    </Suspense>
  );
}
