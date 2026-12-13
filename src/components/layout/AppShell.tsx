"use client";

import React from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import { SapaProvider, useSapa } from "@/context/SapaContext";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ArchiveDetailModal } from "@/components/modals/ArchiveDetailModal";
import { SubmissionModal } from "@/components/modals/SubmissionModal";
import { HeritageIconsSprite } from "@/components/ui/HeritageIcons";
import { Toast } from "@/components/ui/Toast";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    services,
    archives,
    adminUser,
    submittedCount,
    openSubmission,
    submissionModalOpen,
    closeSubmission,
    selectedServiceId,
    prefilledNote,
    handleSubmitSuccess,
    goToTracking,
    notify,
    inspectedArchive,
    inspectArchive,
    closeArchive,
    requestArchiveCopy,
    toast,
    clearToast,
  } = useSapa();

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    if (!adminUser) {
      return (
        <MotionConfig reducedMotion="user">
          <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C1B18]">
            <header className="sticky top-0 z-30 border-b border-[#E4DFD3] bg-[#F7F5F0]/95 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#143A3B] hover:text-[#0D2829] transition-colors"
                >
                  ← Kembali ke Portal Publik
                </Link>
                <span className="font-mono text-xs uppercase tracking-wider text-[#5F5B52]">
                  SAPA Digital · Portal Admin LADS
                </span>
              </div>
            </header>
            <main className="flex-1">{children}</main>
            <Toast toast={toast} onClose={clearToast} />
          </div>
        </MotionConfig>
      );
    }

    return (
      <MotionConfig reducedMotion="user">
        {children}
        <Toast toast={toast} onClose={clearToast} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="sapa-public js">
        <HeritageIconsSprite />
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>

        <Navbar
          onOpenSubmission={openSubmission}
          activeSubmissionCount={submittedCount}
        />

        <main id="main">{children}</main>

        <Footer services={services} onOpenSubmission={openSubmission} />

        <SubmissionModal
          isOpen={submissionModalOpen}
          onClose={closeSubmission}
          services={services}
          initialServiceId={selectedServiceId}
          prefilledNote={prefilledNote}
          onSubmitSuccess={handleSubmitSuccess}
          onTrackCreatedReceipt={goToTracking}
          onNotify={(title, desc) => notify(title, desc, "success")}
        />

        <ArchiveDetailModal
          archive={inspectedArchive}
          archives={archives}
          onSelectArchive={inspectArchive}
          onClose={closeArchive}
          onRequestCopy={requestArchiveCopy}
        />

        <Toast toast={toast} onClose={clearToast} />
      </div>
    </MotionConfig>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SapaProvider>
      <AppShellInner>{children}</AppShellInner>
    </SapaProvider>
  );
}
