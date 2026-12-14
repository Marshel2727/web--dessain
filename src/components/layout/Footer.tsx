"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { HeritageIcon } from "@/components/ui/HeritageIcons";
import type { ServiceItem } from "@/types/sapa";

export interface FooterProps {
  services: ServiceItem[];
  onOpenSubmission: (serviceId?: string) => void;
}

export function Footer({ services, onOpenSubmission }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link
            href="/"
            className="brand brand-light"
            aria-label="SAPA Digital, kembali ke beranda"
          >
            <Image
              src="/assets/heritage/logo-sapa-badge.webp"
              alt=""
              width={40}
              height={40}
              className="rounded-lg object-contain"
            />
            <span className="brand-text">
              <span className="brand-name">SAPA Digital</span>
              <span className="brand-sub">Lembaga Arsip &amp; Dokumentasi Sejarah</span>
            </span>
          </Link>
          <p>
            Sistem Administrasi &amp; Pelayanan Arsip. Melestarikan arsip negara,
            manuskrip, dan foto sejarah sambil membuka aksesnya untuk semua.
          </p>
        </div>

        <div>
          <h3>Layanan</h3>
          <ul className="footer-links" id="footer-services">
            {services.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() => onOpenSubmission(service.id)}
                >
                  {service.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Kunjungi kami</h3>
          <ul className="footer-contact">
            <li>
              <HeritageIcon id="i-pin" />
              <span>Jl. Arsip Nusantara No. 17, Makassar, Sulawesi Selatan</span>
            </li>
            <li>
              <HeritageIcon id="i-clock" />
              <span>Senin–Jumat, 08.00–16.00 WITA</span>
            </li>
            <li>
              <HeritageIcon id="i-phone" />
              <a href="tel:+624110001945">(0411) 000-1945</a>
            </li>
            <li>
              <HeritageIcon id="i-mail" />
              <a href="mailto:layanan@sapa-lads.id">layanan@sapa-lads.id</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          &copy; 2026 Lembaga Arsip &amp; Dokumentasi Sejarah. Data pada situs ini
          bersifat simulasi.
        </p>
        <p className="footer-credit">SAPA Digital &middot; Portal Resmi LADS</p>
        <Link href="/admin">Portal Admin</Link>
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Kembali ke atas ↑
        </a>
      </div>
    </footer>
  );
}
