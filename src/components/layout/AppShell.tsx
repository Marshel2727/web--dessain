"use client";

import React, { useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  SapaProvider,
  useSapaActions,
  useSapaData,
  useSapaUI,
} from "@/context/SapaContext";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { HeritageIconsSprite } from "@/components/ui/HeritageIcons";
import { Toast } from "@/components/ui/Toast";

const SubmissionModal = dynamic(
  () =>
    import("@/components/modals/SubmissionModal").then(
      (mod) => mod.SubmissionModal
    ),
  { ssr: false }
);

const ArchiveDetailModal = dynamic(
  () =>
    import("@/components/modals/ArchiveDetailModal").then(
      (mod) => mod.ArchiveDetailModal
    ),
  { ssr: false }
);

function ToastHost() {
  const { toast } = useSapaUI();
  const { clearToast } = useSapaActions();

  return <Toast toast={toast} onClose={clearToast} />;
}

function PublicOverlays() {
  const {
    submissionModalOpen,
    selectedServiceId,
    prefilledNote,
    inspectedArchive,
  } = useSapaUI();
  const { services, archives } = useSapaData();
  const {
    closeSubmission,
    handleSubmitSuccess,
    goToTracking,
    notify,
    inspectArchive,
    closeArchive,
    requestArchiveCopy,
  } = useSapaActions();

  const handleNotifySuccess = useCallback(
    (title: string, desc?: string) => notify(title, desc, "success"),
    [notify]
  );

  return (
    <>
      {submissionModalOpen && (
        <SubmissionModal
          isOpen={submissionModalOpen}
          onClose={closeSubmission}
          services={services}
          initialServiceId={selectedServiceId}
          prefilledNote={prefilledNote}
          onSubmitSuccess={handleSubmitSuccess}
          onTrackCreatedReceipt={goToTracking}
          onNotify={handleNotifySuccess}
        />
      )}

      {inspectedArchive && (
        <ArchiveDetailModal
          archive={inspectedArchive}
          archives={archives}
          onSelectArchive={inspectArchive}
          onClose={closeArchive}
          onRequestCopy={requestArchiveCopy}
        />
      )}
    </>
  );
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { services, adminUser, submittedCount } = useSapaData();
  const { openSubmission } = useSapaActions();

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    if (!adminUser) {
      return (
        <MotionConfig reducedMotion="user">
          <div className="min-h-screen flex flex-col bg-[#F6F1E7] text-[#2A2A28]">
            <header className="sticky top-0 z-30 border-b border-[#E3DACA] bg-[#F6F1E7]/95 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#1F3A34] hover:text-[#132622] transition-colors"
                >
                  ← Kembali ke Portal Publik
                </Link>
                <span className="font-mono text-xs uppercase tracking-wider text-[#6B675E]">
                  SAPA Digital · Portal Admin LADS
                </span>
              </div>
            </header>
            <main className="flex-1">{children}</main>
            <ToastHost />
          </div>
        </MotionConfig>
      );
    }

    return (
      <MotionConfig reducedMotion="user">
        {children}
        <ToastHost />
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

        <PublicOverlays />
        <ToastHost />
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
