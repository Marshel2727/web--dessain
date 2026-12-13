"use client";

import "@/styles/public-heritage.css";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function UnduhanPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/#unduhan");
  }, [router]);

  return null;
}
