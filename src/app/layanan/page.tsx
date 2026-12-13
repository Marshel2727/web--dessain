import "@/styles/public-heritage.css";
import "@/styles/public-subpages.css";
import React, { Suspense } from "react";
import { ServicesDirectoryPage } from "@/components/pages/ServicesDirectoryPage";

export default function LayananPage() {
  return (
    <Suspense
      fallback={
        <div className="section">
          <div className="container">Memuat...</div>
        </div>
      }
    >
      <ServicesDirectoryPage />
    </Suspense>
  );
}
