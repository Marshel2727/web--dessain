"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { ARCHIVES } from "@/data/archives";
import { FAQ_ITEMS, TEMPLATE_DOCUMENTS } from "@/data/downloads-faq";
import { SERVICES } from "@/data/services";
import { INITIAL_TRACKING_RECORDS, STAGE_DEFINITIONS } from "@/data/tracking";
import {
  ArchiveItem,
  FaqItem,
  ServiceItem,
  TemplateDocument,
  TrackingRecord,
} from "@/types/sapa";
import { ToastMessage } from "@/components/ui/Toast";

export interface AdminUser {
  name: string;
  email: string;
  role: string;
  nip: string;
  unit: string;
  phone: string;
  tteCertStatus: string;
  notifyIncoming: boolean;
  notifyDailyDigest: boolean;
}

export interface SapaContextValue {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  resetFilters: () => void;
  trackingRecords: Record<string, TrackingRecord>;
  activeReceipt: string;
  setActiveReceipt: (receipt: string) => void;
  highlightedServiceId: string | null;
  focusServiceInCatalog: (serviceId: string) => void;
  trackTrigger: number;
  archives: ArchiveItem[];
  services: ServiceItem[];
  templates: TemplateDocument[];
  faqs: FaqItem[];
  adminUser: AdminUser | null;
  loginAdmin: (
    email?: string,
    method?: "credentials" | "sso" | "google"
  ) => void;
  logoutAdmin: () => void;
  updateAdminProfile: (updates: Partial<AdminUser>) => void;
  advanceTrackingStage: (receiptNumber: string, officerNote?: string) => void;
  updateArchiveStatus: (
    archiveId: string,
    nextStatus: ArchiveItem["digitizedStatus"]
  ) => void;
  addArchiveItem: (item: Omit<ArchiveItem, "id">) => void;
  addService: (item: Omit<ServiceItem, "id">) => void;
  updateService: (id: string, updates: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  addTemplate: (item: Omit<TemplateDocument, "id">) => void;
  deleteTemplate: (id: string) => void;
  addFaq: (item: Omit<FaqItem, "id">) => void;
  updateFaq: (id: string, updates: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;
  submissionModalOpen: boolean;
  selectedServiceId: string | undefined;
  prefilledNote: string | undefined;
  openSubmission: (serviceId?: string, note?: string) => void;
  closeSubmission: () => void;
  inspectedArchive: ArchiveItem | null;
  inspectArchive: (archive: ArchiveItem) => void;
  closeArchive: () => void;
  requestArchiveCopy: (archive: ArchiveItem) => void;
  handleSubmitSuccess: (record: TrackingRecord) => void;
  goToTracking: (receiptNumber: string) => void;
  goToCatalog: (category?: string) => void;
  downloadTemplate: (doc: TemplateDocument) => void;
  notify: (
    title: string,
    description?: string,
    variant?: ToastMessage["variant"]
  ) => void;
  toast: ToastMessage | null;
  clearToast: () => void;
  submittedCount: number;
}

const DEFAULT_STAGE_NOTES: Record<1 | 2 | 3 | 4, string> = {
  1: "Berkas permohonan diterima dan masuk dalam antrean verifikasi arsiparis.",
  2: "Kelengkapan berkas pengantar dan syarat administratif telah diverifikasi arsiparis.",
  3: "Proses alih media resolusi tinggi selesai; dokumen menuju pembubuhan TTE BSrE.",
  4: "Dokumen digital bertanda TTE resmi siap diunduh / jadwal layanan terkonfirmasi.",
};

function formatNowWib(): string {
  const now = new Date();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const day = String(now.getDate()).padStart(2, "0");
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
}

const STORAGE_KEY_RECEIPTS = "sapa-resi-v1";
const EMPTY_SAVED_RECEIPTS: Record<string, TrackingRecord> = {};
let cachedReceiptsRaw: string | null = null;
let cachedReceiptsParsed: Record<string, TrackingRecord> = EMPTY_SAVED_RECEIPTS;

function getSavedReceiptsSnapshot(): Record<string, TrackingRecord> {
  if (typeof window === "undefined") return EMPTY_SAVED_RECEIPTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_RECEIPTS);
    if (!raw) {
      cachedReceiptsRaw = null;
      cachedReceiptsParsed = EMPTY_SAVED_RECEIPTS;
      return EMPTY_SAVED_RECEIPTS;
    }
    if (raw === cachedReceiptsRaw) {
      return cachedReceiptsParsed;
    }
    const parsed = JSON.parse(raw) as Record<string, TrackingRecord>;
    if (parsed && typeof parsed === "object") {
      cachedReceiptsRaw = raw;
      cachedReceiptsParsed = parsed;
      return cachedReceiptsParsed;
    }
  } catch {
    // Ignore malformed localStorage payload
  }
  return EMPTY_SAVED_RECEIPTS;
}

