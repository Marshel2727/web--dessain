"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Archive,
  ExternalLink,
  FileCheck2,
  FolderDown,
  Layers,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  UserCircle2,
  type LucideIcon,
} from "lucide-react";

const SIDEBAR_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface SidebarNavItem {
  tab: AdminTab;
  label: string;
  icon: LucideIcon;
  badge?: number;
  badgeVariant?: "brass" | "neutral";
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingCount,
  servicesCount,
  archivesCount,
  docsCount,
  onLogout,
  collapsed = false,
  onToggleCollapse,
}: AdminSidebarProps) {
  const mainNavItems: SidebarNavItem[] = [
    {
      tab: "overview",
      label: "Ringkasan",
      icon: LayoutDashboard,
    },
    {
      tab: "requests",
      label: "Antrean Permohonan",
      icon: FileCheck2,
      badge: pendingCount > 0 ? pendingCount : undefined,
      badgeVariant: "brass",
    },
    {
      tab: "services",
      label: "Kelola Layanan",
      icon: Layers,
      badge: servicesCount,
      badgeVariant: "neutral",
    },
    {
      tab: "archives",
      label: "Koleksi Arsip",
      icon: Archive,
      badge: archivesCount,
      badgeVariant: "neutral",
    },
    {
      tab: "docs",
      label: "Unduhan & FAQ",
      icon: FolderDown,
      badge: docsCount,
      badgeVariant: "neutral",
    },
  ];

  const renderNavButton = (item: SidebarNavItem) => {
    const isActive = activeTab === item.tab;
    const Icon = item.icon;

    return (
      <button
        key={item.tab}
        type="button"
        onClick={() => onSelectTab(item.tab)}
        aria-current={isActive ? "page" : undefined}
        title={
          collapsed
            ? item.badge !== undefined
              ? `${item.label} (${item.badge})`
              : item.label
            : undefined
        }
        className={`group relative w-full flex items-center rounded-lg text-[13px] text-left whitespace-nowrap transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C5A5]/60 ${
          collapsed ? "justify-center px-2 py-2.5" : "justify-between gap-2 px-3 py-2.5"
        } ${
          isActive
            ? "text-[#143A3B] font-semibold"
            : "text-[#D4E2E1] font-medium hover:bg-white/10 hover:text-white"
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="admin-sidebar-active"
            transition={{ duration: 0.22, ease: SIDEBAR_EASE }}
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-[#F7F5F0] shadow-xs overflow-hidden"
          >
            <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#B4692D]" />
          </motion.span>
        )}

        <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </span>

        {!collapsed && item.badge !== undefined && (
          <span
            className={`relative z-10 shrink-0 px-2 py-0.5 rounded-full font-mono text-[11px] ${
              item.badgeVariant === "brass"
                ? isActive
                  ? "bg-[#B4692D] text-white font-bold"
                  : "bg-[#B4692D]/90 text-white font-bold"
                : isActive
                  ? "bg-[#143A3B]/10 text-[#143A3B] font-semibold"
                  : "bg-white/10 text-[#D4E2E1] font-semibold"
            }`}
          >
            {item.badge}
          </span>
        )}

        {collapsed && item.badgeVariant === "brass" && item.badge !== undefined && (
          <span
            aria-hidden="true"
            className={`absolute z-10 top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B4692D] ring-2 ${
              isActive ? "ring-[#F7F5F0]" : "ring-[#143A3B]"
            }`}
          />
        )}
      </button>
    );
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 260 }}
      transition={{ duration: 0.22, ease: SIDEBAR_EASE }}
      className="hidden lg:flex shrink-0 bg-[#143A3B] text-[#F7F5F0] border-r border-[#0D2829] flex-col justify-between sticky top-0 h-screen overflow-hidden"
    >
      <div className="flex flex-col min-h-0">
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-white/10 shrink-0 ${
            collapsed ? "justify-center px-3" : "justify-between px-4 gap-2"
          }`}
        >
          <Link
            href="/"
            title={collapsed ? "SAPA Digital — Admin Panel" : undefined}
            className="flex items-center gap-2.5 min-w-0 focus:outline-none group"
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
            {!collapsed && (
              <div className="min-w-0">
                <span className="block font-serif text-base font-bold tracking-tight text-white leading-tight truncate">
                  SAPA Digital
                </span>
                <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#E8C5A5] leading-tight">
                  ADMIN PANEL
                </span>
              </div>
            )}
          </Link>

          {!collapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Ciutkan sidebar"
              aria-label="Ciutkan sidebar"
              className="p-1.5 rounded-lg text-[#9BB7B6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer active:scale-[0.98] shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <div
          className={`py-5 space-y-5 overflow-y-auto overflow-x-hidden ${
            collapsed ? "px-2.5" : "px-3.5"
          }`}
        >
          {collapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Perluas sidebar"
              aria-label="Perluas sidebar"
              className="w-full flex items-center justify-center py-2 rounded-lg border border-white/10 bg-[#0D2829]/60 text-[#D4E2E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          <div>
            {!collapsed && (
              <p className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9BB7B6]">
                MENU UTAMA
              </p>
            )}
            <nav aria-label="Menu Utama Admin" className="space-y-1">
              {mainNavItems.map(renderNavButton)}
            </nav>
          </div>

          <div>
            {collapsed ? (
              <div
                className="mx-2 mb-3 border-t border-white/10"
                aria-hidden="true"
              />
            ) : (
              <p className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9BB7B6]">
                AKUN
              </p>
            )}
            <nav aria-label="Menu Akun Admin" className="space-y-1">
              {renderNavButton({
                tab: "profile",
                label: "Profil Arsiparis",
                icon: UserCircle2,
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Pinned Block */}
      <div
        className={`border-t border-white/10 space-y-2.5 shrink-0 ${
          collapsed ? "p-2.5" : "p-4"
        }`}
      >
        <div
          title={
            collapsed
              ? "BSrE · TTE Aktif — Sertifikat elektronik tersinkron dengan pelacakan publik LADS."
              : undefined
          }
          className={`bg-[#0D2829] border border-white/10 rounded-lg ${
            collapsed ? "p-2.5 flex items-center justify-center" : "p-3"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4ADE80]" />
            </span>
            {!collapsed && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E8F0EF] truncate">
                BSrE · TTE Aktif
              </span>
            )}
          </div>
          {!collapsed && (
            <p className="mt-1 text-[11px] leading-snug text-[#9BB7B6]">
              Sertifikat elektronik tersinkron dengan pelacakan publik LADS.
            </p>
          )}
        </div>

        <Link
          href="/"
          title={collapsed ? "Lihat Portal Publik" : undefined}
          aria-label={collapsed ? "Lihat Portal Publik" : undefined}
          className={`w-full inline-flex items-center rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-[#F7F5F0] hover:bg-white/10 transition-colors active:scale-[0.98] ${
            collapsed ? "justify-center p-2.5" : "justify-between px-3 py-2"
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E8C5A5] shrink-0" />
            {!collapsed && <span className="truncate">Lihat Portal Publik</span>}
          </span>
          {!collapsed && (
            <ExternalLink className="w-3.5 h-3.5 text-[#9BB7B6] shrink-0" />
          )}
        </Link>

        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Keluar" : undefined}
          aria-label="Keluar"
          className={`w-full inline-flex items-center justify-center gap-2 rounded-lg text-xs font-semibold text-[#F7D7BE] hover:bg-[#B4692D]/25 hover:text-white transition-colors cursor-pointer active:scale-[0.98] ${
            collapsed ? "p-2.5" : "px-3 py-2"
          }`}
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </motion.aside>
  );
}
