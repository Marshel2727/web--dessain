"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
} from "lucide-react";
import { SERVICES } from "@/data/services";
import type { ArchiveItem, ServiceItem, TrackingRecord } from "@/types/sapa";

export interface AdminOverviewPanelProps {
  records: Record<string, TrackingRecord>;
  archives: ArchiveItem[];
  services?: ServiceItem[];
  onInspectReceipt: (receiptNumber: string) => void;
}

const ARCHIVE_STATUS_COLORS: Record<ArchiveItem["digitizedStatus"], string> = {
  "Tersedia Digital": "#143A3B",
  "Proses Alih Media": "#B4692D",
  "Akses Terbatas (Fisik)": "#8C8578",
};

const STAGE_BADGE_MAP: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-[#EDF3F8] text-[#1F4769] border-[#B7CCE0]",
  2: "bg-[#F7EDE3] text-[#8C4E1D] border-[#E3C5AB]",
  3: "bg-[#E8F0EF] text-[#143A3B] border-[#B3CCC9]",
  4: "bg-[#E9F3EE] text-[#1A5236] border-[#B4D6C4]",
};

export function AdminOverviewPanel({
  records,
  archives,
  services = SERVICES,
  onInspectReceipt,
}: AdminOverviewPanelProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const recordList = useMemo(() => Object.values(records), [records]);

  const kpis = useMemo(() => {
    const total = recordList.length;
    const waiting = recordList.filter((r) => r.currentStep === 1).length;
    const processing = recordList.filter(
      (r) => r.currentStep === 2 || r.currentStep === 3
    ).length;
    const completed = recordList.filter((r) => r.currentStep === 4).length;
    return { total, waiting, processing, completed };
  }, [recordList]);

  const serviceDistribution = useMemo(() => {
    return services.map((service) => {
      const count = recordList.filter((r) => r.serviceId === service.id).length;
      return {
        code: service.code,
        name: service.name,
        jumlah: count,
      };
    });
  }, [recordList, services]);

  const archiveStatusData = useMemo(() => {
    const counts: Record<ArchiveItem["digitizedStatus"], number> = {
      "Tersedia Digital": 0,
      "Proses Alih Media": 0,
      "Akses Terbatas (Fisik)": 0,
    };
    for (const item of archives) {
      counts[item.digitizedStatus] += 1;
    }
    return (
      Object.keys(counts) as Array<ArchiveItem["digitizedStatus"]>
    ).map((status) => ({
      name: status,
      value: counts[status],
      color: ARCHIVE_STATUS_COLORS[status],
    }));
  }, [archives]);

  const recentQueue = useMemo(() => recordList.slice(0, 3), [recordList]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F5B52]">
              Total Permohonan
            </span>
            <FileText className="w-4 h-4 text-[#143A3B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#1C1B18] tabular-nums">
            {kpis.total}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5B52]">
            Tersinkron dengan portal publik
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F5B52]">
              Menunggu Verifikasi
            </span>
            <Clock className="w-4 h-4 text-[#2B5B84]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#2B5B84] tabular-nums">
            {kpis.waiting}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5B52]">
            Tahap 1 · Baru diajukan
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F5B52]">
              Alih Media &amp; TTE
            </span>
            <Layers className="w-4 h-4 text-[#B4692D]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#B4692D] tabular-nums">
            {kpis.processing}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5B52]">
            Tahap 2–3 · Sedang diproses
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5F5B52]">
              Selesai TTE
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#246A47]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#246A47] tabular-nums">
            {kpis.completed}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5B52]">
            Tahap 4 · Siap diunduh pemohon
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1C1B18]">
                Distribusi Permohonan per Layanan
              </h2>
              <p className="text-xs text-[#5F5B52]">
                Jumlah berkas aktif berdasarkan kode layanan LADS
              </p>
            </div>
          </div>
          <div className="h-[230px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={serviceDistribution}
                  margin={{ top: 8, right: 12, left: -18, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E4DFD3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="code"
                    tick={{ fill: "#5F5B52", fontSize: 11 }}
                    axisLine={{ stroke: "#E4DFD3" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#5F5B52", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F7F5F0" }}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #CFC8B8",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#1C1B18",
                    }}
                    formatter={(value) => [`${value} berkas`, "Permohonan"]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.name ?? ""
                    }
                  />
                  <Bar
                    dataKey="jumlah"
                    fill="#143A3B"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#F7F5F0] animate-pulse" />
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1C1B18]">
              Status Digitalisasi Arsip
            </h2>
            <p className="text-xs text-[#5F5B52]">
              Total {archives.length} khazanah terdaftar di katalog
            </p>
          </div>

          <div className="h-[175px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={archiveStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    {archiveStatusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #CFC8B8",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#1C1B18",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#F7F5F0] animate-pulse" />
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#E4DFD3]">
            {archiveStatusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="inline-flex items-center gap-2 text-[#1C1B18]">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-[#1C1B18] tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Queue */}
      <div className="bg-[#FFFFFF] border border-[#E4DFD3] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1C1B18]">
              Antrean Permohonan Terbaru
            </h2>
            <p className="text-xs text-[#5F5B52]">
              Pilih permohonan untuk memproses verifikasi tahap berikutnya
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E4DFD3]">
          {recentQueue.map((record) => {
            const stageTitle =
              record.stages.find((s) => s.step === record.currentStep)?.title ??
              "";
            return (
              <div
                key={record.receiptNumber}
                className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1C1B18]">
                      {record.receiptNumber}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        STAGE_BADGE_MAP[record.currentStep]
                      }`}
                    >
                      Tahap {record.currentStep}/4 · {stageTitle}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#1C1B18] mt-1 truncate">
                    {record.applicantName} ·{" "}
                    <span className="text-[#5F5B52] font-normal">
                      {record.serviceName}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectReceipt(record.receiptNumber)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFECE4] hover:bg-[#143A3B] text-[#1C1B18] hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <span>Tinjau</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
