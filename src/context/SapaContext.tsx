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
import { TOAST_DURATION_MS, ToastMessage } from "@/components/ui/Toast";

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

export interface SapaDataContextValue {
  searchQuery: string;
  selectedCategory: string;
  trackingRecords: Record<string, TrackingRecord>;
  activeReceipt: string;
  trackTrigger: number;
  archives: ArchiveItem[];
  services: ServiceItem[];
  templates: TemplateDocument[];
  faqs: FaqItem[];
  adminUser: AdminUser | null;
  submittedCount: number;
}

export interface SapaUIContextValue {
  submissionModalOpen: boolean;
  selectedServiceId: string | undefined;
  prefilledNote: string | undefined;
  inspectedArchive: ArchiveItem | null;
  highlightedServiceId: string | null;
  toast: ToastMessage | null;
}

export interface SapaActionsContextValue {
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  resetFilters: () => void;
  setActiveReceipt: (receipt: string) => void;
  focusServiceInCatalog: (serviceId: string) => void;
  loginAdmin: (
    email?: string,
    method?: "credentials" | "sso" | "google"
  ) => void;
  logoutAdmin: () => void;
  updateAdminProfile: (updates: Partial<AdminUser>) => void;
  advanceTrackingStage: (receiptNumber: string, officerNote?: string) => void;
  rejectTrackingRecord: (receiptNumber: string, reason?: string) => void;
  updateArchiveStatus: (
    archiveId: string,
    nextStatus: ArchiveItem["digitizedStatus"]
  ) => void;
  addArchiveItem: (item: Omit<ArchiveItem, "id">) => void;
  updateArchiveItem: (id: string, updates: Partial<ArchiveItem>) => void;
  addService: (item: Omit<ServiceItem, "id">) => void;
  updateService: (id: string, updates: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  addTemplate: (item: Omit<TemplateDocument, "id">) => void;
  updateTemplate: (id: string, updates: Partial<TemplateDocument>) => void;
  deleteTemplate: (id: string) => void;
  addFaq: (item: Omit<FaqItem, "id">) => void;
  updateFaq: (id: string, updates: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;
  openSubmission: (serviceId?: string, note?: string) => void;
  closeSubmission: () => void;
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
  clearToast: () => void;
}

export type SapaContextValue = SapaDataContextValue &
  SapaUIContextValue &
  SapaActionsContextValue;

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

function isValidTrackingRecord(value: unknown): value is TrackingRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const rec = value as Record<string, unknown>;
  return typeof rec.receiptNumber === "string" && Array.isArray(rec.stages);
}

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
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const validRecords: Record<string, TrackingRecord> = {};
      for (const [key, val] of Object.entries(parsed)) {
        if (isValidTrackingRecord(val)) {
          validRecords[key] = val;
        }
      }
      cachedReceiptsRaw = raw;
      cachedReceiptsParsed = validRecords;
      return cachedReceiptsParsed;
    }
  } catch {
    // Ignore malformed localStorage payload
  }
  return EMPTY_SAVED_RECEIPTS;
}

function stripDocumentDataUrl(record: TrackingRecord): TrackingRecord {
  if (!record.documentDataUrl) return record;
  const copy = { ...record };
  delete copy.documentDataUrl;
  return copy;
}

function writeSavedReceiptsSafe(nextRecord: TrackingRecord): void {
  if (typeof window === "undefined") return;
  const saved = {
    ...getSavedReceiptsSnapshot(),
    [nextRecord.receiptNumber]: nextRecord,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(saved));
    window.dispatchEvent(new Event("sapa-resi-sync"));
    return;
  } catch {
    // Retry stripping documentDataUrl from older records while keeping the newly written receipt's data URL
  }

  try {
    const compacted: Record<string, TrackingRecord> = {};
    for (const [key, rec] of Object.entries(saved)) {
      compacted[key] =
        key === nextRecord.receiptNumber ? nextRecord : stripDocumentDataUrl(rec);
    }
    window.localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(compacted));
    window.dispatchEvent(new Event("sapa-resi-sync"));
    return;
  } catch {
    // Still exceeded quota; strip documentDataUrl from all records so receipt & status persist
  }

  try {
    const minimal: Record<string, TrackingRecord> = {};
    for (const [key, rec] of Object.entries(saved)) {
      minimal[key] = stripDocumentDataUrl(rec);
    }
    window.localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(minimal));
    window.dispatchEvent(new Event("sapa-resi-sync"));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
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

interface LocalStorageStore<T> {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  write: (nextOrUpdater: T | ((prev: T) => T)) => T;
}

