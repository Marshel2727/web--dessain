"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Archive, Pencil, Plus, Search, X } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { useSapa } from "@/context/SapaContext";
import type { ArchiveItem, ServiceItem } from "@/types/sapa";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface AdminArchivesPanelProps {
  archives: ArchiveItem[];
  services?: ServiceItem[];
  onUpdateStatus: (
    archiveId: string,
    nextStatus: ArchiveItem["digitizedStatus"]
  ) => void;
  onAddArchive: (item: Omit<ArchiveItem, "id">) => void;
  onUpdateArchive: (archiveId: string, updates: Partial<ArchiveItem>) => void;
}

const STATUS_OPTIONS: ArchiveItem["digitizedStatus"][] = [
  "Tersedia Digital",
  "Proses Alih Media",
  "Akses Terbatas (Fisik)",
];

const STATUS_STYLES: Record<ArchiveItem["digitizedStatus"], string> = {
  "Tersedia Digital": "bg-[#E6EFEA] text-[#1F3A34] border-[#B6C9C2]",
  "Proses Alih Media": "bg-[#F3EBD9] text-[#7A5E33] border-[#D9BF8E]",
  "Akses Terbatas (Fisik)": "bg-[#EFE6D3] text-[#6B675E] border-[#D3C6AE]",
};

const CATEGORY_DEFAULT_MEDIA: Record<
  ArchiveItem["category"],
  { imageUrl: string; imageAlt: string; sourceCredit: string; sourceUrl: string; license: string }
> = {
  "Manuskrip Kuno": {
    imageUrl: "/assets/archives/naskah-lontara-galigo.webp",
    imageAlt: "Ilustrasi pratinjau manuskrip kuno koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Leiden University Libraries (NBG-Boeg 188)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:La_Galigo_item_29355-0009_(cropped2).jpg",
    license: "CC BY-SA 4.0",
  },
  "Foto Sejarah": {
    imageUrl: "/assets/archives/pelabuhan-makassar-1948.webp",
    imageAlt: "Ilustrasi pratinjau foto sejarah koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Wikimedia Commons (Nationaal Archief)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Makassar_Bedrijvigheid_in_de_haven_van_Makassar._Terwijl_de_zeilprauw_wordt_gel,_Bestanddeelnr_431-1-3.jpg",
    license: "CC0 (Public Domain)",
  },
  "Peta & Kartografi": {
    imageUrl: "/assets/archives/peta-jawa-tengah-1924.webp",
    imageAlt: "Ilustrasi pratinjau peta dan kartografi koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Leiden University Libraries",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kaart_van_Midden-Java.tif",
    license: "CC0 (Public Domain)",
  },
  "Arsip Negara": {
    imageUrl: "/assets/archives/konferensi-asia-afrika-1955.webp",
    imageAlt: "Ilustrasi pratinjau arsip negara koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Pemerintah RI & Arsip UNESCO",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Delegations_held_a_Plenary_Meeting_of_the_Economic_Section_during_the_A-A_Conference_in_Merdeka_Building,_Bandung,_on_April_20th_1955.jpg",
    license: "Public domain",
  },
  "Dokumen Autentik": {
    imageUrl: "/assets/archives/prasasti-yupa-kutai.webp",
    imageAlt: "Ilustrasi pratinjau dokumen autentik koleksi katalog digital LADS (Prasasti Yupa Kutai)",
    sourceCredit: "Wikimedia Commons, koleksi Museum Nasional Indonesia",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Museum_Nasional_11022026_Sekumpulan_Prasasti_Yupa_Kutai.jpg",
    license: "CC BY-SA 4.0",
  },
};

