"use client";

import { useSapa } from "@/context/SapaContext";
import { TrackingSection } from "@/components/sections/TrackingSection";

export default function PelacakanPage() {
  const { trackingRecords, activeReceipt, setActiveReceipt, notify } = useSapa();

  return (
    <TrackingSection
      records={trackingRecords}
      activeReceipt={activeReceipt}
      onActiveReceiptChange={setActiveReceipt}
      onNotify={(title, desc) => notify(title, desc, "info")}
    />
  );
}
