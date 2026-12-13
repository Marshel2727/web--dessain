"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSapa } from "@/context/SapaContext";

export default function PelacakanPage() {
  const router = useRouter();
  const { activeReceipt, goToTracking } = useSapa();

  useEffect(() => {
    goToTracking(activeReceipt);
    router.replace("/#lacak");
  }, [activeReceipt, goToTracking, router]);

  return null;
}
