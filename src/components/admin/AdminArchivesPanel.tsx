"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { Archive, Plus, X } from "lucide-react";
import { SERVICES } from "@/data/services";
import type { ArchiveItem } from "@/types/sapa";

export interface AdminArchivesPanelProps {
  archives: ArchiveItem[];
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
};

export function AdminArchivesPanel({
  archives,
  onUpdateStatus,
  onAddArchive,
}: AdminArchivesPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [modalOpen, setModalOpen] = useState(false);

  const [catalogCode, setCatalogCode] = useState("");
  const [title, setTitle] = useState("");
  const [era, setEra] = useState("");
  const [category, setCategory] =
    useState<ArchiveItem["category"]>("Manuskrip Kuno");
  const [digitizedStatus, setDigitizedStatus] =
    useState<ArchiveItem["digitizedStatus"]>("Tersedia Digital");
  const [condition, setCondition] = useState("");
  const [summary, setSummary] = useState("");

  const filteredArchives = useMemo(() => {
    if (statusFilter === "Semua") return archives;
    return archives.filter((item) => item.digitizedStatus === statusFilter);
  }, [archives, statusFilter]);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!catalogCode.trim() || !title.trim()) return;

    onAddArchive({
      catalogCode: catalogCode.trim().toUpperCase(),
      title: title.trim(),
      era: era.trim() || "Abad XX",
      category,
      digitizedStatus,
      condition:
        condition.trim() || "Baik — Terdaftar di katalog digital LADS",
      summary:
        summary.trim() ||
        "Entri khazanah arsip baru yang diregistrasikan melalui Panel Admin Arsiparis.",
      relatedServiceId: SERVICES[0]?.id ?? "salinan-arsip-sejarah",
      keywords: [category, digitizedStatus, catalogCode.trim()],
      ...CATEGORY_DEFAULT_MEDIA[category],
    });

    setCatalogCode("");
    setTitle("");
    setEra("");
    setCondition("");
    setSummary("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Filter & Add Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Semua", ...STATUS_OPTIONS].map((opt) => {
            const active = statusFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#143A3B] text-white border-[#143A3B]"
                    : "bg-[#F7F5F0] text-[#5F5B52] border-[#E4DFD3] hover:text-[#1C1B18]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Arsip</span>
        </button>
      </div>

      {/* Archives Table */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl overflow-hidden">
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
            <tbody className="divide-y divide-[#E4DFD3] text-sm">
              {filteredArchives.map((item) => (
                <tr
                  key={item.id}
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
                      className={`px-2.5 py-1.5 rounded-md border text-xs font-semibold cursor-pointer focus:outline-none whitespace-nowrap min-w-[180px] ${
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Archive Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Koleksi Arsip Baru"
        >
          <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#CFC8B8] rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFECE4] border-b border-[#E4DFD3] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Archive className="w-4 h-4 text-[#143A3B]" />
                <h3 className="font-serif text-lg font-bold text-[#1C1B18]">
                  Tambah Khazanah Arsip
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1 rounded-md text-[#5F5B52] hover:text-[#1C1B18] hover:bg-[#E4DFD3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                    Kode Katalog *
                  </label>
                  <input
                    type="text"
                    required
                    value={catalogCode}
                    onChange={(e) => setCatalogCode(e.target.value)}
                    placeholder="LADS-FOT-1950-021"
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] font-mono text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                    Era / Tahun
                  </label>
                  <input
                    type="text"
                    value={era}
                    onChange={(e) => setEra(e.target.value)}
                    placeholder="1950 (Pasca-Kemerdekaan)"
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                  Judul Koleksi Arsip *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Arsip Foto Kunjungan Budaya Makassar 1950"
                  className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-sm text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ArchiveItem["category"])
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B]"
                  >
                    <option value="Manuskrip Kuno">Manuskrip Kuno</option>
                    <option value="Foto Sejarah">Foto Sejarah</option>
                    <option value="Peta & Kartografi">Peta &amp; Kartografi</option>
                    <option value="Arsip Negara">Arsip Negara</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                    Status Digitalisasi
                  </label>
                  <select
                    value={digitizedStatus}
                    onChange={(e) =>
                      setDigitizedStatus(
                        e.target.value as ArchiveItem["digitizedStatus"]
                      )
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B]"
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
                <label className="block text-xs font-semibold text-[#1C1B18] mb-1">
                  Ringkasan Narasi
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Deskripsi singkat isi dokumen sejarah..."
                  className="w-full p-3 rounded-lg border border-[#CFC8B8] bg-[#F7F5F0] text-xs text-[#1C1B18] focus:outline-none focus:border-[#143A3B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#CFC8B8] text-xs font-semibold text-[#5F5B52] hover:text-[#1C1B18] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan ke Katalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
