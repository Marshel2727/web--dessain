"use client";

import { useMemo, useState } from "react";
import { useSapa } from "@/context/SapaContext";
import { AdminArchivesPanel } from "@/components/admin/AdminArchivesPanel";
import { AdminDocsFaqPanel } from "@/components/admin/AdminDocsFaqPanel";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { AdminOverviewPanel } from "@/components/admin/AdminOverviewPanel";
import { AdminProfilePanel } from "@/components/admin/AdminProfilePanel";
import { AdminRequestsPanel } from "@/components/admin/AdminRequestsPanel";
import { AdminServicesPanel } from "@/components/admin/AdminServicesPanel";
import { AdminSidebar, type AdminTab } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default function AdminPage() {
  const {
    adminUser,
    loginAdmin,
    logoutAdmin,
    updateAdminProfile,
    trackingRecords,
    activeReceipt,
    advanceTrackingStage,
    goToTracking,
    services,
    addService,
    updateService,
    deleteService,
    archives,
    updateArchiveStatus,
    addArchiveItem,
    templates,
    addTemplate,
    deleteTemplate,
    faqs,
    addFaq,
    updateFaq,
    deleteFaq,
    notify,
  } = useSapa();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [selectedReceipt, setSelectedReceipt] =
    useState<string>(activeReceipt);

  const pendingCount = useMemo(
    () =>
      Object.values(trackingRecords).filter((rec) => rec.currentStep < 4)
        .length,
    [trackingRecords]
  );

  const totalProcessed = useMemo(
    () =>
      Object.values(trackingRecords).filter((rec) => rec.currentStep === 4)
        .length,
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

  const handleInspectFromOverview = (receiptNumber: string) => {
    setSelectedReceipt(receiptNumber);
    setActiveTab("requests");
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F0] text-[#1C1B18]">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={pendingCount}
        servicesCount={services.length}
        archivesCount={archives.length}
        docsCount={templates.length + faqs.length}
        onLogout={logoutAdmin}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopbar
          activeTab={activeTab}
          adminUser={adminUser}
          pendingCount={pendingCount}
          onSelectTab={setActiveTab}
          onOpenProfile={() => setActiveTab("profile")}
          onOpenRequests={() => setActiveTab("requests")}
          onLogout={logoutAdmin}
        />

        <div className="flex-1 px-5 sm:px-6 lg:px-8 xl:px-10 py-6 max-w-[1680px] w-full mx-auto">
          {activeTab === "overview" && (
            <AdminOverviewPanel
              records={trackingRecords}
              archives={archives}
              services={services}
              onInspectReceipt={handleInspectFromOverview}
            />
          )}

          {activeTab === "requests" && (
            <AdminRequestsPanel
              records={trackingRecords}
              selectedReceipt={selectedReceipt}
              onSelectReceipt={setSelectedReceipt}
              onAdvanceStage={advanceTrackingStage}
              onViewPublicTracking={goToTracking}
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
              onUpdateStatus={updateArchiveStatus}
              onAddArchive={addArchiveItem}
            />
          )}

          {activeTab === "docs" && (
            <AdminDocsFaqPanel
              templates={templates}
              faqs={faqs}
              onAddTemplate={addTemplate}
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
              onLogout={logoutAdmin}
              totalProcessed={totalProcessed}
              totalArchives={archives.length}
            />
          )}
        </div>
      </div>
    </div>
  );
}
