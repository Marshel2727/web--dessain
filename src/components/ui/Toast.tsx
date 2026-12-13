"use client";

import React from "react";
import { CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info";
}

export interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;

  const isInfo = toast.variant === "info";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 w-[calc(100vw-3rem)] max-w-sm rounded-xl bg-[#FFFFFF] border border-[#CFC8B8] shadow-lg p-4 flex items-start gap-3"
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isInfo
            ? "bg-[#F7EDE3] text-[#B4692D]"
            : "bg-[#E8F0EF] text-[#143A3B]"
        }`}
      >
        {isInfo ? (
          <Info className="w-4 h-4" />
        ) : (
          <CheckCircle2 className="w-4 h-4" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#1C1B18] leading-snug">
          {toast.title}
        </p>
        {toast.description && (
          <p className="mt-1 text-xs text-[#5F5B52] leading-relaxed">
            {toast.description}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="p-1 rounded-md text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
