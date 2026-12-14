import type { Metadata } from "next";
import localFont from "next/font/local";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const fraunces = localFont({
  src: [
    {
      path: "./fonts/fraunces-latin-wght-normal.woff2",
      weight: "500 700",
      style: "normal",
    },
    {
      path: "./fonts/fraunces-latin-wght-italic.woff2",
      weight: "500 700",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 600",
  style: "normal",
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAPA Digital — Portal Layanan Administrasi & Kearsipan Terpadu | LADS",
  description:
    "Portal layanan resmi Lembaga Arsip & Dokumentasi Sejarah (LADS) untuk pencarian arsip, pengajuan salinan dokumen, izin riset, pelacakan resi secara real-time, dan unduhan panduan terstandar TTE.",
  icons: {
    icon: "/assets/heritage/logo-sapa-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F1E7] text-[#2A2A28] font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
