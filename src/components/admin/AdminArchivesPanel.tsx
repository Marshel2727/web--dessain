"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Archive, Plus, Search, X } from "lucide-react";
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
}

const STATUS_OPTIONS: ArchiveItem["digitizedStatus"][] = [
  "Tersedia Digital",
  "Proses Alih Media",
  "Akses Terbatas (Fisik)",
];

const STATUS_STYLES: Record<ArchiveItem["digitizedStatus"], string> = {
  "Tersedia Digital": "bg-[#E8F0EF] text-[#143A3B] border-[#B3CCC9]",
  "Proses Alih Media": "bg-[#F7EDE3] text-[#945421] border-[#E3C5AB]",
  "Akses Terbatas (Fisik)": "bg-[#EFECE4] text-[#5F5B52] border-[#CFC8B8]",
};

const CATEGORY_DEFAULT_MEDIA: Record<
  ArchiveItem["category"],
  { imageUrl: string; imageAlt: string; sourceCredit: string; sourceUrl: string; license: string }
> = {
  "Manuskrip Kuno": {
    imageUrl: "/assets/archives/naskah-lontara-galigo.jpg",
    imageAlt: "Ilustrasi pratinjau manuskrip kuno koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Leiden University Libraries (NBG-Boeg 188)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:La_Galigo_item_29355-0009_(cropped2).jpg",
    license: "CC BY-SA 4.0",
  },
  "Foto Sejarah": {
    imageUrl: "/assets/archives/pelabuhan-makassar-1948.jpg",
    imageAlt: "Ilustrasi pratinjau foto sejarah koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Wikimedia Commons (Nationaal Archief)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Makassar_Bedrijvigheid_in_de_haven_van_Makassar._Terwijl_de_zeilprauw_wordt_gel,_Bestanddeelnr_431-1-3.jpg",
    license: "CC0 (Public Domain)",
  },
  "Peta & Kartografi": {
    imageUrl: "/assets/archives/peta-jawa-tengah-1924.jpg",
    imageAlt: "Ilustrasi pratinjau peta dan kartografi koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Leiden University Libraries",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kaart_van_Midden-Java.tif",
    license: "CC0 (Public Domain)",
  },
  "Arsip Negara": {
    imageUrl: "/assets/archives/konferensi-asia-afrika-1955.jpg",
    imageAlt: "Ilustrasi pratinjau arsip negara koleksi katalog digital LADS",
    sourceCredit: "Koleksi Kurasi LADS / Pemerintah RI & Arsip UNESCO",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Delegations_held_a_Plenary_Meeting_of_the_Economic_Section_during_the_A-A_Conference_in_Merdeka_Building,_Bandung,_on_April_20th_1955.jpg",
    license: "Public domain",
  },
  "Dokumen Autentik": {
    imageUrl: "/assets/archives/prasasti-yupa-kutai.jpg",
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
}: AdminArchivesPanelProps) {
  const { services: contextServices, notify } = useSapa();
  const activeServices = servicesProp ?? contextServices;

  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [catalogCode, setCatalogCode] = useState("");
  const [title, setTitle] = useState("");
  const [era, setEra] = useState("");
  const [category, setCategory] =
    useState<ArchiveItem["category"]>("Manuskrip Kuno");
  const [digitizedStatus, setDigitizedStatus] =
    useState<ArchiveItem["digitizedStatus"]>("Tersedia Digital");
  const [summary, setSummary] = useState("");

  const resetForm = () => {
    setCatalogCode("");
    setTitle("");
    setEra("");
    setCategory("Manuskrip Kuno");
    setDigitizedStatus("Tersedia Digital");
    setSummary("");
  };

  const handleCloseModal = () => {
    resetForm();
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

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!catalogCode.trim() || !title.trim()) {
      notify(
        "Data arsip belum lengkap",
        "Kode katalog dan judul koleksi arsip tidak boleh kosong atau hanya spasi.",
        "info"
      );
      return;
    }

    onAddArchive({
      catalogCode: catalogCode.trim().toUpperCase(),
      title: title.trim(),
      era: era.trim() || "Abad XX",
      category,
      digitizedStatus,
      condition: "Baik — Terdaftar di katalog digital LADS",
      summary:
        summary.trim() ||
        "Entri khazanah arsip baru yang diregistrasikan melalui Panel Admin Arsiparis.",
      relatedServiceId: activeServices[0]?.id ?? "",
      keywords: [category, digitizedStatus, catalogCode.trim()],
      ...CATEGORY_DEFAULT_MEDIA[category],
    });

    handleCloseModal();
  };

  return (
    <div className="space-y-5">
      {/* Filter, Search & Add Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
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
                    ? "text-white border-[#143A3B]"
                    : "bg-[#F7F5F0] text-[#5F5B52] border-[#E4DFD3] hover:text-[#1C1B18] hover:border-[#CFC8B8]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-archives-status-filter"
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 rounded-[7px] bg-[#143A3B]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{opt}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? "text-[#E4DFD3]" : "text-[#5F5B52]/80"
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
            <Search className="w-4 h-4 text-[#5F5B52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode katalog, judul, atau era..."
              aria-label="Cari koleksi arsip"
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F7F5F0] border border-[#CFC8B8] text-xs text-[#1C1B18] placeholder:text-[#5F5B52]/80 focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian arsip"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer active:scale-[0.98]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Arsip</span>
          </button>
        </div>
      </div>

      {/* Archives Table */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4DFD3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-[#143A3B]" />
            <h2 className="font-serif text-base font-bold text-[#1C1B18]">
              Katalog Khazanah Arsip Digital ({filteredArchives.length})
            </h2>
          </div>
          <span className="text-xs text-[#5F5B52] hidden sm:inline">
            Perubahan tersinkron langsung ke halaman publik{" "}
            <span className="font-mono text-[#143A3B]">/arsip</span>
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
            <p className="text-sm text-[#5F5B52]">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] hover:bg-[#EFECE4] text-xs font-semibold text-[#1C1B18] transition-colors cursor-pointer active:scale-[0.98]"
              >
                Reset Filter &amp; Pencarian
              </button>
            )}
          </motion.div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EFECE4]/70 border-b border-[#E4DFD3] text-[11px] font-mono uppercase tracking-wider text-[#5F5B52]">
                  <th className="py-3 px-4">Kode Katalog</th>
                  <th className="py-3 px-4">Judul Khazanah &amp; Era</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Status Alih Media</th>
                </tr>
              </thead>
              <tbody
                key={statusFilter}
                className="divide-y divide-[#E4DFD3] text-sm"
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
                    className="hover:bg-[#F7F5F0]/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1C1B18] whitespace-nowrap align-top">
                      {item.catalogCode}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="relative w-16 aspect-[4/3] shrink-0 overflow-hidden rounded-sm border border-[#E4DFD3] bg-[#EFECE4]">
                          <Image
                            src={item.imageUrl}
                            alt={item.imageAlt}
                            fill
                            sizes="64px"
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1C1B18] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#5F5B52] mt-0.5">
                            {item.era}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5F5B52] whitespace-nowrap align-top">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        aria-label={`Ubah status ${item.catalogCode}`}
                        value={item.digitizedStatus}
                        onChange={(e) =>
                          onUpdateStatus(
                            item.id,
                            e.target.value as ArchiveItem["digitizedStatus"]
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-md border text-xs font-semibold cursor-pointer focus:outline-none whitespace-nowrap min-w-[180px] transition-colors ${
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
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Archive Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title="Tambah Khazanah Arsip"
        subtitle="Entri baru langsung tersinkron ke katalog publik /arsip"
        icon={<Archive className="w-4 h-4 text-[#143A3B]" />}
        maxWidthClassName="max-w-lg"
        ariaLabel="Tambah Koleksi Arsip Baru"
      >
        <form onSubmit={handleCreate} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-catalog-code"
                className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] font-mono text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="archive-era"
                className="block text-xs font-semibold text-[#1C1B18] mb-1"
              >
                Era / Tahun
              </label>
              <input
                id="archive-era"
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                placeholder="1950 (Pasca-Kemerdekaan)"
                className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="archive-title"
              className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
              className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-sm text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="archive-category"
                className="block text-xs font-semibold text-[#1C1B18] mb-1"
              >
                Kategori
              </label>
              <select
                id="archive-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ArchiveItem["category"])
                }
                className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] cursor-pointer transition-colors"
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
                className="block text-xs font-semibold text-[#1C1B18] mb-1"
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
                className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] cursor-pointer transition-colors"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="archive-summary"
              className="block text-xs font-semibold text-[#1C1B18] mb-1"
            >
              Ringkasan Narasi
            </label>
            <textarea
              id="archive-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Deskripsi singkat isi dokumen sejarah..."
              className="w-full p-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 rounded-lg border border-[#CFC8B8] text-xs font-semibold text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#F7F5F0] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              Simpan ke Katalog
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
