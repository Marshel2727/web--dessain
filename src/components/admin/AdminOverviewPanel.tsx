"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
import type { AdminStageFilter } from "@/components/admin/AdminRequestsPanel";
import type { ArchiveItem, ServiceItem, TrackingRecord } from "@/types/sapa";

export interface AdminOverviewPanelProps {
  records: Record<string, TrackingRecord>;
  archives: ArchiveItem[];
  services?: ServiceItem[];
  onInspectReceipt: (receiptNumber: string) => void;
  onNavigateRequests?: (stageFilter?: AdminStageFilter) => void;
}

const ARCHIVAL_EASE = [0.22, 1, 0.36, 1] as const;

const ARCHIVE_STATUS_COLORS: Record<ArchiveItem["digitizedStatus"], string> = {
  "Tersedia Digital": "#1F3A34",
  "Proses Alih Media": "#B08D57",
  "Akses Terbatas (Fisik)": "#6B675E",
};

const STAGE_BADGE_MAP: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-[#EFE6D3] text-[#2C4C45] border-[#D3C6AE]",
  2: "bg-[#F3EBD9] text-[#7A5E33] border-[#D9BF8E]",
  3: "bg-[#E6EFEA] text-[#1F3A34] border-[#B6C9C2]",
  4: "bg-[#E6F0E8] text-[#285A3D] border-[#B6D4BE]",
};

function useCountUp(target: number, durationMs = 420): number {
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = target;
      return;
    }

    const startValue = currentRef.current;
    const diff = target - startValue;
    let frameId = 0;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + diff * eased);
      currentRef.current = next;
      setValue(next);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [target, durationMs, prefersReducedMotion]);

  return prefersReducedMotion ? target : value;
}