function getServerSavedReceiptsSnapshot(): Record<string, TrackingRecord> {
  return EMPTY_SAVED_RECEIPTS;
}

function subscribeSavedReceipts(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY_RECEIPTS) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("sapa-resi-sync", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("sapa-resi-sync", callback);
  };
}

const SapaContext = createContext<SapaContextValue | null>(null);

export function SapaProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const savedReceipts = useSyncExternalStore(
    subscribeSavedReceipts,
    getSavedReceiptsSnapshot,
    getServerSavedReceiptsSnapshot
  );
  const [memoryTrackingRecords, setMemoryTrackingRecords] = useState<
    Record<string, TrackingRecord>
  >({});
  const trackingRecords = useMemo<Record<string, TrackingRecord>>(
    () => ({
      ...INITIAL_TRACKING_RECORDS,
      ...savedReceipts,
      ...memoryTrackingRecords,
    }),
    [savedReceipts, memoryTrackingRecords]
  );
  const submittedCount = useMemo(
    () =>
      Object.keys(trackingRecords).filter(
        (code) => !(code in INITIAL_TRACKING_RECORDS)
      ).length,
    [trackingRecords]
  );
  const [activeReceipt, setActiveReceipt] = useState("LADS-2026-0891");
  const [highlightedServiceId, setHighlightedServiceId] = useState<string | null>(
    null
  );
  const [trackTrigger, setTrackTrigger] = useState(0);
  const [archives, setArchives] = useState<ArchiveItem[]>(ARCHIVES);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [templates, setTemplates] =
    useState<TemplateDocument[]>(TEMPLATE_DOCUMENTS);
  const [faqs, setFaqs] = useState<FaqItem[]>(FAQ_ITEMS);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<
    string | undefined
  >(undefined);
  const [prefilledNote, setPrefilledNote] = useState<string | undefined>(
    undefined
  );
  const [inspectedArchive, setInspectedArchive] = useState<ArchiveItem | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const notify = useCallback(
    (
      title: string,
      description?: string,
      variant: ToastMessage["variant"] = "success"
    ) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        description,
        variant,
      });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 4000);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("Semua");
  }, []);

  const loginAdmin = useCallback(
    (email?: string, method: "credentials" | "sso" | "google" = "credentials") => {
      const normalizedEmail = email?.trim() || "arsiparis@lads.go.id";
      const methodLabel =
        method === "sso"
          ? "SSO Arsiparis LADS"
          : method === "google"
            ? "Google Instansi"
            : "Kredensial Demo";

      setAdminUser({
        name: "Hendra Wijaya, S.Ars.",
        email: normalizedEmail,
        role: "Arsiparis Madya · Unit Alih Media",
        nip: "19890412 201503 1 004",
        unit: "Direktorat Pelestarian & Alih Media LADS",
        phone: "(021) 345-8890 ext. 214",
        tteCertStatus: "Aktif · BSrE Tersertifikasi s.d. Des 2028",
        notifyIncoming: true,
        notifyDailyDigest: true,
      });
      notify(
        "Berhasil masuk Panel Admin",
        `Masuk sebagai Hendra Wijaya (${methodLabel}).`,
        "success"
      );
    },
    [notify]
  );

  const logoutAdmin = useCallback(() => {
    setAdminUser(null);
    notify(
      "Sesi arsiparis diakhiri",
      "Anda keluar dari ruang kerja Admin Arsiparis LADS.",
      "info"
    );
  }, [notify]);

  const updateAdminProfile = useCallback(
    (updates: Partial<AdminUser>) => {
      if (!adminUser) return;
      setAdminUser((prev) => (prev ? { ...prev, ...updates } : prev));
      notify(
        "Profil arsiparis diperbarui",
        "Perubahan informasi akun telah disimpan.",
        "success"
      );
    },
    [adminUser, notify]
  );

  const advanceTrackingStage = useCallback(
    (receiptNumber: string, officerNote?: string) => {
      const record = trackingRecords[receiptNumber];
      if (!record || record.currentStep >= 4) {
        return;
      }

      const nextStep = (record.currentStep + 1) as 1 | 2 | 3 | 4;
      const nowWib = formatNowWib();
      const stageMeta = STAGE_DEFINITIONS.find((def) => def.step === nextStep);
      const cleanNote = officerNote?.trim() || DEFAULT_STAGE_NOTES[nextStep];

      const updatedStages = record.stages.map((stage) => {
        if (stage.step < nextStep) {
          return {
            ...stage,
            status: "completed" as const,
            timestamp: stage.timestamp ?? nowWib,
          };
        }
        if (stage.step === nextStep) {
          return {
            ...stage,
            status: "current" as const,
            timestamp: nowWib,
            officerNote: cleanNote,
          };
        }
        return {
          ...stage,
          status: "pending" as const,
        };
      });

      const nextRecord: TrackingRecord = {
        ...record,
        currentStep: nextStep,
        tteVerificationCode:
          nextStep === 4
            ? record.tteVerificationCode ??
              `BSRE-LADS-2026-${receiptNumber.slice(-4)}-TTE`
            : record.tteVerificationCode,
        stages: updatedStages,
      };

      setMemoryTrackingRecords((prev) => ({
        ...prev,
        [receiptNumber]: nextRecord,
      }));
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY_RECEIPTS);
        const saved = raw
          ? (JSON.parse(raw) as Record<string, TrackingRecord>)
          : {};
        if (receiptNumber in saved || !(receiptNumber in INITIAL_TRACKING_RECORDS)) {
          saved[receiptNumber] = nextRecord;
          window.localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(saved));
          window.dispatchEvent(new Event("sapa-resi-sync"));
        }
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      setActiveReceipt(receiptNumber);

      notify(
        `Status ${receiptNumber} diperbarui`,
        `Naik ke Tahap ${nextStep}: ${stageMeta?.title ?? "Diproses"} (sinkron ke pelacakan publik).`,
        "success"
      );
    },
    [notify, trackingRecords]
  );

  const updateArchiveStatus = useCallback(
    (archiveId: string, nextStatus: ArchiveItem["digitizedStatus"]) => {
      const target = archives.find((item) => item.id === archiveId);
      setArchives((prev) =>
        prev.map((item) =>
          item.id === archiveId ? { ...item, digitizedStatus: nextStatus } : item
        )
      );
      if (target) {
        notify(
          "Status alih media diperbarui",
          `${target.catalogCode} kini berstatus "${nextStatus}" di katalog publik.`,
          "success"
        );
      }
    },
    [archives, notify]
  );

  const addArchiveItem = useCallback(
    (item: Omit<ArchiveItem, "id">) => {
      const newArchive: ArchiveItem = {
        ...item,
        id: `arsip-${Date.now().toString(36)}`,
      };
      setArchives((prev) => [newArchive, ...prev]);
      notify(
        "Khazanah arsip ditambahkan",
        `${newArchive.catalogCode} — ${newArchive.title} kini dapat dicari di Beranda.`,
        "success"
      );
    },
    [notify]
  );

  const addService = useCallback(
    (item: Omit<ServiceItem, "id">) => {
      const newService: ServiceItem = {
        ...item,
        id: `layanan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      setServices((prev) => [...prev, newService]);
      notify(
        "Layanan ditambahkan",
        `${newService.code} — ${newService.name} kini tersedia di Katalog Layanan.`,
        "success"
      );
    },
    [notify]
  );

  const updateService = useCallback(
    (id: string, updates: Partial<ServiceItem>) => {
      const target = services.find((item) => item.id === id);
      setServices((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      const nextName = updates.name ?? target?.name ?? "Layanan";
      notify(
        "Layanan diperbarui",
        `${nextName} berhasil disinkronkan ke katalog publik.`,
        "success"
      );
    },
    [notify, services]
  );

  const deleteService = useCallback(
    (id: string) => {
      const target = services.find((item) => item.id === id);
      setServices((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        notify(
          "Layanan dihapus",
          `${target.code} — ${target.name} dihapus dari katalog.`,
          "info"
        );
      }
    },
    [notify, services]
  );

  const addTemplate = useCallback(
    (item: Omit<TemplateDocument, "id">) => {
      const newDoc: TemplateDocument = {
        ...item,
        id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      setTemplates((prev) => [newDoc, ...prev]);
      notify(
        "Template ditambahkan",
        `${newDoc.title} (${newDoc.format}) siap diunduh di Pusat Unduhan.`,
        "success"
      );
    },
    [notify]
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      const target = templates.find((item) => item.id === id);
      setTemplates((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        notify(
          "Template dihapus",
          `${target.title} dihapus dari Pusat Unduhan.`,
          "info"
        );
      }
    },
    [notify, templates]
  );

  const addFaq = useCallback(
    (item: Omit<FaqItem, "id">) => {
      const newFaq: FaqItem = {
        ...item,
        id: `faq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      setFaqs((prev) => [newFaq, ...prev]);
      notify(
        "Panduan FAQ ditambahkan",
        `Pertanyaan baru pada kategori ${newFaq.category} telah diterbitkan.`,
        "success"
      );
    },
    [notify]
  );

  const updateFaq = useCallback(
    (id: string, updates: Partial<FaqItem>) => {
      setFaqs((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      notify(
        "Panduan FAQ diperbarui",
        "Perubahan jawaban panduan umum berhasil disimpan.",
        "success"
      );
    },
    [notify]
  );

  const deleteFaq = useCallback(
    (id: string) => {
      const target = faqs.find((item) => item.id === id);
      setFaqs((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        notify(
          "Panduan FAQ dihapus",
          `Item FAQ kategori ${target.category} telah dihapus.`,
          "info"
        );
      }
    },
    [faqs, notify]
  );

  const openSubmission = useCallback((serviceId?: string, note?: string) => {
    setSelectedServiceId(serviceId);
    setPrefilledNote(note);
    setSubmissionModalOpen(true);
  }, []);

  const closeSubmission = useCallback(() => {
    setSubmissionModalOpen(false);
  }, []);

  const inspectArchive = useCallback((archive: ArchiveItem) => {
    setInspectedArchive(archive);
  }, []);

  const closeArchive = useCallback(() => {
    setInspectedArchive(null);
  }, []);

  const requestArchiveCopy = useCallback((archive: ArchiveItem) => {
    setInspectedArchive(null);
    setSelectedServiceId(archive.relatedServiceId);
    setPrefilledNote(
      `Permohonan salinan/akses arsip: ${archive.catalogCode} — ${archive.title}`
    );
    setSubmissionModalOpen(true);
  }, []);

  const handleSubmitSuccess = useCallback(
    (record: TrackingRecord) => {
      setMemoryTrackingRecords((prev) => ({
        ...prev,
        [record.receiptNumber]: record,
      }));
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY_RECEIPTS);
        const saved = raw
          ? (JSON.parse(raw) as Record<string, TrackingRecord>)
          : {};
        saved[record.receiptNumber] = record;
        window.localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(saved));
        window.dispatchEvent(new Event("sapa-resi-sync"));
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      setActiveReceipt(record.receiptNumber);
      notify(
        "Permohonan berhasil dikirim",
        `Nomor resi ${record.receiptNumber} telah tercatat pada sistem pelacakan LADS.`,
        "success"
      );
    },
    [notify]
  );

  const focusServiceInCatalog = useCallback(
    (serviceId: string) => {
      setHighlightedServiceId(serviceId);
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = setTimeout(() => {
        setHighlightedServiceId(null);
        highlightTimerRef.current = null;
      }, 2200);

      if (pathname === "/") {
        document.getElementById("layanan")?.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push("/layanan");
      }
    },
    [pathname, router]
  );

  const goToTracking = useCallback(
    (receiptNumber: string) => {
      setActiveReceipt(receiptNumber);
      setTrackTrigger((prev) => prev + 1);
      setSubmissionModalOpen(false);
      const targetUrl = `/pelacakan?resi=${encodeURIComponent(receiptNumber)}`;
      if (pathname === "/pelacakan") {
        router.replace(targetUrl, { scroll: false });
      } else {
        router.push(targetUrl);
      }
    },
    [pathname, router]
  );

  const goToCatalog = useCallback(
    (category?: string) => {
      if (category) {
        setSelectedCategory(category);
      }
      if (category && category !== "Semua") {
        router.push(`/layanan?kategori=${encodeURIComponent(category)}`);
      } else {
        router.push("/layanan");
      }
    },
    [router]
  );

  const downloadTemplate = useCallback(
    (doc: TemplateDocument) => {
      if (doc.staticFileUrl) {
        const anchor = document.createElement("a");
        anchor.href = doc.staticFileUrl;
        anchor.download = doc.fileName;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
      } else {
        const mimeType =
          doc.format === "PDF"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        const blob = new Blob([doc.sampleContent], {
          type: `${mimeType};charset=utf-8`,
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = doc.fileName;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
      }

      notify(
        "Template berhasil diunduh",
        `${doc.fileName} (${doc.fileSize})`,
        "success"
      );
    },
    [notify]
  );

  return (
    <SapaContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        resetFilters,
        trackingRecords,
        activeReceipt,
        setActiveReceipt,
        highlightedServiceId,
        focusServiceInCatalog,
        trackTrigger,
        archives,
        services,
        templates,
        faqs,
        adminUser,
        loginAdmin,
        logoutAdmin,
        updateAdminProfile,
        advanceTrackingStage,
        updateArchiveStatus,
        addArchiveItem,
        addService,
        updateService,
        deleteService,
        addTemplate,
        deleteTemplate,
        addFaq,
        updateFaq,
        deleteFaq,
        submissionModalOpen,
        selectedServiceId,
        prefilledNote,
        openSubmission,
        closeSubmission,
        inspectedArchive,
        inspectArchive,
        closeArchive,
        requestArchiveCopy,
        handleSubmitSuccess,
        goToTracking,
        goToCatalog,
        downloadTemplate,
        notify,
        toast,
        clearToast,
        submittedCount,
      }}
    >
      {children}
    </SapaContext.Provider>
  );
}

export function useSapa(): SapaContextValue {
  const ctx = useContext(SapaContext);
  if (!ctx) {
    throw new Error("useSapa must be used within a SapaProvider");
  }
  return ctx;
}
