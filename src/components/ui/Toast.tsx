"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";

const TOAST_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  const isInfo = toast?.variant === "info";

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: TOAST_EASE }}
          className="fixed bottom-6 right-6 z-50 w-[calc(100vw-3rem)] max-w-sm overflow-hidden rounded-xl bg-[#FFFFFF] border border-[#CFC8B8] shadow-lg p-4 pb-4.5 flex items-start gap-3"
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
            className="p-1 rounded-md text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer active:scale-[0.98] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[3px] bg-[#EFECE4]"
          >
            <motion.div
              key={`progress-${toast.id}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 4, ease: "linear" }}
              className={`h-full origin-left ${
                isInfo ? "bg-[#B4692D]" : "bg-[#143A3B]"
              }`}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