export function AdminArchivesPanel({
  archives,
  services: servicesProp,
  onUpdateStatus,
  onAddArchive,
  onUpdateArchive,
}: AdminArchivesPanelProps) {
  const { services: contextServices, notify } = useSapa();
  const prefersReducedMotion = useReducedMotion();
  const activeServices = servicesProp ?? contextServices;

  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArchive, setEditingArchive] = useState<ArchiveItem | null>(
    null
  );

  const [catalogCode, setCatalogCode] = useState("");
  const [title, setTitle] = useState("");
  const [era, setEra] = useState("");
  const [category, setCategory] =
    useState<ArchiveItem["category"]>("Manuskrip Kuno");
  const [digitizedStatus, setDigitizedStatus] =
    useState<ArchiveItem["digitizedStatus"]>("Tersedia Digital");
  const [originLocation, setOriginLocation] = useState("");
  const [resolution, setResolution] = useState("");
  const [condition, setCondition] = useState("");
  const [relatedServiceId, setRelatedServiceId] = useState("");
  const [summary, setSummary] = useState("");

  const resetForm = () => {
    setCatalogCode("");
    setTitle("");
    setEra("");
    setCategory("Manuskrip Kuno");
    setDigitizedStatus("Tersedia Digital");
    setOriginLocation("");
    setResolution("");
    setCondition("");
    setRelatedServiceId(activeServices[0]?.id ?? "");
    setSummary("");
  };

  const openAddModal = () => {
    resetForm();
    setEditingArchive(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ArchiveItem) => {
    setEditingArchive(item);
    setCatalogCode(item.catalogCode);
    setTitle(item.title);
    setEra(item.era);
    setCategory(item.category);
    setDigitizedStatus(item.digitizedStatus);
    setOriginLocation(item.originLocation ?? "");
    setResolution(item.resolution ?? "");
    setCondition(item.condition);
    setRelatedServiceId(item.relatedServiceId || activeServices[0]?.id || "");
    setSummary(item.summary);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    resetForm();
    setEditingArchive(null);
    setModalOpen(false);
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: archives.length };
    for (const opt of STATUS_OPTIONS) {
      counts[opt] = 0;
    }
    for (const item of archives) {
      counts[item.digitizedStatus] = (counts[item.digitizedStatus] ?? 0) + 1;
    }
    return counts;
  }, [archives]);

  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return archives.filter((item) => {
      if (statusFilter !== "Semua" && item.digitizedStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.catalogCode.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.era.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [archives, statusFilter, searchQuery]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanCode = catalogCode.trim().toUpperCase();
    const cleanTitle = title.trim();
    if (!cleanCode || !cleanTitle) {
      notify(
        "Data arsip belum lengkap",
        "Kode katalog dan judul koleksi arsip tidak boleh kosong atau hanya spasi.",
        "info"
      );
      return;
    }

    const cleanEra = era.trim();
    const cleanSummary = summary.trim();
    const cleanCondition = condition.trim();
    const cleanOrigin = originLocation.trim() || undefined;
    const cleanResolution = resolution.trim() || undefined;
    const resolvedServiceId =
      relatedServiceId ||
      editingArchive?.relatedServiceId ||
      activeServices[0]?.id ||
      "";

    if (editingArchive) {
      const mergedKeywords = Array.from(
        new Set([
          ...editingArchive.keywords.filter(
            (kw) =>
              kw !== editingArchive.category &&
              kw !== editingArchive.digitizedStatus &&
              kw !== editingArchive.catalogCode
          ),
          category,
          digitizedStatus,
          cleanCode,
        ])
      );

      onUpdateArchive(editingArchive.id, {
        catalogCode: cleanCode,
        title: cleanTitle,
        era: cleanEra || editingArchive.era || "Abad XX",
        category,
        digitizedStatus,
        condition:
          cleanCondition ||
          editingArchive.condition ||
          "Baik — Terdaftar di katalog digital LADS",
        summary: cleanSummary || editingArchive.summary,
        originLocation: cleanOrigin,
        resolution: cleanResolution,
        relatedServiceId: resolvedServiceId,
        keywords: mergedKeywords,
      });
    } else {
      onAddArchive({
        catalogCode: cleanCode,
        title: cleanTitle,
        era: cleanEra || "Abad XX",
        category,
        digitizedStatus,
        condition:
          cleanCondition || "Baik — Terdaftar di katalog digital LADS",
        summary:
          cleanSummary ||
          "Entri khazanah arsip baru yang diregistrasikan melalui Panel Admin Arsiparis.",
        originLocation: cleanOrigin,
        resolution: cleanResolution,
        relatedServiceId: resolvedServiceId,
        keywords: [category, digitizedStatus, cleanCode],
        ...CATEGORY_DEFAULT_MEDIA[category],
      });
    }

    handleCloseModal();
  };

  return (
    <div className="space-y-5">
      {/* Filter, Search & Add Bar */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Semua", ...STATUS_OPTIONS].map((opt) => {
            const active = statusFilter === opt;
            const count = statusCounts[opt] ?? 0;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                  active
                    ? "text-white border-[#1F3A34]"
                    : "bg-[#F6F1E7] text-[#6B675E] border-[#E3DACA] hover:text-[#2A2A28] hover:border-[#D3C6AE]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-archives-status-filter"
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 rounded-[7px] bg-[#1F3A34]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{opt}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? "text-[#E3DACA]" : "text-[#6B675E]/80"
                    }`}
                  >
                    ({count})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="relative w-full sm:w-64 lg:w-72">
            <Search className="w-4 h-4 text-[#6B675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode katalog, judul, atau era..."
              aria-label="Cari koleksi arsip"
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F6F1E7] border border-[#D3C6AE] text-xs text-[#2A2A28] placeholder:text-[#6B675E]/80 focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian arsip"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors cursor-pointer active:scale-[0.98]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Arsip</span>
          </button>
        </div>
      </div>

      {/* Archives Table */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3DACA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-[#1F3A34]" />
            <h2 className="font-serif text-base font-bold text-[#1F3A34]">
              Katalog Khazanah Arsip Digital ({filteredArchives.length})
            </h2>
          </div>
          <span className="text-xs text-[#6B675E] hidden sm:inline">
            Perubahan tersinkron langsung ke halaman publik{" "}
            <span className="font-mono text-[#1F3A34]">/arsip</span>
          </span>
        </div>

        {filteredArchives.length === 0 ? (
          <motion.div
            key={`empty-${statusFilter}-${searchQuery}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="p-10 text-center space-y-2.5"
          >
            <p className="text-sm text-[#6B675E]">
              Tidak ditemukan koleksi arsip yang sesuai dengan filter atau kata
              kunci pencarian.
            </p>
            {(statusFilter !== "Semua" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("Semua");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] hover:bg-[#EFE6D3] text-xs font-semibold text-[#2A2A28] transition-colors cursor-pointer active:scale-[0.98]"
              >
                Reset Filter &amp; Pencarian
              </button>
            )}
          </motion.div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="bg-[#EFE6D3]/70 [&_th]:border-b [&_th]:border-[#E3DACA] text-[11px] font-mono uppercase tracking-wider text-[#6B675E]">
                  <th className="py-3 px-3 xl:px-4">Kode Katalog</th>
                  <th className="py-3 px-3 xl:px-4">Judul Khazanah &amp; Era</th>
                  <th className="py-3 px-3 xl:px-4">Kategori</th>
                  <th className="py-3 px-3 xl:px-4">Status Alih Media</th>
                  <th className="py-3 px-3 xl:px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody
                key={statusFilter}
                className="text-sm"
              >
                {filteredArchives.map((item, index) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.18,
                      delay: Math.min(index * 0.02, 0.12),
                      ease: EDITORIAL_EASE,
                    }}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: -3,
                            transition: { duration: 0.18, ease: EDITORIAL_EASE },
                          }
                    }
                    className="admin-table-row [&_td]:border-b [&_td]:border-[#E3DACA] last:[&_td]:border-b-0 [&_td]:transition-colors"
                  >
                    <td className="py-3.5 px-3 xl:px-4 font-mono text-xs font-semibold text-[#2A2A28] whitespace-nowrap align-top">
                      {item.catalogCode}
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="relative w-16 aspect-[4/3] shrink-0 overflow-hidden rounded-sm border border-[#E3DACA] bg-[#EFE6D3]">
                          <Image
                            src={item.imageUrl}
                            alt={item.imageAlt}
                            fill
                            sizes="64px"
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2A2A28] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#6B675E] mt-0.5">
                            {item.era}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 text-xs text-[#6B675E] whitespace-nowrap align-top">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 align-top">
                      <select
                        aria-label={`Ubah status ${item.catalogCode}`}
                        value={item.digitizedStatus}
                        onChange={(e) =>
                          onUpdateStatus(
                            item.id,
                            e.target.value as ArchiveItem["digitizedStatus"]
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-md border text-xs font-semibold cursor-pointer focus:outline-none whitespace-nowrap min-w-[155px] xl:min-w-[180px] transition-colors ${
                          STATUS_STYLES[item.digitizedStatus]
                        }`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 text-right whitespace-nowrap align-top">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit arsip ${item.catalogCode}`}
                        className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:border-[#1F3A34] hover:text-[#1F3A34] text-xs font-semibold text-[#2A2A28] transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Archive Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={
          editingArchive
            ? `Edit Khazanah Arsip (${editingArchive.catalogCode})`
            : "Tambah Khazanah Arsip"
        }
        subtitle={
          editingArchive
            ? "Perubahan metadata langsung tersinkron ke katalog publik /arsip"
            : "Entri baru langsung tersinkron ke katalog publik /arsip"
        }
        icon={<Archive className="w-4 h-4 text-[#1F3A34]" />}
        maxWidthClassName="max-w-xl"
        ariaLabel={
          editingArchive
            ? `Edit Arsip ${editingArchive.catalogCode}`
            : "Tambah Koleksi Arsip Baru"
        }
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-catalog-code"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kode Katalog *
              </label>
              <input
                id="archive-catalog-code"
                type="text"
                required
                value={catalogCode}
                onChange={(e) => setCatalogCode(e.target.value)}
                placeholder="LADS-FOT-1950-021"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="archive-era"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Era / Tahun
              </label>
              <input
                id="archive-era"
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                placeholder="1950 (Pasca-Kemerdekaan)"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="archive-title"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Judul Koleksi Arsip *
            </label>
            <input
              id="archive-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Arsip Foto Kunjungan Budaya Makassar 1950"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-category"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kategori
              </label>
              <select
                id="archive-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ArchiveItem["category"])
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                <option value="Manuskrip Kuno">Manuskrip Kuno</option>
                <option value="Foto Sejarah">Foto Sejarah</option>
                <option value="Peta & Kartografi">Peta &amp; Kartografi</option>
                <option value="Arsip Negara">Arsip Negara</option>
                <option value="Dokumen Autentik">Dokumen Autentik</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="archive-status"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Status Digitalisasi
              </label>
              <select
                id="archive-status"
                value={digitizedStatus}
                onChange={(e) =>
                  setDigitizedStatus(
                    e.target.value as ArchiveItem["digitizedStatus"]
                  )
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-origin"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Lokasi Asal
              </label>
              <input
                id="archive-origin"
                type="text"
                value={originLocation}
                onChange={(e) => setOriginLocation(e.target.value)}
                placeholder="Contoh: Makassar, Sulawesi Selatan"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="archive-resolution"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Resolusi
              </label>
              <input
                id="archive-resolution"
                type="text"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                placeholder="Contoh: 600 DPI · TIFF / PDF-A"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-condition"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kondisi Fisik
              </label>
              <input
                id="archive-condition"
                type="text"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="Baik — Terdaftar di katalog digital LADS"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="archive-related-service"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Layanan Terkait
              </label>
              <select
                id="archive-related-service"
                value={relatedServiceId}
                onChange={(e) => setRelatedServiceId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                {activeServices.length === 0 ? (
                  <option value="">Belum ada layanan</option>
                ) : (
                  activeServices.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.code} — {svc.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="archive-summary"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Ringkasan Narasi
            </label>
            <textarea
              id="archive-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Deskripsi singkat isi dokumen sejarah..."
              className="w-full p-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E3DACA]">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 rounded-lg border border-[#D3C6AE] text-xs font-semibold text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#F6F1E7] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {editingArchive ? "Simpan Perubahan" : "Simpan ke Katalog"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
