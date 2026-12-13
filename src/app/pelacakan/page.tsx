import "@/styles/public-heritage.css";
import "@/styles/public-subpages.css";
import React, { Suspense } from "react";
import { TrackingHubPage } from "@/components/pages/TrackingHubPage";

export default function PelacakanPage() {
  return (
    <Suspense
      fallback={
        <div className="section">
          <div className="container">Memuat...</div>
        </div>
      }
    >
      <TrackingHubPage />
    </Suspense>
  );
}
