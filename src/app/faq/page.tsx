"use client";

import "@/styles/public-heritage.css";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function FaqPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/#faq");
  }, [router]);

  return null;
}
