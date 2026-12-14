"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import {
  AdminConfirmDialog,
  AdminModal,
} from "@/components/admin/AdminModal";
import { useSapa } from "@/context/SapaContext";
import type { ServiceCategory, ServiceItem } from "@/types/sapa";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface AdminServicesPanelProps {
  services: ServiceItem[];
  onAddService: (item: Omit<ServiceItem, "id">) => void;
  onUpdateService: (id: string, updates: Partial<ServiceItem>) => void;
  onDeleteService: (id: string) => void;
}

const SERVICE_CATEGORY_OPTIONS: ServiceCategory[] = [
  "Akses Publik",
  "Akademik & Pers",
  "Konservasi",
  "Fasilitas Publik",
  "Legalitas",
  "Transformasi Digital",
];

const CATEGORY_DEFAULT_SERVICE_MEDIA: Record<
  ServiceCategory,
  Pick<
    ServiceItem,
    | "iconName"
    | "imageUrl"
    | "imageAlt"
    | "sourceCredit"
    | "sourceUrl"
    | "license"
  >
> = {
  "Akses Publik": {
    iconName: "file-text",
    imageUrl: "/assets/services/salinan-arsip.webp",
    imageAlt:
      "Foto lawas, bundel amplop arsip terikat tali rami, dan surat tulisan tangan bersejarah di atas meja kerja arsip",
    sourceCredit: "Pexels / Suzy Hazelwood",
    sourceUrl:
      "https://www.pexels.com/photo/close-up-shot-a-stack-of-letters-5207601/",
    license: "Pexels License",
  },
  "Akademik & Pers": {
    iconName: "book-open",
    imageUrl: "/assets/services/izin-riset.webp",
    imageAlt:
      "Ruang baca perpustakaan bersejarah dengan lengkungan kayu dan rak tinggi berisi koleksi jilid arsip klasik",
    sourceCredit: "Pexels / Ann Marie Ludlow",
    sourceUrl:
      "https://www.pexels.com/photo/low-angle-photography-of-library-1296000/",
    license: "Pexels License",
  },
  Konservasi: {
    iconName: "shield-check",
    imageUrl: "/assets/services/restorasi-dokumen.webp",
    imageAlt:
      "Manuskrip kuno dan buku antik terbuka di atas penopang kayu untuk pemeriksaan dan konservasi naskah",
    sourceCredit: "Unsplash / Bernd Dittrich",
    sourceUrl:
      "https://unsplash.com/photos/an-old-book-and-ancient-manuscript-on-display-qJ8zcLobRg4",
    license: "Unsplash License",
  },
  "Fasilitas Publik": {
    iconName: "building",
    imageUrl: "/assets/services/ruang-pameran-aula.webp",
    imageAlt:
      "Galeri pameran museum bernuansa batu pasir hangat dengan arsitektur lengkung klasik, vitrin pajang, dan pencahayaan hangat",
    sourceCredit: "Pexels / Michael D Beckwith",
    sourceUrl:
      "https://www.pexels.com/photo/elegant-interior-of-art-gallery-in-scotland-31267774/",
    license: "Pexels License",
  },
  Legalitas: {
    iconName: "stamp",
    imageUrl: "/assets/services/validasi-autentikasi.webp",
    imageAlt:
      "Amplop dokumen bersegel lilin perunggu, stempel kuningan, dan mesin tik klasik bernuansa teal di atas kertas perkamen",
    sourceCredit: "Unsplash / Ranurte",
    sourceUrl:
      "https://unsplash.com/photos/envelopes-typewriter-and-wax-seals-are-arranged-Prtz_RA7jvA",
    license: "Unsplash License",
  },
  "Transformasi Digital": {
    iconName: "scan-line",
    imageUrl: "/assets/services/alih-media-digitalisasi.webp",
    imageAlt:
      "Tumpukan bundel dokumen arsip tertata rapi terikat tali biru teal untuk proses alih media dan digitalisasi instansi",
    sourceCredit: "Pexels / Božo Gunjajević",
    sourceUrl:
      "https://www.pexels.com/photo/organized-stacks-of-paper-bound-with-string-34568328/",
    license: "Pexels License",
  },
};

