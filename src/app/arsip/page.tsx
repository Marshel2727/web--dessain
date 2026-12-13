"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ArsipPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/#galeri");
  }, [router]);

  return null;
}
