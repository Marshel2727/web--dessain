"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter((el) => el.getClientRects().length > 0);
}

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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusIntoDialog = () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (!dialog.contains(document.activeElement)) {
        const focusables = getFocusableElements(dialog);
        if (focusables.length > 0) {
          focusables[0].focus({ preventScroll: true });
        } else {
          dialog.focus({ preventScroll: true });
        }
      }
    };

    let rafId = 0;
    if (dialogRef.current) {
      focusIntoDialog();
    } else {
      rafId = window.requestAnimationFrame(focusIntoDialog);
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = getFocusableElements(dialog);
        if (focusables.length === 0) {
          event.preventDefault();
          dialog.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            event.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (active === last || !dialog.contains(active)) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#132622]/70 backdrop-blur-[2px]"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel ?? title}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.22, ease: MODAL_EASE }}
            className={`w-full ${maxWidthClassName} max-h-[90vh] flex flex-col overflow-hidden rounded-xl bg-[#FFFDF8] border border-[#D3C6AE] shadow-2xl`}
          >
            {/* Unified Archival Header */}
            <div className="px-6 py-4 bg-[#F6F1E7] border-b border-[#E3DACA] flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                {icon && (
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#EFE6D3] border border-[#E3DACA] text-[#1F3A34] flex items-center justify-center shrink-0">
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold text-[#1F3A34] leading-snug">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-0.5 text-xs text-[#6B675E] leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1.5 inline-flex items-center justify-center rounded-lg text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors cursor-pointer active:scale-[0.98] shrink-0"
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
      icon={<AlertTriangle className="w-4 h-4 text-[#B08D57]" />}
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start gap-3 rounded-lg bg-[#F3EBD9]/60 border border-[#D9BF8E] p-3.5">
          <div className="w-8 h-8 rounded-lg bg-[#F3EBD9] border border-[#D9BF8E] text-[#B08D57] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-sm text-[#6B675E] leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E3DACA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] text-xs font-semibold text-[#2A2A28] transition-all cursor-pointer active:scale-[0.98]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg bg-[#B3402E] hover:bg-[#B3402E]/90 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
