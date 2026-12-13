"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { SapaProvider, useSapa } from "@/context/SapaContext";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ArchiveDetailModal } from "@/components/modals/ArchiveDetailModal";
import { SubmissionModal } from "@/components/modals/SubmissionModal";
import { Toast } from "@/components/ui/Toast";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    services,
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
    closeArchive,
    requestArchiveCopy,
    toast,
    clearToast,
  } = useSapa();

  const isAdminDashboard = pathname.startsWith("/admin") && Boolean(adminUser);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#1C1B18]">
      {!isAdminDashboard && (
        <Navbar
          onOpenSubmission={openSubmission}
          activeSubmissionCount={submittedCount}
        />
      )}

      <main className="flex-1">{children}</main>

      {!isAdminDashboard && <Footer />}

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
        onClose={closeArchive}
        onRequestCopy={requestArchiveCopy}
      />

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SapaProvider>
      <AppShellInner>{children}</AppShellInner>
    </SapaProvider>
  );
}
