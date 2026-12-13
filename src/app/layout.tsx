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
    "Portal layanan resmi Lembaga Arsip & Dokumentasi Sejarah (LADS) karya Tim Mamberamo untuk pencarian arsip, pengajuan salinan dokumen, izin riset, pelacakan resi secara real-time, dan unduhan panduan terstandar TTE.",
  authors: [
    { name: "Tim Mamberamo" },
    { name: "Marshel Andhino S Gorung" },
    { name: "Andi Muh. Yusran Haris" },
    { name: "Alya Afrilia Iswanty" },
  ],
  icons: {
    icon: "/assets/heritage/logo.svg",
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
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700,800&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F5F0] text-[#1C1B18] font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