export function AdminServicesPanel({
  services,
  onAddService,
  onUpdateService,
  onDeleteService,
}: AdminServicesPanelProps) {
  const { notify } = useSapa();
  const prefersReducedMotion = useReducedMotion();
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null
  );
  const [deletingService, setDeletingService] = useState<ServiceItem | null>(
    null
  );

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("Akses Publik");
  const [estimatedTime, setEstimatedTime] = useState("2 Hari Kerja");
  const [fee, setFee] = useState("Gratis");
  const [outputFormat, setOutputFormat] = useState(
    "Dokumen Digital PDF bertanda TTE BSrE"
  );
  const [shortDescription, setShortDescription] = useState("");
  const [requirementsText, setRequirementsText] = useState("");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: services.length };
    for (const opt of SERVICE_CATEGORY_OPTIONS) {
      counts[opt] = 0;
    }
    for (const item of services) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [services]);

  const filteredServices = useMemo(() => {
    if (categoryFilter === "Semua") return services;
    return services.filter((item) => item.category === categoryFilter);
  }, [services, categoryFilter]);

  const getNextServiceCode = () => {
    const nextNumber =
      Math.max(
        0,
        ...services.map((s) => Number(s.code.replace(/\D/g, "")) || 0)
      ) + 1;
    return `LAY-${String(nextNumber).padStart(2, "0")}`;
  };

  const openAddModal = () => {
    setEditingService(null);
    setCode(getNextServiceCode());
    setName("");
    setCategory("Akses Publik");
    setEstimatedTime("2 Hari Kerja");
    setFee("Gratis");
    setOutputFormat("Dokumen Digital PDF bertanda TTE BSrE");
    setShortDescription("");
    setRequirementsText(
      "Identitas pemohon (KTP/Paspor) yang masih berlaku\nSurat permohonan resmi dari pemohon atau instansi"
    );
    setModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingService(service);
    setCode(service.code);
    setName(service.name);
    setCategory(service.category);
    setEstimatedTime(service.estimatedTime);
    setFee(service.fee);
    setOutputFormat(service.outputFormat);
    setShortDescription(service.shortDescription);
    setRequirementsText(service.requirements.join("\n"));
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    const cleanEstimatedTime = estimatedTime.trim();
    if (!cleanCode || !cleanName || !cleanEstimatedTime) {
      notify(
        "Data layanan belum lengkap",
        "Kode layanan, nama layanan, dan estimasi waktu (SLA) tidak boleh kosong atau hanya spasi.",
        "info"
      );
      return;
    }

    const parsedRequirements = requirementsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const safeRequirements =
      parsedRequirements.length > 0
        ? parsedRequirements
        : ["Identitas pemohon (KTP/Paspor) yang masih berlaku"];

    const cleanFee = fee.trim() || "Gratis";
    const cleanOutputFormat =
      outputFormat.trim() || "Dokumen Digital PDF bertanda TTE BSrE";
    const cleanDescription =
      shortDescription.trim() ||
      "Layanan administrasi dan kearsipan daring resmi Lembaga Arsip & Dokumentasi Sejarah (LADS).";

    if (editingService) {
      onUpdateService(editingService.id, {
        code: cleanCode,
        name: cleanName,
        category,
        estimatedTime: cleanEstimatedTime,
        fee: cleanFee,
        outputFormat: cleanOutputFormat,
        shortDescription: cleanDescription,
        requirements: safeRequirements,
        ...(editingService.category !== category
          ? { iconName: CATEGORY_DEFAULT_SERVICE_MEDIA[category].iconName }
          : {}),
      });
    } else {
      const media = CATEGORY_DEFAULT_SERVICE_MEDIA[category];
      onAddService({
        code: cleanCode,
        name: cleanName,
        category,
        estimatedTime: cleanEstimatedTime,
        shortDescription: cleanDescription,
        requirements: safeRequirements,
        outputFormat: cleanOutputFormat,
        fee: cleanFee,
        keywords: [cleanName, category, cleanCode],
        ...media,
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Filter & Add Bar */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Semua", ...SERVICE_CATEGORY_OPTIONS].map((opt) => {
            const active = categoryFilter === opt;
            const count = categoryCounts[opt] ?? 0;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setCategoryFilter(opt)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                  active
                    ? "text-white border-[#1F3A34]"
                    : "bg-[#F6F1E7] text-[#6B675E] border-[#E3DACA] hover:text-[#2A2A28] hover:border-[#D3C6AE]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-services-category-filter"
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

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Layanan</span>
        </button>
      </div>

      {/* Services Table */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3DACA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1F3A34]" />
            <h2 className="font-serif text-base font-bold text-[#1F3A34]">
              Katalog Layanan Administrasi &amp; Kearsipan (
              {filteredServices.length})
            </h2>
          </div>
          <span className="text-xs text-[#6B675E] hidden sm:inline">
            Perubahan tersinkron langsung ke halaman publik{" "}
            <span className="font-mono text-[#1F3A34]">/layanan</span>
          </span>
        </div>

        {filteredServices.length === 0 ? (
          <motion.div
            key={`empty-${categoryFilter}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="p-10 text-center text-sm text-[#6B675E]"
          >
            Belum ada layanan pada kategori filter ini.
          </motion.div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="bg-[#EFE6D3]/70 [&_th]:border-b [&_th]:border-[#E3DACA] text-[11px] font-mono uppercase tracking-wider text-[#6B675E]">
                  <th className="py-3 px-3 xl:px-4">Kode</th>
                  <th className="py-3 px-3 xl:px-4">Layanan &amp; Deskripsi</th>
                  <th className="py-3 px-3 xl:px-4">Kategori</th>
                  <th className="py-3 px-3 xl:px-4">Estimasi SLA</th>
                  <th className="py-3 px-3 xl:px-4">Biaya &amp; Syarat</th>
                  <th className="py-3 px-3 xl:px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody
                key={categoryFilter}
                className="text-sm"
              >
                {filteredServices.map((service, index) => (
                  <motion.tr
                    key={service.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: -3,
                            transition: { duration: 0.18, ease: EDITORIAL_EASE },
                          }
                    }
                    transition={{
                      duration: 0.18,
                      delay: Math.min(index * 0.02, 0.12),
                      ease: EDITORIAL_EASE,
                    }}
                    className="admin-table-row [&_td]:border-b [&_td]:border-[#E3DACA] last:[&_td]:border-b-0 [&_td]:transition-colors"
                  >
                    <td className="py-3.5 px-3 xl:px-4 font-mono text-xs font-bold text-[#2A2A28] whitespace-nowrap align-top">
                      {service.code}
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 max-w-md align-top">
                      <div className="flex items-start gap-3">
                        <div className="hidden xl:block relative w-20 aspect-[16/9] shrink-0 overflow-hidden rounded-sm border border-[#E3DACA] bg-[#EFE6D3]">
                          <Image
                            src={service.imageUrl}
                            alt={service.imageAlt}
                            fill
                            sizes="80px"
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2A2A28] leading-snug">
                            {service.name}
                          </p>
                          <p className="text-xs text-[#6B675E] mt-1 line-clamp-2">
                            {service.shortDescription}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap align-top">
                      <span className="inline-block px-2.5 py-0.5 rounded-sm bg-[#E6EFEA] text-[#1F3A34] text-xs font-semibold">
                        {service.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap align-top">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#F3EBD9] border border-[#B08D57]/25 text-[#7A5E33] text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {service.estimatedTime}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 align-top">
                      <p className="text-xs font-medium text-[#2A2A28]">
                        {service.fee}
                      </p>
                      <p className="text-[11px] font-mono text-[#6B675E] mt-0.5">
                        {service.requirements.length} syarat berkas
                      </p>
                    </td>
                    <td className="py-3.5 px-3 xl:px-4 text-right whitespace-nowrap align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(service)}
                          className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:border-[#1F3A34] hover:text-[#1F3A34] text-xs font-semibold text-[#2A2A28] transition-colors cursor-pointer active:scale-[0.98]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingService(service)}
                          className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-lg border border-[#E3DACA] bg-[#F6F1E7] hover:bg-[#F8E7E3] hover:border-[#E5B4AC] hover:text-[#B3402E] text-xs font-semibold text-[#6B675E] transition-colors cursor-pointer active:scale-[0.98]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Service Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingService
            ? `Edit Layanan (${editingService.code})`
            : "Tambah Layanan Baru"
        }
        subtitle="Perubahan langsung diperbarui di katalog publik & formulir pengajuan"
        icon={<Layers className="w-4 h-4 text-[#1F3A34]" />}
        maxWidthClassName="max-w-xl"
        ariaLabel={
          editingService
            ? `Edit Layanan ${editingService.code}`
            : "Tambah Layanan Baru"
        }
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="admin-service-code"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kode Layanan
              </label>
              <input
                id="admin-service-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="LAY-07"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm font-mono focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="admin-service-category"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Kategori Layanan
              </label>
              <select
                id="admin-service-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ServiceCategory)
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] cursor-pointer transition-colors"
              >
                {SERVICE_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-service-name"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Nama Layanan
            </label>
            <input
              id="admin-service-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Legalisasi Salinan Peta Historis"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="admin-service-sla"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Estimasi Waktu (SLA)
              </label>
              <input
                id="admin-service-sla"
                type="text"
                required
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                placeholder="Contoh: 2 Hari Kerja"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="admin-service-fee"
                className="block text-xs font-semibold text-[#2A2A28] mb-1"
              >
                Tarif / Biaya Layanan
              </label>
              <input
                id="admin-service-fee"
                type="text"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="Contoh: Gratis (Non-komersial)"
                className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-service-output"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Format Keluaran
            </label>
            <input
              id="admin-service-output"
              type="text"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              placeholder="Dokumen Digital PDF bertanda TTE BSrE"
              className="w-full h-10 px-3 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="admin-service-description"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="admin-service-description"
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Ringkasan cakupan layanan dan manfaat alih media..."
              className="w-full px-3 py-2 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="admin-service-requirements"
              className="block text-xs font-semibold text-[#2A2A28] mb-1"
            >
              Daftar Syarat Berkas (1 syarat per baris)
            </label>
            <textarea
              id="admin-service-requirements"
              rows={3}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              placeholder="Identitas pemohon (KTP/Paspor)&#10;Surat pengantar resmi"
              className="w-full px-3 py-2 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
            />
          </div>

          <div className="pt-3 border-t border-[#E3DACA] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D3C6AE] text-xs font-semibold text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#F6F1E7] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1F3A34] hover:bg-[#132622] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {editingService ? "Simpan Perubahan" : "Simpan Layanan"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Delete Service Confirmation */}
      <AdminConfirmDialog
        isOpen={Boolean(deletingService)}
        onClose={() => setDeletingService(null)}
        onConfirm={() => {
          if (deletingService) {
            onDeleteService(deletingService.id);
            setDeletingService(null);
          }
        }}
        title="Hapus Layanan dari Katalog?"
        description={
          deletingService
            ? `Layanan ${deletingService.code} — "${deletingService.name}" akan dihapus dari katalog publik dan formulir pengajuan.`
            : ""
        }
        confirmLabel="Hapus Layanan"
        cancelLabel="Batal"
      />
    </div>
  );
}
