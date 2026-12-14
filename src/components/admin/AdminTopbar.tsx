"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  ExternalLink,
  Globe,
  LogOut,
  SearchCheck,
  UserCircle2,
} from "lucide-react";
import type { AdminUser } from "@/context/SapaContext";
import type { AdminTab } from "@/components/admin/AdminSidebar";

const TOPBAR_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface AdminTopbarProps {
  activeTab: AdminTab;
  adminUser: AdminUser;
  pendingCount: number;
  onSelectTab: (tab: AdminTab) => void;
  onOpenProfile: () => void;
  onOpenRequests: () => void;
  onLogout: () => void;
}

const TAB_META: Record<
  AdminTab,
  { breadcrumb: string; title: string; mobileLabel: string }
> = {
  overview: {
    breadcrumb: "Admin / Ringkasan",
    title: "Ringkasan Operasional",
    mobileLabel: "Ringkasan",
  },
  requests: {
    breadcrumb: "Admin / Antrean Permohonan",
    title: "Verifikasi & Antrean Permohonan",
    mobileLabel: "Antrean",
  },
  services: {
    breadcrumb: "Admin / Kelola Layanan",
    title: "Kelola Katalog Layanan",
    mobileLabel: "Layanan",
  },
  archives: {
    breadcrumb: "Admin / Koleksi Arsip",
    title: "Manajemen Alih Media Arsip",
    mobileLabel: "Arsip",
  },
  docs: {
    breadcrumb: "Admin / Unduhan & FAQ",
    title: "Kelola Unduhan & FAQ",
    mobileLabel: "Unduhan & FAQ",
  },
  profile: {
    breadcrumb: "Admin / Profil Arsiparis",
    title: "Profil & Kredensial Arsiparis",
    mobileLabel: "Profil",
  },
};

function getInitials(fullName: string): string {
  const baseName = fullName.split(",")[0]?.trim() || fullName.trim();
  const parts = baseName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AdminTopbar({
  activeTab,
  adminUser,
  pendingCount,
  onSelectTab,
  onOpenProfile,
  onOpenRequests,
  onLogout,
}: AdminTopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const currentMeta = TAB_META[activeTab];
  const initials = getInitials(adminUser.name);
  const shortRole = adminUser.role.split("·")[0]?.trim() || adminUser.role;

  return (
    <header className="shrink-0 sticky top-0 z-30 bg-[#FFFDF8] border-b border-[#E3DACA]">
      <div className="h-16 max-w-[1680px] w-full mx-auto px-5 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-4">
        {/* Left: Breadcrumb & Section Title */}
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: TOPBAR_EASE }}
              className="min-w-0"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A5E33] truncate">
                {currentMeta.breadcrumb}
              </p>
              <h1 className="font-serif text-lg lg:text-xl font-bold text-[#1F3A34] truncate leading-tight">
                {currentMeta.title}
              </h1>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Live Queue + Profile Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRequests}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3DACA] bg-[#F6F1E7] px-3 py-1.5 text-xs font-semibold text-[#2A2A28] hover:border-[#B08D57]/50 hover:bg-[#F3EBD9]/70 transition-colors cursor-pointer active:scale-[0.98]"
          >
            <Bell className="w-3.5 h-3.5 text-[#B08D57]" />
            <span className="font-mono">{pendingCount} Antrean</span>
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-xl border border-[#E3DACA] bg-[#FFFDF8] pl-1.5 pr-2.5 py-1 hover:border-[#D3C6AE] hover:bg-[#F6F1E7]/70 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1F3A34] border-2 border-[#B08D57] text-[11px] font-mono font-bold text-[#F6F1E7]">
                {initials}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5"
                >
                  <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-[#3F7D58] opacity-55" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#3F7D58] ring-2 ring-[#FFFDF8]" />
                </span>
              </div>

              <div className="hidden sm:block text-left max-w-[175px]">
                <p className="text-xs font-semibold text-[#2A2A28] truncate leading-tight">
                  {adminUser.name}
                </p>
                <p className="text-[11px] text-[#6B675E] truncate leading-tight">
                  {shortRole}
                </p>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-[#6B675E] transition-transform duration-200 ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Menu Profil Arsiparis"
                  initial={{ opacity: 0, scale: 0.96, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.15, ease: TOPBAR_EASE }}
                  className="origin-top-right absolute right-0 mt-2 w-72 rounded-xl border border-[#D3C6AE] bg-[#FFFDF8] shadow-xl overflow-hidden z-40"
                >
                  <div className="px-4 py-3.5 bg-[#F6F1E7] border-b border-[#E3DACA]">
                    <p className="text-sm font-bold text-[#2A2A28] truncate">
                      {adminUser.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#1F3A34] font-medium">
                      NIP {adminUser.nip}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#6B675E] truncate">
                      {adminUser.email}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors cursor-pointer active:scale-[0.98] text-left"
                    >
                      <UserCircle2 className="w-4 h-4 text-[#1F3A34]" />
                      <span>Profil Saya</span>
                    </button>

                    <Link
                      href="/"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors active:scale-[0.98]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Globe className="w-4 h-4 text-[#6B675E]" />
                        <span>Buka Portal Publik</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#6B675E]" />
                    </Link>

                    <Link
                      href="/pelacakan"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors active:scale-[0.98]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <SearchCheck className="w-4 h-4 text-[#6B675E]" />
                        <span>Buka Pelacakan Publik</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#6B675E]" />
                    </Link>
                  </div>

                  <div className="p-1.5 border-t border-[#E3DACA]">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#7A5E33] hover:bg-[#F3EBD9] transition-colors cursor-pointer active:scale-[0.98] text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Compact Mobile Tab Row (< lg) */}
      <div className="lg:hidden border-t border-[#E3DACA] bg-[#F6F1E7]/70">
        <div className="max-w-[1680px] w-full mx-auto px-5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
          {(Object.keys(TAB_META) as AdminTab[]).map((tabKey) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => onSelectTab(tabKey)}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer active:scale-[0.98] ${
                  isActive
                    ? "text-white border-transparent"
                    : "bg-[#FFFDF8] text-[#6B675E] border-[#E3DACA] hover:text-[#2A2A28]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-mobile-tab-active"
                    transition={{ duration: 0.2, ease: TOPBAR_EASE }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#1F3A34]"
                  />
                )}
                <span className="relative z-10">
                  {TAB_META[tabKey].mobileLabel}
                  {tabKey === "requests" && pendingCount > 0
                    ? ` (${pendingCount})`
                    : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