function createLocalStorageStore<T>(
  storageKey: string,
  syncEvent: string,
  fallback: T,
  validate: (value: unknown) => value is T
): LocalStorageStore<T> {
  let cachedRaw: string | null | undefined = undefined;
  let cachedValue: T = fallback;
  let hasMemoryOverride = false;
  let memoryOverride: T = fallback;

  const getSnapshot = (): T => {
    if (typeof window === "undefined") return fallback;
    if (hasMemoryOverride) return memoryOverride;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === null) {
        cachedRaw = null;
        cachedValue = fallback;
        return fallback;
      }
      if (raw === cachedRaw) {
        return cachedValue;
      }
      const parsed: unknown = JSON.parse(raw);
      if (validate(parsed)) {
        cachedRaw = raw;
        cachedValue = parsed;
        return cachedValue;
      }
    } catch {
      // Ignore malformed localStorage payload
    }
    return fallback;
  };

  const getServerSnapshot = (): T => fallback;

  const subscribe = (callback: () => void): (() => void) => {
    if (typeof window === "undefined") return () => {};
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey) {
        hasMemoryOverride = false;
        callback();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(syncEvent, callback);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(syncEvent, callback);
    };
  };

  const write = (nextOrUpdater: T | ((prev: T) => T)): T => {
    const prev = getSnapshot();
    const nextValue =
      typeof nextOrUpdater === "function"
        ? (nextOrUpdater as (curr: T) => T)(prev)
        : nextOrUpdater;

    if (typeof window === "undefined") return nextValue;

    try {
      if (nextValue === null) {
        window.localStorage.removeItem(storageKey);
        cachedRaw = null;
        cachedValue = fallback;
      } else {
        const serialized = JSON.stringify(nextValue);
        window.localStorage.setItem(storageKey, serialized);
        cachedRaw = serialized;
        cachedValue = nextValue;
      }
      hasMemoryOverride = false;
    } catch {
      hasMemoryOverride = true;
      memoryOverride = nextValue;
    }
    window.dispatchEvent(new Event(syncEvent));
    return nextValue;
  };

  return { subscribe, getSnapshot, getServerSnapshot, write };
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isValidAdminUser(value: unknown): value is AdminUser | null {
  if (value === null) return true;
  if (!isObjectRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.role === "string"
  );
}

function isValidServicesArray(value: unknown): value is ServiceItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string"
    )
  );
}

function isValidArchivesArray(value: unknown): value is ArchiveItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === "string" &&
        typeof item.catalogCode === "string"
    )
  );
}

function isValidTemplatesArray(value: unknown): value is TemplateDocument[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === "string" &&
        typeof item.fileName === "string"
    )
  );
}

function isValidFaqsArray(value: unknown): value is FaqItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === "string" &&
        typeof item.question === "string"
    )
  );
}

const adminUserStore = createLocalStorageStore<AdminUser | null>(
  "sapa-admin-v1",
  "sapa-admin-sync",
  null,
  isValidAdminUser
);

const servicesStore = createLocalStorageStore<ServiceItem[]>(
  "sapa-services-v1",
  "sapa-services-sync",
  SERVICES,
  isValidServicesArray
);

const archivesStore = createLocalStorageStore<ArchiveItem[]>(
  "sapa-archives-v1",
  "sapa-archives-sync",
  ARCHIVES,
  isValidArchivesArray
);

const templatesStore = createLocalStorageStore<TemplateDocument[]>(
  "sapa-templates-v1",
  "sapa-templates-sync",
  TEMPLATE_DOCUMENTS,
  isValidTemplatesArray
);

const faqsStore = createLocalStorageStore<FaqItem[]>(
  "sapa-faqs-v1",
  "sapa-faqs-sync",
  FAQ_ITEMS,
  isValidFaqsArray
);

