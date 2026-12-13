"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  maxWidthClassName?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export function AdminModal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClassName = "max-w-lg",
  ariaLabel,
  children,
}: AdminModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: MODAL_EASE }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1B18]/50 backdrop-blur-[2px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel ?? title}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.22, ease: MODAL_EASE }}
            className={`w-full ${maxWidthClassName} max-h-[90vh] flex flex-col overflow-hidden rounded-xl bg-[#FFFFFF] border border-[#CFC8B8] shadow-2xl`}
          >
            {/* Unified Archival Header */}
            <div className="px-6 py-4 bg-[#F7F5F0] border-b border-[#E4DFD3] flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                {icon && (
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#EFECE4] border border-[#E4DFD3] text-[#143A3B] flex items-center justify-center shrink-0">
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold text-[#1C1B18] leading-snug">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-0.5 text-xs text-[#5F5B52] leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-lg text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer active:scale-[0.98] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface AdminConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function AdminConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
}: AdminConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidthClassName="max-w-md"
      ariaLabel={title}
      icon={<AlertTriangle className="w-4 h-4 text-[#B4692D]" />}
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start gap-3 rounded-lg bg-[#F7EDE3]/60 border border-[#E3C5AB] p-3.5">
          <div className="w-8 h-8 rounded-lg bg-[#F7EDE3] border border-[#E3C5AB] text-[#B4692D] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-sm text-[#5F5B52] leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E4DFD3]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#CFC8B8] bg-[#FFFFFF] hover:bg-[#EFECE4] text-xs font-semibold text-[#1C1B18] transition-all cursor-pointer active:scale-[0.98]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg bg-[#A63A2B] hover:bg-[#8B2E22] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
