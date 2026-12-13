"use client";

import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/", label: "Pencarian" },
  { href: "/layanan", label: "Katalog Layanan" },
  { href: "/pelacakan", label: "Lacak Resi" },
  { href: "/unduhan", label: "Unduhan & FAQ" },
];

export function Footer() {
  return (
    <footer className="border-t border-[#E4DFD3] bg-[#F7F5F0] py-4 mt-auto">
      <div className="w-full max-w-[1840px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F5B52]">
        <div className="text-center sm:text-left">
          <p>
            &copy; 2026 SAPA Digital &middot; Lembaga Arsip &amp; Dokumentasi Sejarah (LADS)
          </p>
          <p className="text-[11px] text-[#5F5B52]/85 mt-0.5">
            Aset kurasi berlisensi terbuka: Wikimedia Commons (KITLV/Nationaal Archief/Leiden/BL), Unsplash &amp; Pexels.
          </p>
        </div>
        <nav aria-label="Navigasi Footer" className="flex items-center gap-5">
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#143A3B] transition-colors font-medium"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