const SapaDataContext = createContext<SapaDataContextValue | null>(null);
const SapaUIContext = createContext<SapaUIContextValue | null>(null);
const SapaActionsContext = createContext<SapaActionsContextValue | null>(null);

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
  const memoryTrackingRecordsRef = useRef<Record<string, TrackingRecord>>({});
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
  const archives = useSyncExternalStore(
    archivesStore.subscribe,
    archivesStore.getSnapshot,
    archivesStore.getServerSnapshot
  );
  const services = useSyncExternalStore(
    servicesStore.subscribe,
    servicesStore.getSnapshot,
    servicesStore.getServerSnapshot
  );
  const templates = useSyncExternalStore(
    templatesStore.subscribe,
    templatesStore.getSnapshot,
    templatesStore.getServerSnapshot
  );
  const faqs = useSyncExternalStore(
    faqsStore.subscribe,
    faqsStore.getSnapshot,
    faqsStore.getServerSnapshot
  );
  const adminUser = useSyncExternalStore(
    adminUserStore.subscribe,
    adminUserStore.getSnapshot,
    adminUserStore.getServerSnapshot
  );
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
      }, TOAST_DURATION_MS);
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

      adminUserStore.write({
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
    adminUserStore.write(null);
    notify(
      "Sesi arsiparis diakhiri",
      "Anda keluar dari ruang kerja Admin Arsiparis LADS.",
      "info"
    );
  }, [notify]);

  const updateAdminProfile = useCallback(
    (updates: Partial<AdminUser>) => {
      const current = adminUserStore.getSnapshot();
      if (!current) return;
      adminUserStore.write({ ...current, ...updates });
      notify(
        "Profil arsiparis diperbarui",
        "Perubahan informasi akun telah disimpan.",
        "success"
      );
    },
    [notify]
  );

  const persistTrackingRecord = useCallback((nextRecord: TrackingRecord) => {
    const nextMemory = {
      ...memoryTrackingRecordsRef.current,
      [nextRecord.receiptNumber]: nextRecord,
    };
    memoryTrackingRecordsRef.current = nextMemory;
    setMemoryTrackingRecords(nextMemory);
    writeSavedReceiptsSafe(nextRecord);
    setActiveReceipt(nextRecord.receiptNumber);
  }, []);

  const advanceTrackingStage = useCallback(
    (receiptNumber: string, officerNote?: string) => {
      const latestMerged: Record<string, TrackingRecord> = {
        ...INITIAL_TRACKING_RECORDS,
        ...getSavedReceiptsSnapshot(),
        ...memoryTrackingRecordsRef.current,
      };
      const record = latestMerged[receiptNumber];
      if (!record || record.status === "rejected" || record.currentStep >= 4) {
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
        status: nextStep === 4 ? "completed" : "active",
        tteVerificationCode:
          nextStep === 4
            ? record.tteVerificationCode ??
              `BSRE-LADS-2026-${receiptNumber.slice(-4)}-TTE`
            : record.tteVerificationCode,
        stages: updatedStages,
      };

      persistTrackingRecord(nextRecord);

      notify(
        `Status ${receiptNumber} diperbarui`,
        `Naik ke Tahap ${nextStep}: ${stageMeta?.title ?? "Diproses"} (sinkron ke pelacakan publik).`,
        "success"
      );
    },
    [notify, persistTrackingRecord]
  );

  const rejectTrackingRecord = useCallback(
    (receiptNumber: string, reason?: string) => {
      const latestMerged: Record<string, TrackingRecord> = {
        ...INITIAL_TRACKING_RECORDS,
        ...getSavedReceiptsSnapshot(),
        ...memoryTrackingRecordsRef.current,
      };
      const record = latestMerged[receiptNumber];
      if (!record || record.currentStep >= 4 || record.status === "rejected") {
        return;
      }

      const cleanReason =
        reason?.trim() ||
        "Berkas belum memenuhi syarat administratif. Silakan lengkapi dan ajukan ulang.";
      const nowWib = formatNowWib();

      const updatedStages = record.stages.map((stage) => {
        if (stage.step < record.currentStep) {
          return {
            ...stage,
            status: "completed" as const,
            timestamp: stage.timestamp ?? nowWib,
          };
        }
        if (stage.step === record.currentStep) {
          return {
            ...stage,
            status: "rejected" as const,
            timestamp: nowWib,
            officerNote: cleanReason,
          };
        }
        return {
          ...stage,
          status: "pending" as const,
        };
      });

      const nextRecord: TrackingRecord = {
        ...record,
        status: "rejected",
        rejectionReason: cleanReason,
        rejectedAt: nowWib,
        stages: updatedStages,
      };

      persistTrackingRecord(nextRecord);

      notify(
        `Permohonan ${receiptNumber} ditolak`,
        `Ditolak pada Tahap ${record.currentStep} (sinkron ke pelacakan publik).`,
        "info"
      );
    },
    [notify, persistTrackingRecord]
  );

  const updateArchiveStatus = useCallback(
    (archiveId: string, nextStatus: ArchiveItem["digitizedStatus"]) => {
      const target = archivesStore
        .getSnapshot()
        .find((item) => item.id === archiveId);
      archivesStore.write((prev) =>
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
    [notify]
  );

  const addArchiveItem = useCallback(
    (item: Omit<ArchiveItem, "id">) => {
      const newArchive: ArchiveItem = {
        ...item,
        id: `arsip-${Date.now().toString(36)}`,
      };
      archivesStore.write((prev) => [newArchive, ...prev]);
      notify(
        "Khazanah arsip ditambahkan",
        `${newArchive.catalogCode} — ${newArchive.title} kini dapat dicari di Beranda.`,
        "success"
      );
    },
    [notify]
  );

  const updateArchiveItem = useCallback(
    (id: string, updates: Partial<ArchiveItem>) => {
      const target = archivesStore
        .getSnapshot()
        .find((item) => item.id === id);
      archivesStore.write((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      setInspectedArchive((prev) =>
        prev && prev.id === id ? { ...prev, ...updates } : prev
      );
      const nextCode = updates.catalogCode ?? target?.catalogCode ?? "Arsip";
      const nextTitle = updates.title ?? target?.title ?? "";
      notify(
        "Khazanah arsip diperbarui",
        nextTitle
          ? `${nextCode} — ${nextTitle} berhasil disinkronkan ke katalog publik.`
          : `${nextCode} berhasil disinkronkan ke katalog publik.`,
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
      servicesStore.write((prev) => [...prev, newService]);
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
      const target = servicesStore
        .getSnapshot()
        .find((item) => item.id === id);
      servicesStore.write((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      const nextName = updates.name ?? target?.name ?? "Layanan";
      notify(
        "Layanan diperbarui",
        `${nextName} berhasil disinkronkan ke katalog publik.`,
        "success"
      );
    },
    [notify]
  );

  const deleteService = useCallback(
    (id: string) => {
      const currentServices = servicesStore.getSnapshot();
      const target = currentServices.find((item) => item.id === id);
      const remaining = currentServices.filter((item) => item.id !== id);
      const fallbackServiceId = remaining[0]?.id ?? "";

      servicesStore.write(remaining);
      archivesStore.write((prevArchives) =>
        prevArchives.map((arc) =>
          arc.relatedServiceId === id
            ? { ...arc, relatedServiceId: fallbackServiceId }
            : arc
        )
      );
      setSelectedServiceId((prev) => (prev === id ? undefined : prev));

      if (target) {
        notify(
          "Layanan dihapus",
          `${target.code} — ${target.name} dihapus dari katalog.`,
          "info"
        );
      }
    },
    [notify]
  );

  const addTemplate = useCallback(
    (item: Omit<TemplateDocument, "id">) => {
      const newDoc: TemplateDocument = {
        ...item,
        id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      templatesStore.write((prev) => [newDoc, ...prev]);
      notify(
        "Template ditambahkan",
        `${newDoc.title} (${newDoc.format}) siap diunduh di Pusat Unduhan.`,
        "success"
      );
    },
    [notify]
  );

  const updateTemplate = useCallback(
    (id: string, updates: Partial<TemplateDocument>) => {
      const target = templatesStore
        .getSnapshot()
        .find((item) => item.id === id);
      templatesStore.write((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      const nextTitle = updates.title ?? target?.title ?? "Template";
      notify(
        "Template diperbarui",
        `${nextTitle} berhasil disinkronkan ke Pusat Unduhan.`,
        "success"
      );
    },
    [notify]
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      const target = templatesStore.getSnapshot().find((item) => item.id === id);
      templatesStore.write((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        notify(
          "Template dihapus",
          `${target.title} dihapus dari Pusat Unduhan.`,
          "info"
        );
      }
    },
    [notify]
  );

  const addFaq = useCallback(
    (item: Omit<FaqItem, "id">) => {
      const newFaq: FaqItem = {
        ...item,
        id: `faq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      faqsStore.write((prev) => [newFaq, ...prev]);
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
      faqsStore.write((prev) =>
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
      const target = faqsStore.getSnapshot().find((item) => item.id === id);
      faqsStore.write((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        notify(
          "Panduan FAQ dihapus",
          `Item FAQ kategori ${target.category} telah dihapus.`,
          "info"
        );
      }
    },
    [notify]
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
    const liveServices = servicesStore.getSnapshot();
    const hasRelated = liveServices.some(
      (service) => service.id === archive.relatedServiceId
    );
    const resolvedServiceId = hasRelated
      ? archive.relatedServiceId
      : liveServices[0]?.id;

    setInspectedArchive(null);
    setSelectedServiceId(resolvedServiceId);
    setPrefilledNote(
      `Permohonan salinan/akses arsip: ${archive.catalogCode} — ${archive.title}`
    );
    setSubmissionModalOpen(true);
  }, []);

  const handleSubmitSuccess = useCallback(
    (record: TrackingRecord) => {
      persistTrackingRecord(record);
      notify(
        "Permohonan berhasil dikirim",
        `Nomor resi ${record.receiptNumber} telah tercatat pada sistem pelacakan LADS.`,
        "success"
      );
    },
    [notify, persistTrackingRecord]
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
    async (doc: TemplateDocument) => {
      if (doc.staticFileUrl) {
        const anchor = document.createElement("a");
        anchor.href = doc.staticFileUrl;
        anchor.download = doc.fileName;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
      } else {
        const { buildValidDocxBlob, buildValidPdfBlob } = await import(
          "@/lib/documentGenerator"
        );
        const blob =
          doc.format === "PDF"
            ? buildValidPdfBlob(doc.title, doc.sampleContent)
            : buildValidDocxBlob(doc.title, doc.sampleContent);
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = doc.fileName;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      notify(
        "Template berhasil diunduh",
        `${doc.fileName} (${doc.fileSize})`,
        "success"
      );
    },
    [notify]
  );

  const dataValue = useMemo<SapaDataContextValue>(
    () => ({
      searchQuery,
      selectedCategory,
      trackingRecords,
      activeReceipt,
      trackTrigger,
      archives,
      services,
      templates,
      faqs,
      adminUser,
      submittedCount,
    }),
    [
      searchQuery,
      selectedCategory,
      trackingRecords,
      activeReceipt,
      trackTrigger,
      archives,
      services,
      templates,
      faqs,
      adminUser,
      submittedCount,
    ]
  );

  const uiValue = useMemo<SapaUIContextValue>(
    () => ({
      submissionModalOpen,
      selectedServiceId,
      prefilledNote,
      inspectedArchive,
      highlightedServiceId,
      toast,
    }),
    [
      submissionModalOpen,
      selectedServiceId,
      prefilledNote,
      inspectedArchive,
      highlightedServiceId,
      toast,
    ]
  );

  const actionsValue = useMemo<SapaActionsContextValue>(
    () => ({
      setSearchQuery,
      setSelectedCategory,
      resetFilters,
      setActiveReceipt,
      focusServiceInCatalog,
      loginAdmin,
      logoutAdmin,
      updateAdminProfile,
      advanceTrackingStage,
      rejectTrackingRecord,
      updateArchiveStatus,
      addArchiveItem,
      updateArchiveItem,
      addService,
      updateService,
      deleteService,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addFaq,
      updateFaq,
      deleteFaq,
      openSubmission,
      closeSubmission,
      inspectArchive,
      closeArchive,
      requestArchiveCopy,
      handleSubmitSuccess,
      goToTracking,
      goToCatalog,
      downloadTemplate,
      notify,
      clearToast,
    }),
    [
      resetFilters,
      focusServiceInCatalog,
      loginAdmin,
      logoutAdmin,
      updateAdminProfile,
      advanceTrackingStage,
      rejectTrackingRecord,
      updateArchiveStatus,
      addArchiveItem,
      updateArchiveItem,
      addService,
      updateService,
      deleteService,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addFaq,
      updateFaq,
      deleteFaq,
      openSubmission,
      closeSubmission,
      inspectArchive,
      closeArchive,
      requestArchiveCopy,
      handleSubmitSuccess,
      goToTracking,
      goToCatalog,
      downloadTemplate,
      notify,
      clearToast,
    ]
  );

  return (
    <SapaDataContext.Provider value={dataValue}>
      <SapaUIContext.Provider value={uiValue}>
        <SapaActionsContext.Provider value={actionsValue}>
          {children}
        </SapaActionsContext.Provider>
      </SapaUIContext.Provider>
    </SapaDataContext.Provider>
  );
}

export function useSapaData(): SapaDataContextValue {
  const ctx = useContext(SapaDataContext);
  if (!ctx) {
    throw new Error("useSapaData must be used within a SapaProvider");
  }
  return ctx;
}

export function useSapaUI(): SapaUIContextValue {
  const ctx = useContext(SapaUIContext);
  if (!ctx) {
    throw new Error("useSapaUI must be used within a SapaProvider");
  }
  return ctx;
}

export function useSapaActions(): SapaActionsContextValue {
  const ctx = useContext(SapaActionsContext);
  if (!ctx) {
    throw new Error("useSapaActions must be used within a SapaProvider");
  }
  return ctx;
}

export function useSapa(): SapaContextValue {
  const data = useSapaData();
  const ui = useSapaUI();
  const actions = useSapaActions();

  return useMemo(
    () => ({
      ...data,
      ...ui,
      ...actions,
    }),
    [data, ui, actions]
  );
}
