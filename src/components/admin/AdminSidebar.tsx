"use client";

import Link from "next/link";
import {
  Archive,
  ExternalLink,
  FileCheck2,
  FolderDown,
  Layers,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from "lucide-react";

export type AdminTab =
  | "overview"
  | "requests"
  | "services"
  | "archives"
  | "docs"
  | "profile";

export interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingCount: number;
  servicesCount: number;
  archivesCount: number;
  docsCount: number;
  onLogout: () => void;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingCount,
  servicesCount,
  archivesCount,
  docsCount,
  onLogout,
}: AdminSidebarProps) {
  const navItemClasses = (isActive: boolean) =>
    `group relative w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13px] text-left whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C5A5]/60 ${
      isActive
        ? "bg-[#F7F5F0] text-[#143A3B] font-semibold shadow-xs"
        : "text-[#D4E2E1] font-medium hover:bg-white/10 hover:text-white"
    }`;

  return (
    <aside className="hidden lg:flex w-[260px] shrink-0 bg-[#143A3B] text-[#F7F5F0] border-r border-[#0D2829] flex-col justify-between sticky top-0 h-screen">
      <div className="flex flex-col min-h-0">
        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 focus:outline-none group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0D2829] border border-white/15 flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 32 32"
                className="w-4.5 h-4.5"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="5"
                  y="4"
                  width="17"
                  height="22"
                  rx="2"
                  stroke="#F7F5F0"
                  strokeWidth="1.75"
                />
                <path
                  d="M9 10H18M9 14.5H18M9 19H14"
                  stroke="#E8C5A5"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle
                  cx="22.5"
                  cy="21.5"
                  r="5.5"
                  fill="#B4692D"
                  stroke="#0D2829"
                  strokeWidth="1.5"
                />
                <path
                  d="M20.3 21.5L21.8 23L24.8 20"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-serif text-base font-bold tracking-tight text-white">
              SAPA Digital
            </span>
          </Link>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0D2829] text-[#E8C5A5] border border-white/10">
            ADMIN PANEL
          </span>
        </div>

        {/* Navigation Sections */}
        <div className="px-3.5 py-5 space-y-6 overflow-y-auto">
          <div>
            <p className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9BB7B6]">
              MENU UTAMA
            </p>
            <nav aria-label="Menu Utama Admin" className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectTab("overview")}
                aria-current={activeTab === "overview" ? "page" : undefined}
                className={navItemClasses(activeTab === "overview")}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {activeTab === "overview" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D] shrink-0" />
                  )}
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span className="truncate">Ringkasan</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab("requests")}
                aria-current={activeTab === "requests" ? "page" : undefined}
                className={navItemClasses(activeTab === "requests")}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {activeTab === "requests" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D] shrink-0" />
                  )}
                  <FileCheck2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">Antrean Permohonan</span>
                </span>
                {pendingCount > 0 && (
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[11px] font-bold ${
                      activeTab === "requests"
                        ? "bg-[#B4692D] text-white"
                        : "bg-[#B4692D]/90 text-white"
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectTab("services")}
                aria-current={activeTab === "services" ? "page" : undefined}
                className={navItemClasses(activeTab === "services")}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {activeTab === "services" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D] shrink-0" />
                  )}
                  <Layers className="w-4 h-4 shrink-0" />
                  <span className="truncate">Kelola Layanan</span>
                </span>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                    activeTab === "services"
                      ? "bg-[#143A3B]/10 text-[#143A3B]"
                      : "bg-white/10 text-[#D4E2E1]"
                  }`}
                >
                  {servicesCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab("archives")}
                aria-current={activeTab === "archives" ? "page" : undefined}
                className={navItemClasses(activeTab === "archives")}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {activeTab === "archives" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D] shrink-0" />
                  )}
                  <Archive className="w-4 h-4 shrink-0" />
                  <span className="truncate">Koleksi Arsip</span>
                </span>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                    activeTab === "archives"
                      ? "bg-[#143A3B]/10 text-[#143A3B]"
                      : "bg-white/10 text-[#D4E2E1]"
                  }`}
                >
                  {archivesCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab("docs")}
                aria-current={activeTab === "docs" ? "page" : undefined}
                className={navItemClasses(activeTab === "docs")}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {activeTab === "docs" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D] shrink-0" />
                  )}
                  <FolderDown className="w-4 h-4 shrink-0" />
                  <span className="truncate">Unduhan &amp; FAQ</span>
                </span>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                    activeTab === "docs"
                      ? "bg-[#143A3B]/10 text-[#143A3B]"
                      : "bg-white/10 text-[#D4E2E1]"
                  }`}
                >
                  {docsCount}
                </span>
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Pinned Block */}
      <div className="p-4 border-t border-white/10 space-y-2.5 shrink-0">
        <div className="bg-[#0D2829] border border-white/10 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4ADE80] shrink-0" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E8F0EF]">
              BSrE · TTE Aktif
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#9BB7B6]">
            Sertifikat elektronik tersinkron dengan pelacakan publik LADS.
          </p>
        </div>

        <Link
          href="/"
          className="w-full inline-flex items-center justify-between px-3 py-2 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-[#F7F5F0] hover:bg-white/10 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E8C5A5]" />
            <span>Lihat Portal Publik</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-[#9BB7B6]" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#F7D7BE] hover:bg-[#B4692D]/25 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
