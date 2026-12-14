"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useSapaActions, useSapaData } from "@/context/SapaContext";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import type { AdminStageFilter } from "@/components/admin/AdminRequestsPanel";
import { AdminSidebar, type AdminTab } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

function AdminPanelSkeleton() {
  return (
    <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-8 text-sm text-[#6B675E]">
      Memuat panel…
    </div>
  );
}

const AdminOverviewPanel = dynamic(
  () =>
    import("@/components/admin/AdminOverviewPanel").then(
      (mod) => mod.AdminOverviewPanel
    ),
  { loading: AdminPanelSkeleton }
);

const AdminRequestsPanel = dynamic(
  () =>
    import("@/components/admin/AdminRequestsPanel").then(
      (mod) => mod.AdminRequestsPanel
    ),
  { loading: AdminPanelSkeleton }
);

const AdminServicesPanel = dynamic(
  () =>
    import("@/components/admin/AdminServicesPanel").then(
      (mod) => mod.AdminServicesPanel
    ),
  { loading: AdminPanelSkeleton }
);

const AdminArchivesPanel = dynamic(
  () =>
    import("@/components/admin/AdminArchivesPanel").then(
      (mod) => mod.AdminArchivesPanel
    ),
  { loading: AdminPanelSkeleton }
);

const AdminDocsFaqPanel = dynamic(
  () =>
    import("@/components/admin/AdminDocsFaqPanel").then(
      (mod) => mod.AdminDocsFaqPanel
    ),
  { loading: AdminPanelSkeleton }
);

const AdminProfilePanel = dynamic(
  () =>
    import("@/components/admin/AdminProfilePanel").then(
      (mod) => mod.AdminProfilePanel
    ),
  { loading: AdminPanelSkeleton }
);

export default function AdminPage() {
  const {
    adminUser,
    trackingRecords,
    activeReceipt,
    services,
    archives,
    templates,
    faqs,
  } = useSapaData();

  const {
    loginAdmin,
    logoutAdmin,
    updateAdminProfile,
    advanceTrackingStage,
    rejectTrackingRecord,
    addService,
    updateService,
    deleteService,
    updateArchiveStatus,
    addArchiveItem,
    updateArchiveItem,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    addFaq,
    updateFaq,
    deleteFaq,
    notify,
  } = useSapaActions();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [selectedReceipt, setSelectedReceipt] =
    useState<string>(activeReceipt);
  const [requestStageFilter, setRequestStageFilter] =
    useState<AdminStageFilter>("all");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const pendingCount = useMemo(
    () =>
      Object.values(trackingRecords).filter(
        (rec) => rec.currentStep < 4 && rec.status !== "rejected"
      ).length,
    [trackingRecords]
  );

  const totalProcessed = useMemo(
    () =>
      Object.values(trackingRecords).filter(
        (rec) => rec.currentStep === 4 && rec.status !== "rejected"
      ).length,
    [trackingRecords]
  );

  if (!adminUser) {
    return (
      <AdminLoginCard
        onLogin={loginAdmin}
        onForgotPassword={() =>
          notify(
            "Akun Demo Prototipe",
            "Gunakan email arsiparis@lads.go.id & sandi lads2026, atau klik Isi Akun Demo.",
            "info"
          )
        }
      />
    );
  }

  const handleLogout = () => {
    setActiveTab("overview");
    setRequestStageFilter("all");
    setSelectedReceipt(activeReceipt);
    logoutAdmin();
  };

  const handleInspectFromOverview = (receiptNumber: string) => {
    setRequestStageFilter("all");
    setSelectedReceipt(receiptNumber);
    setActiveTab("requests");
  };

  const isFixedViewportTab = activeTab === "requests";

  return (
    <div
      className={`min-h-screen flex bg-[#F6F1E7] text-[#2A2A28] ${
        isFixedViewportTab ? "xl:h-screen xl:overflow-hidden" : ""
      }`}
    >
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={pendingCount}
        servicesCount={services.length}
        archivesCount={archives.length}
        docsCount={templates.length + faqs.length}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={`flex-1 min-w-0 flex flex-col ${
          isFixedViewportTab ? "xl:h-screen xl:overflow-hidden" : ""
        }`}
      >
        <AdminTopbar
          activeTab={activeTab}
          adminUser={adminUser}
          pendingCount={pendingCount}
          onSelectTab={setActiveTab}
          onOpenProfile={() => setActiveTab("profile")}
          onOpenRequests={() => setActiveTab("requests")}
          onLogout={handleLogout}
        />

        <div
          className={`flex-1 px-5 sm:px-6 lg:px-8 xl:px-10 max-w-[1680px] w-full mx-auto ${
            isFixedViewportTab
              ? "py-3.5 xl:py-4 xl:flex xl:flex-col xl:min-h-0 xl:overflow-hidden"
              : "py-6"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={
                isFixedViewportTab
                  ? "xl:flex-1 xl:min-h-0 xl:flex xl:flex-col"
                  : undefined
              }
            >
              {activeTab === "overview" && (
                <AdminOverviewPanel
                  records={trackingRecords}
                  archives={archives}
                  services={services}
                  onInspectReceipt={handleInspectFromOverview}
                  onNavigateRequests={(stage = "all") => {
                    setRequestStageFilter(stage);
                    setActiveTab("requests");
                  }}
                />
              )}

              {activeTab === "requests" && (
                <AdminRequestsPanel
                  records={trackingRecords}
                  selectedReceipt={selectedReceipt}
                  onSelectReceipt={setSelectedReceipt}
                  onAdvanceStage={advanceTrackingStage}
                  onRejectRequest={rejectTrackingRecord}
                  stageFilter={requestStageFilter}
                  onStageFilterChange={setRequestStageFilter}
                />
              )}

              {activeTab === "services" && (
                <AdminServicesPanel
                  services={services}
                  onAddService={addService}
                  onUpdateService={updateService}
                  onDeleteService={deleteService}
                />
              )}

              {activeTab === "archives" && (
                <AdminArchivesPanel
                  archives={archives}
                  services={services}
                  onUpdateStatus={updateArchiveStatus}
                  onAddArchive={addArchiveItem}
                  onUpdateArchive={updateArchiveItem}
                />
              )}

              {activeTab === "docs" && (
                <AdminDocsFaqPanel
                  templates={templates}
                  faqs={faqs}
                  onAddTemplate={addTemplate}
                  onUpdateTemplate={updateTemplate}
                  onDeleteTemplate={deleteTemplate}
                  onAddFaq={addFaq}
                  onUpdateFaq={updateFaq}
                  onDeleteFaq={deleteFaq}
                />
              )}

              {activeTab === "profile" && (
                <AdminProfilePanel
                  adminUser={adminUser}
                  onUpdateProfile={updateAdminProfile}
                  onLogout={handleLogout}
                  totalProcessed={totalProcessed}
                  totalArchives={archives.length}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
