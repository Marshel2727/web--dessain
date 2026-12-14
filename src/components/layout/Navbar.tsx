"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { HeritageIcon } from "@/components/ui/HeritageIcons";

export interface NavbarProps {
  onOpenSubmission: (serviceId?: string) => void;
  activeSubmissionCount: number;
}

interface NavTabItem {
  href: string;
  routePath?: string;
  hash: string;
  label: string;
  folderClass: string;
}

const NAV_TABS: NavTabItem[] = [
  {
    href: "/#layanan",
    routePath: "/layanan",
    hash: "#layanan",
    label: "Layanan",
    folderClass: "f-paper",
  },
  {
    href: "/#galeri",
    routePath: "/arsip",
    hash: "#galeri",
    label: "Galeri",
    folderClass: "f-sand",
  },
  {
    href: "/#alur",
    hash: "#alur",
    label: "Alur",
    folderClass: "f-ink",
  },
  {
    href: "/#lacak",
    routePath: "/pelacakan",
    hash: "#lacak",
    label: "Lacak Status",
    folderClass: "f-sand",
  },
  {
    href: "/#unduhan",
    hash: "#unduhan",
    label: "Unduhan",
    folderClass: "f-paper",
  },
  {
    href: "/#faq",
    hash: "#faq",
    label: "FAQ",
    folderClass: "f-sand",
  },
];

export function Navbar({ onOpenSubmission, activeSubmissionCount }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement | null>(null);
  const navMenuRef = useRef<HTMLElement | null>(null);
  const navToggleRef = useRef<HTMLButtonElement | null>(null);
  const lastNavHashRef = useRef<string | null>(null);
  const activeHashRef = useRef<string | null>(null);

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        navMenuRef.current?.contains(target) ||
        navToggleRef.current?.contains(target)
      ) {
        return;
      }
      setMenuOpen(false);
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, []);

  useEffect(() => {
    const isHome = pathname === "/";

    if (!isHome) {
      activeHashRef.current = null;
      const frame = requestAnimationFrame(() => {
        setActiveHash(null);
        setIsScrolled(window.scrollY > 8);
      });

      let ticking = false;
      const onScrollSubpage = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          setIsScrolled(window.scrollY > 8);
        });
      };

      window.addEventListener("scroll", onScrollSubpage, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScrollSubpage);
      };
    }

    const headerEl = headerRef.current;
    const mainEl = document.querySelector("main");
    if (!headerEl || !mainEl) return;

    let headerH = headerEl.offsetHeight;
    let sections: HTMLElement[] = [];
    let secTops: Array<[number, number]> = [];
    let ticking = false;

    const linkFor = (sec: HTMLElement): string | null => {
      const lastHash = lastNavHashRef.current;
      if (
        lastHash &&
        ((sec.id && `#${sec.id}` === lastHash) || Boolean(sec.querySelector(lastHash)))
      ) {
        return lastHash;
      }
      const direct = NAV_TABS.find((tab) => sec.id && tab.hash === `#${sec.id}`);
      if (direct) return direct.hash;
      const nested = NAV_TABS.find((tab) => Boolean(sec.querySelector(tab.hash)));
      return nested ? nested.hash : null;
    };

    const measure = () => {
      headerH = headerEl.offsetHeight;
      sections = Array.from(mainEl.querySelectorAll<HTMLElement>(":scope > section"));
      secTops = sections.map((s) => [s.offsetTop, s.offsetTop + s.offsetHeight]);
    };

    const updateActiveTab = () => {
      const y = window.scrollY;
      const line = y + headerH + 8;
      setIsScrolled(y > 8);

      let idx = -1;
      secTops.forEach(([t, b], i) => {
        if (t <= line && b > line) idx = i;
      });
      const nextHash = idx >= 0 && sections[idx] ? linkFor(sections[idx]) : null;
      if (nextHash !== activeHashRef.current) {
        activeHashRef.current = nextHash;
        setActiveHash(nextHash);
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        updateActiveTab();
      });
    };

    const onResizeOrHash = () => {
      measure();
      updateActiveTab();
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        measure();
        updateActiveTab();
      });
      ro.observe(mainEl);
    }

    const initFrame = requestAnimationFrame(() => {
      measure();
      updateActiveTab();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResizeOrHash);
    window.addEventListener("load", onResizeOrHash);
    window.addEventListener("scrollend", updateActiveTab);
    window.addEventListener("hashchange", onResizeOrHash);

    return () => {
      cancelAnimationFrame(initFrame);
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResizeOrHash);
      window.removeEventListener("load", onResizeOrHash);
      window.removeEventListener("scrollend", updateActiveTab);
      window.removeEventListener("hashchange", onResizeOrHash);
    };
  }, [pathname]);

  const handleBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    if (pathname === "/") {
      event.preventDefault();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  const handleTabClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    tab: NavTabItem
  ) => {
    lastNavHashRef.current = tab.hash;
    setMenuOpen(false);
    if (pathname === "/") {
      const target = document.querySelector<HTMLElement>(tab.hash);
      if (target) {
        event.preventDefault();
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
        if (window.location.hash !== tab.hash) {
          window.history.replaceState(null, "", tab.hash);
        }
      }
    }
  };

  return (
    <header
      ref={headerRef}
      className={`site-header${isScrolled ? " is-scrolled" : ""}`}
      id="site-header"
    >
      <div className="container nav">
        <Link
          href="/"
          className="brand"
          aria-label="SAPA Digital, kembali ke beranda"
          onClick={handleBrandClick}
        >
          <Image
            src="/assets/heritage/logo-sapa.webp"
            alt=""
            width={40}
            height={40}
            className="object-contain"
          />
          <span className="brand-text">
            <span className="brand-name">SAPA Digital</span>
            <span className="brand-sub">Lembaga Arsip &amp; Dokumentasi Sejarah</span>
          </span>
        </Link>

        <nav
          ref={navMenuRef}
          className={`nav-menu${menuOpen ? " is-open" : ""}`}
          id="nav-menu"
          aria-label="Navigasi utama"
        >
          <ul>
            {NAV_TABS.map((tab) => {
              const isActive =
                (tab.routePath && pathname === tab.routePath) ||
                (pathname === "/" && activeHash === tab.hash);

              return (
                <li key={tab.href}>
                  <Link
                    href={tab.href}
                    className={`${tab.folderClass}${isActive ? " is-active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(event) => handleTabClick(event, tab)}
                  >
                    {tab.label}
                    {tab.hash === "#lacak" && activeSubmissionCount > 0 ? (
                      <span className="sr-only">
                        {" "}
                        ({activeSubmissionCount} permohonan baru)
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
            <li className="nav-cta-li">
              <button
                type="button"
                className="nav-cta"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSubmission();
                }}
              >
                Ajukan Layanan
              </button>
              <Link
                href="/admin"
                className="nav-admin-link"
                onClick={() => setMenuOpen(false)}
              >
                Admin
              </Link>
            </li>
          </ul>
        </nav>

        <button
          ref={navToggleRef}
          type="button"
          className="nav-toggle"
          id="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <HeritageIcon id={menuOpen ? "i-x" : "i-menu"} />
        </button>
      </div>
    </header>
  );
}
