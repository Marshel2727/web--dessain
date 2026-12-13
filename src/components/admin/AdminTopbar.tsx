"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E4DFD3]">
      <div className="h-16 px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Breadcrumb & Section Title */}
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B4692D]">
            {currentMeta.breadcrumb}
          </p>
          <h1 className="font-serif text-lg lg:text-xl font-bold text-[#1C1B18] truncate leading-tight">
            {currentMeta.title}
          </h1>
        </div>

        {/* Right: Live Queue + Profile Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRequests}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E4DFD3] bg-[#F7F5F0] px-3 py-1.5 text-xs font-semibold text-[#1C1B18] hover:border-[#B4692D]/50 hover:bg-[#F7EDE3]/70 transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-[#B4692D]" />
            <span className="font-mono">{pendingCount} Antrean</span>
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-xl border border-[#E4DFD3] bg-[#FFFFFF] pl-1.5 pr-2.5 py-1 hover:border-[#CFC8B8] hover:bg-[#F7F5F0]/70 transition-colors cursor-pointer"
            >
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#143A3B] border-2 border-[#B4692D] text-[11px] font-mono font-bold text-[#F7F5F0]">
                {initials}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#246A47] ring-2 ring-[#FFFFFF]"
                />
              </div>

              <div className="hidden sm:block text-left max-w-[175px]">
                <p className="text-xs font-semibold text-[#1C1B18] truncate leading-tight">
                  {adminUser.name}
                </p>
                <p className="text-[11px] text-[#5F5B52] truncate leading-tight">
                  {shortRole}
                </p>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-[#5F5B52] transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Menu Profil Arsiparis"
                className="absolute right-0 mt-2 w-72 rounded-xl border border-[#CFC8B8] bg-[#FFFFFF] shadow-xl overflow-hidden z-40"
              >
                <div className="px-4 py-3.5 bg-[#F7F5F0] border-b border-[#E4DFD3]">
                  <p className="text-sm font-bold text-[#1C1B18] truncate">
                    {adminUser.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#143A3B] font-medium">
                    NIP {adminUser.nip}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#5F5B52] truncate">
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
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#1C1B18] hover:bg-[#EFECE4] transition-colors cursor-pointer text-left"
                  >
                    <UserCircle2 className="w-4 h-4 text-[#143A3B]" />
                    <span>Profil Saya</span>
                  </button>

                  <Link
                    href="/"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#1C1B18] hover:bg-[#EFECE4] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Globe className="w-4 h-4 text-[#5F5B52]" />
                      <span>Buka Portal Publik</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#5F5B52]" />
                  </Link>

                  <Link
                    href="/pelacakan"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#1C1B18] hover:bg-[#EFECE4] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <SearchCheck className="w-4 h-4 text-[#5F5B52]" />
                      <span>Buka Pelacakan Publik</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#5F5B52]" />
                  </Link>
                </div>

                <div className="p-1.5 border-t border-[#E4DFD3]">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#945421] hover:bg-[#F7EDE3] transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Mobile Tab Row (< lg) */}
      <div className="lg:hidden border-t border-[#E4DFD3] bg-[#F7F5F0]/70 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
        {(Object.keys(TAB_META) as AdminTab[]).map((tabKey) => {
          const isActive = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => onSelectTab(tabKey)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#143A3B] text-white"
                  : "bg-[#FFFFFF] text-[#5F5B52] border border-[#E4DFD3] hover:text-[#1C1B18]"
              }`}
            >
              {TAB_META[tabKey].mobileLabel}
              {tabKey === "requests" && pendingCount > 0
                ? ` (${pendingCount})`
                : ""}
            </button>
          );
        })}
      </div>
    </header>
  );
}