export function AdminOverviewPanel({
  records,
  archives,
  services = SERVICES,
  onInspectReceipt,
  onNavigateRequests,
}: AdminOverviewPanelProps) {
  const [mounted, setMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const recordList = useMemo(() => Object.values(records), [records]);

  const kpis = useMemo(() => {
    const total = recordList.length;
    const waiting = recordList.filter(
      (r) => r.status !== "rejected" && r.currentStep === 1
    ).length;
    const processing = recordList.filter(
      (r) =>
        r.status !== "rejected" &&
        (r.currentStep === 2 || r.currentStep === 3)
    ).length;
    const completed = recordList.filter(
      (r) => r.status !== "rejected" && r.currentStep === 4
    ).length;
    return { total, waiting, processing, completed };
  }, [recordList]);

  const animatedTotal = useCountUp(kpis.total);
  const animatedWaiting = useCountUp(kpis.waiting);
  const animatedProcessing = useCountUp(kpis.processing);
  const animatedCompleted = useCountUp(kpis.completed);

  const kpiCards = useMemo(() => {
    const safeRatio = (count: number) =>
      kpis.total > 0 ? Math.round((count / kpis.total) * 100) : 0;

    return [
      {
        id: "total",
        label: "Total Permohonan",
        value: animatedTotal,
        ratio: kpis.total > 0 ? 100 : 0,
        subtitle: "Tersinkron dengan portal publik",
        icon: FileText,
        iconBg: "bg-[#E6EFEA]",
        iconColor: "text-[#1F3A34]",
        valueColor: "text-[#2A2A28]",
        barColor: "#1F3A34",
        onClick: () => onNavigateRequests?.("all"),
      },
      {
        id: "waiting",
        label: "Menunggu Verifikasi",
        value: animatedWaiting,
        ratio: safeRatio(kpis.waiting),
        subtitle: "Tahap 1 · Baru diajukan",
        icon: Clock,
        iconBg: "bg-[#EFE6D3]",
        iconColor: "text-[#2C4C45]",
        valueColor: "text-[#2C4C45]",
        barColor: "#2C4C45",
        onClick: () => onNavigateRequests?.(1),
      },
      {
        id: "processing",
        label: "Alih Media & TTE",
        value: animatedProcessing,
        ratio: safeRatio(kpis.processing),
        subtitle: "Tahap 2–3 · Sedang diproses",
        icon: Layers,
        iconBg: "bg-[#F3EBD9]",
        iconColor: "text-[#B08D57]",
        valueColor: "text-[#7A5E33]",
        barColor: "#B08D57",
        onClick: () => onNavigateRequests?.("processing"),
      },
      {
        id: "completed",
        label: "Selesai TTE",
        value: animatedCompleted,
        ratio: safeRatio(kpis.completed),
        subtitle: "Tahap 4 · Siap diunduh pemohon",
        icon: CheckCircle2,
        iconBg: "bg-[#E6F0E8]",
        iconColor: "text-[#3F7D58]",
        valueColor: "text-[#3F7D58]",
        barColor: "#3F7D58",
        onClick: () => onNavigateRequests?.(4),
      },
    ];
  }, [
    animatedTotal,
    animatedWaiting,
    animatedProcessing,
    animatedCompleted,
    kpis.total,
    kpis.waiting,
    kpis.processing,
    kpis.completed,
    onNavigateRequests,
  ]);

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

  const digitalPercent = useMemo(() => {
    if (archives.length === 0) return 0;
    const digitalCount =
      archiveStatusData.find((d) => d.name === "Tersedia Digital")?.value ?? 0;
    return Math.round((digitalCount / archives.length) * 100);
  }, [archiveStatusData, archives.length]);

  const recentQueue = useMemo(() => {
    return [...recordList]
      .reverse()
      .sort((a, b) => {
        const aDone = a.currentStep === 4 || a.status === "rejected" ? 1 : 0;
        const bDone = b.currentStep === 4 || b.status === "rejected" ? 1 : 0;
        return aDone - bDone;
      })
      .slice(0, 4);
  }, [recordList]);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: index * 0.05,
                ease: ARCHIVAL_EASE,
              }}
            >
              <button
                type="button"
                onClick={card.onClick}
                className="w-full h-full text-left bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-3 sm:p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D3C6AE] hover:shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F3A34]/20 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-medium text-[#6B675E] leading-snug">
                      {card.label}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center rounded-lg p-1.5 sm:p-2 shrink-0 ${card.iconBg}`}
                    >
                      <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${card.iconColor}`} />
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <p
                      className={`font-serif text-2xl sm:text-3xl font-bold tabular-nums ${card.valueColor}`}
                    >
                      {card.value}
                    </p>
                    <span className="font-mono text-[11px] font-semibold text-[#6B675E] tabular-nums">
                      {card.ratio}%
                    </span>
                  </div>

                  <p className="mt-1 text-[10.5px] sm:text-[11px] leading-snug text-[#6B675E]">
                    {card.subtitle}
                  </p>
                </div>

                {/* Mini Ratio Progress Bar */}
                <div className="mt-3.5 h-1.5 w-full rounded-full bg-[#EFE6D3] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: card.barColor }}
                    initial={{ width: 0 }}
                    animate={{ width: `${card.ratio}%` }}
                    transition={{
                      duration: 0.45,
                      delay: 0.12 + index * 0.05,
                      ease: ARCHIVAL_EASE,
                    }}
                  />
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1F3A34]">
                Distribusi Permohonan per Layanan
              </h2>
              <p className="text-xs text-[#6B675E]">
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
                    stroke="#E3DACA"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="code"
                    tick={{ fill: "#6B675E", fontSize: 11 }}
                    axisLine={{ stroke: "#E3DACA" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#6B675E", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F6F1E7" }}
                    contentStyle={{
                      backgroundColor: "#FFFDF8",
                      border: "1px solid #D3C6AE",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#2A2A28",
                    }}
                    formatter={(value) => [`${value} berkas`, "Permohonan"]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.name ?? ""
                    }
                  />
                  <Bar
                    dataKey="jumlah"
                    fill="#1F3A34"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={450}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#F6F1E7] animate-pulse" />
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1F3A34]">
              Status Digitalisasi Arsip
            </h2>
            <p className="text-xs text-[#6B675E]">
              Total {archives.length} khazanah terdaftar di katalog
            </p>
          </div>

          <div className="relative h-[185px] w-full">
            {mounted ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={archiveStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={3}
                      isAnimationActive={!prefersReducedMotion}
                      animationDuration={450}
                    >
                      {archiveStatusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      wrapperStyle={{ zIndex: 20 }}
                      contentStyle={{
                        backgroundColor: "#FFFDF8",
                        border: "1px solid #D3C6AE",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#2A2A28",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Centered Donut Metric Overlay */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-2xl font-bold leading-none text-[#2A2A28] tabular-nums">
                    {archives.length}
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-semibold text-[#1F3A34] tabular-nums">
                    {digitalPercent}% Digital
                  </span>
                </div>
              </>
            ) : (
              <div className="h-full w-full rounded-lg bg-[#F6F1E7] animate-pulse" />
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#E3DACA]">
            {archiveStatusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="inline-flex items-center gap-2 text-[#2A2A28]">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-[#2A2A28] tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Queue */}
      <div className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1F3A34]">
              Antrean Permohonan Terbaru
            </h2>
            <p className="text-xs text-[#6B675E]">
              Permohonan aktif diprioritaskan untuk mempercepat verifikasi
              tahap berikutnya
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateRequests?.("all")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DACA] bg-[#F6F1E7] hover:bg-[#EFE6D3] hover:border-[#D3C6AE] text-xs font-semibold text-[#1F3A34] transition-all active:scale-[0.98] cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span>Lihat Semua Antrean</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#E3DACA]">
          {recentQueue.map((record) => {
            const isRejected = record.status === "rejected";
            const stageTitle =
              record.stages.find((s) => s.step === record.currentStep)?.title ??
              "";
            return (
              <div
                key={record.receiptNumber}
                className="py-3 px-2 -mx-2 rounded-lg hover:bg-[#F6F1E7]/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#2A2A28]">
                      {record.receiptNumber}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        isRejected
                          ? "bg-[#F8E7E3] text-[#B3402E] border-[#E5B4AC]"
                          : STAGE_BADGE_MAP[record.currentStep]
                      }`}
                    >
                      {isRejected
                        ? `Ditolak · Tahap ${record.currentStep}/4`
                        : `Tahap ${record.currentStep}/4 · ${stageTitle}`}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#2A2A28] mt-1 truncate">
                    {record.applicantName} ·{" "}
                    <span className="text-[#6B675E] font-normal">
                      {record.serviceName}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectReceipt(record.receiptNumber)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFE6D3] hover:bg-[#1F3A34] text-[#2A2A28] hover:text-white text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer shrink-0 self-start sm:self-auto"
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
