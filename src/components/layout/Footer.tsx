"use client";

import React from "react";
import Link from "next/link";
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
          <a
            href="#beranda"
            className="brand brand-light"
            aria-label="SAPA Digital, kembali ke beranda"
          >
            <img src="/assets/heritage/logo.svg" alt="" width={40} height={40} />
            <span className="brand-text">
              <span className="brand-name">SAPA Digital</span>
              <span className="brand-sub">Lembaga Arsip &amp; Dokumentasi Sejarah</span>
            </span>
          </a>
          <p>
            Sistem Administrasi &amp; Pelayanan Arsip. Melestarikan arsip negara,
            manuskrip, dan foto sejarah sambil membuka aksesnya untuk semua.
          </p>
          <div
            style={{
              marginTop: "18px",
              paddingTop: "14px",
              borderTop: "1px solid rgba(246, 241, 231, 0.12)",
              fontSize: "13px",
              lineHeight: 1.65,
              color: "rgba(246, 241, 231, 0.82)",
            }}
          >
            <span
              style={{
                display: "block",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "var(--brass-light)",
                marginBottom: "4px",
              }}
            >
              Tim Mamberamo
            </span>
            <div>Marshel Andhino S Gorung</div>
            <div>Andi Muh. Yusran Haris</div>
            <div>Alya Afrilia Iswanty</div>
          </div>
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
        <p className="footer-credit">
          SAPA Digital &middot; Karya <strong>Tim Mamberamo</strong>
        </p>
        <Link href="/admin">Portal Admin</Link>
        <a href="#beranda">Kembali ke atas ↑</a>
      </div>
    </footer>
  );
}
