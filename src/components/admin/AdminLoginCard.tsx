"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileSignature,
  KeyRound,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

export interface AdminLoginCardProps {
  onLogin: (
    email?: string,
    method?: "credentials" | "sso" | "google"
  ) => void;
  onForgotPassword: () => void;
}

const ARCHIVAL_EASE = [0.22, 1, 0.36, 1] as const;

const CAPABILITY_HIGHLIGHTS = [
  {
    icon: ClipboardCheck,
    title: "Verifikasi 4 Tahap",
    description:
      "Alur tinjau berkas publik dari registrasi hingga validasi akhir secara terukur.",
  },
  {
    icon: Layers,
    title: "Alih Media & Katalog",
    description:
      "Pemutakhiran status digitalisasi khazanah arsip yang langsung tersinkron ke publik.",
  },
  {
    icon: FileSignature,
    title: "Pengesahan TTE BSrE",
    description:
      "Penerbitan dokumen bertanda tangan elektronik resmi dengan rekam jejak audit.",
  },
] as const;

export function AdminLoginCard({
  onLogin,
  onForgotPassword,
}: AdminLoginCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [errorKey, setErrorKey] = useState(0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg("Masukkan email dan kata sandi, atau klik Isi Akun Demo.");
      setErrorKey((prev) => prev + 1);
      return;
    }
    if (
      email.trim().toLowerCase() !== "arsiparis@lads.go.id" ||
      password !== "lads2026"
    ) {
      setErrorMsg(
        "Email atau kata sandi tidak sesuai. Gunakan akun demo arsiparis@lads.go.id / lads2026 atau klik Isi Akun Demo."
      );
      setErrorKey((prev) => prev + 1);
      return;
    }
    setErrorMsg("");
    onLogin(email.trim().toLowerCase(), "credentials");
  };

  const handleFillDemo = () => {
    setEmail("arsiparis@lads.go.id");
    setPassword("lads2026");
    setErrorMsg("");
  };

  return (
    <section className="min-h-[calc(100svh-72px)] bg-[#F6F1E7] flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: ARCHIVAL_EASE }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#D3C6AE] overflow-hidden shadow-[0_18px_48px_rgba(31,58,52,0.10)] bg-[#FFFDF8]"
      >
        {/* Left Editorial Panel */}
        <div className="order-2 lg:order-1 lg:col-span-5 bg-[#1F3A34] text-[#F6F1E7] p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle architectural framing accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#B08D57]"
          />

          <div>
            {/* Official LADS Archivist Portal Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#132622]/80 border border-[#F6F1E7]/15 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F6F1E7]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B08D57]" />
              LADS · PORTAL ARSIPARIS
            </div>

            <h1 className="mt-5 font-serif text-2xl sm:text-[28px] font-bold leading-tight tracking-tight text-[#F6F1E7]">
              Ruang Kerja Arsiparis Digital
            </h1>

            <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#F6F1E7]/75">
              Kendalikan seluruh layanan kearsipan statis, verifikasi permohonan
              masyarakat, dan pengesahan dokumen digital dalam satu ruang kerja
              institusional.
            </p>

            {/* 3 Crisp Capability Highlights */}
            <ul className="mt-7 space-y-4">
              {CAPABILITY_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#132622] border border-[#F6F1E7]/12 text-[#D9BF8E]">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F6F1E7] tracking-tight">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#F6F1E7]/68">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Subtle Pulsing BSrE Online Status Footer Card */}
          <div className="mt-8 pt-6 border-t border-[#F6F1E7]/12">
            <div className="rounded-xl bg-[#132622]/85 border border-[#F6F1E7]/12 px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6FAF87] opacity-60" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#6FAF87]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#F6F1E7] truncate">
                    Integrasi BSrE Aktif
                  </p>
                  <p className="text-[10px] text-[#F6F1E7]/65 truncate">
                    Otentikasi TTE &amp; sinkronisasi publik daring
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1F3A34] text-[#82C49A] border border-[#6FAF87]/25 shrink-0">
                Online
              </span>
            </div>
          </div>
        </div>

        {/* Right Login Form Column */}
        <div className="order-1 lg:order-2 lg:col-span-7 bg-[#FFFDF8] p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A5E33]">
              OTENTIKASI PETUGAS
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-[#1F3A34]">
              Masuk ke Dashboard LADS
            </h2>
            <p className="mt-1.5 text-xs sm:text-[13px] text-[#6B675E]">
              Gunakan kredensial arsiparis terdaftar atau lanjutkan melalui SSO
              instansi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
              >
                Email Arsiparis
              </label>
              <div className="relative">
                <Mail className="pointer-events-none w-4 h-4 text-[#6B675E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="arsiparis@lads.go.id"
                  aria-label="Email Arsiparis"
                  className="w-full rounded-xl border border-[#D3C6AE] bg-[#F6F1E7] pl-10 pr-4 py-2.5 text-sm text-[#2A2A28] placeholder:text-[#6B675E]/70 outline-none focus:bg-[#FFFDF8] focus:border-[#1F3A34] focus:ring-2 focus:ring-[#1F3A34]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-semibold text-[#2A2A28]"
                >
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-[11px] font-semibold text-[#6B675E] hover:text-[#1F3A34] underline decoration-[#D3C6AE] hover:decoration-[#1F3A34] underline-offset-2 cursor-pointer transition-colors"
                >
                  Lupa Kata Sandi?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none w-4 h-4 text-[#6B675E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Masukkan kata sandi"
                  aria-label="Kata Sandi"
                  className="w-full rounded-xl border border-[#D3C6AE] bg-[#F6F1E7] pl-10 pr-11 py-2.5 text-sm text-[#2A2A28] placeholder:text-[#6B675E]/70 outline-none focus:bg-[#FFFDF8] focus:border-[#1F3A34] focus:ring-2 focus:ring-[#1F3A34]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#6B675E] hover:text-[#2A2A28] hover:bg-[#EFE6D3] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {errorMsg && (
                <motion.div
                  key={errorKey}
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    x: [0, -6, 6, -4, 4, 0],
                  }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{
                    opacity: { duration: 0.16, ease: ARCHIVAL_EASE },
                    y: { duration: 0.16, ease: ARCHIVAL_EASE },
                    x: { duration: 0.3, ease: "easeInOut" },
                  }}
                  className="flex items-start gap-2 text-xs text-[#7A5E33] bg-[#F3EBD9] border border-[#D9BF8E] rounded-xl px-3.5 py-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B08D57]" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#1F3A34] hover:bg-[#132622] text-white font-semibold py-2.5 px-4 text-sm shadow-[0_4px_12px_rgba(31,58,52,0.22)] active:scale-[0.98] transition-all cursor-pointer"
              >
                Masuk
              </button>

              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EFE6D3] hover:bg-[#E3DACA] text-[#1F3A34] border border-[#D3C6AE] font-semibold py-2.5 px-4 text-xs active:scale-[0.98] transition-all cursor-pointer shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>Isi Akun Demo</span>
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E3DACA]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B675E]">
              Akses Instansi
            </span>
            <span className="h-px flex-1 bg-[#E3DACA]" />
          </div>

          {/* Harmonized SSO & Google Institutional Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onLogin("arsiparis@lads.go.id", "sso")}
              className="w-full rounded-xl bg-[#2A2A28] hover:bg-[#132622] text-[#F6F1E7] border border-[#2A2A28] py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-semibold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#D9BF8E] shrink-0" />
              <span>Masuk dengan SSO Arsiparis</span>
            </button>

            <button
              type="button"
              onClick={() => onLogin("arsiparis.lads@gmail.com", "google")}
              className="w-full rounded-xl bg-[#FFFDF8] hover:bg-[#F6F1E7] text-[#2A2A28] border border-[#D3C6AE] hover:border-[#1F3A34]/50 py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-semibold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <svg
                viewBox="0 0 48 48"
                className="w-4 h-4 shrink-0"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  fill="#FFC107"
                  d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                />
                <path
                  fill="#4CAF50"
                  d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                />
              </svg>
              <span>Masuk dengan Google Instansi</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
