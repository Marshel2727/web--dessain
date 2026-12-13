"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

export interface NavbarProps {
  onOpenSubmission: (serviceId?: string) => void;
  activeSubmissionCount: number;
}

const NAV_TABS = [
  { href: "/", label: "Pencarian" },
  { href: "/layanan", label: "Katalog Layanan" },
  { href: "/pelacakan", label: "Lacak Resi" },
  { href: "/unduhan", label: "Unduhan & FAQ" },
];

export function Navbar({ onOpenSubmission, activeSubmissionCount }: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F5F0]/95 backdrop-blur-sm border-b border-[#E4DFD3]">
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          aria-label="SAPA Digital Beranda"
        >
          <div className="w-9 h-9 rounded-lg bg-[#143A3B] border border-[#0D2829] flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#0D2829]">
            <svg
              viewBox="0 0 32 32"
              className="w-5 h-5"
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
                stroke="#143A3B"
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
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold tracking-tight text-[#1C1B18]">
              SAPA Digital
            </span>
            <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#EFECE4] text-[#5F5B52] border border-[#E4DFD3]">
              LADS
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-1">
          {NAV_TABS.map((tab) => {
            const isActive =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#143A3B] text-white"
                    : "text-[#5F5B52] hover:text-[#143A3B] hover:bg-[#EFECE4]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {activeSubmissionCount > 0 && (
            <Link
              href="/pelacakan"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#E8F0EF] text-[#143A3B] border border-[#143A3B]/20 hover:bg-[#dce8e6] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#246A47]" />
              <span>{activeSubmissionCount} Baru</span>
            </Link>
          )}

          <Link
            href="/admin"
            aria-current={pathname.startsWith("/admin") ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-[#B4692D] text-white border-[#B4692D]"
                : "bg-[#FFFFFF] text-[#1C1B18] border-[#CFC8B8] hover:border-[#143A3B] hover:text-[#143A3B]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>

          <button
            type="button"
            onClick={() => onOpenSubmission()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#143A3B] hover:bg-[#0D2829] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Ajukan Layanan</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden border-t border-[#E4DFD3] px-4 py-2 flex items-center gap-1.5 overflow-x-auto"
      >
        {NAV_TABS.map((tab) => {
          const isActive =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-[#143A3B] text-white"
                  : "text-[#5F5B52] hover:text-[#143A3B] hover:bg-[#EFECE4]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
