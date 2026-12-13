"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";

export interface AdminLoginCardProps {
  onLogin: (
    email?: string,
    method?: "credentials" | "sso" | "google"
  ) => void;
  onForgotPassword: () => void;
}

export function AdminLoginCard({
  onLogin,
  onForgotPassword,
}: AdminLoginCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg("Masukkan email dan kata sandi, atau klik Isi Akun Demo.");
      return;
    }
    setErrorMsg("");
    onLogin(email.trim(), "credentials");
  };

  const handleFillDemo = () => {
    setEmail("arsiparis@lads.go.id");
    setPassword("lads2026");
    setErrorMsg("");
  };

  return (
    <section className="min-h-[calc(100vh-132px)] bg-[#F7F5F0] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-[380px] bg-[#FFFFFF] rounded-[14px] border border-[#E4DFD3] shadow-[0_12px_36px_rgba(28,27,24,0.10)] px-8 py-8">
        {/* Compact LADS Archivist Badge */}
        <div className="flex justify-center mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFECE4] border border-[#E4DFD3] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#143A3B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B4692D]" />
            LADS · PORTAL ARSIPARIS
          </span>
        </div>

        <h1 className="text-center font-serif text-[28px] font-extrabold tracking-tight text-[#1C1B18] mb-6">
          Selamat Datang
        </h1>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Email (arsiparis@lads.go.id)"
            aria-label="Email Arsiparis"
            className="w-full rounded-[20px] border border-[#CFC8B8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/75 outline-none focus:border-[#143A3B] transition-colors"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Kata Sandi"
            aria-label="Kata Sandi"
            className="w-full rounded-[20px] border border-[#CFC8B8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#1C1B18] placeholder:text-[#5F5B52]/75 outline-none focus:border-[#143A3B] transition-colors"
          />

          {errorMsg && (
            <p className="text-xs text-[#945421] bg-[#F7EDE3] border border-[#E3C5AB] rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="text-right -mt-1">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-[11px] font-bold text-[#5F5B52] hover:text-[#1C1B18] underline decoration-[#5F5B52] cursor-pointer transition-colors"
            >
              Lupa Kata Sandi?
            </button>
          </div>

          <button
            type="submit"
            className="w-full rounded-[20px] bg-[#143A3B] hover:bg-[#0D2829] text-white font-semibold py-2.5 px-4 text-sm shadow-[0_3px_8px_rgba(20,58,59,0.24)] active:shadow-none transition-all cursor-pointer"
          >
            Masuk
          </button>
        </form>

        <p className="mt-4 text-[11px] text-[#5F5B52] text-center">
          Mode prototipe?{" "}
          <button
            type="button"
            onClick={handleFillDemo}
            className="font-bold text-[#143A3B] hover:text-[#0D2829] underline decoration-[#143A3B] cursor-pointer"
          >
            Isi Akun Demo
          </button>
        </p>

        {/* Pill SSO Buttons matching reference */}
        <div className="mt-5 flex flex-col gap-3.5">
          <button
            type="button"
            onClick={() => onLogin("arsiparis@lads.go.id", "sso")}
            className="w-full rounded-[20px] bg-[#1C1B18] hover:bg-black text-white border-2 border-[#1C1B18] py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-semibold shadow-[0_6px_18px_rgba(28,27,24,0.12)] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#E8C5A5]" />
            <span>Masuk dengan SSO Arsiparis</span>
          </button>

          <button
            type="button"
            onClick={() => onLogin("arsiparis.lads@gmail.com", "google")}
            className="w-full rounded-[20px] bg-[#FFFFFF] hover:bg-[#F7F5F0] text-[#1C1B18] border-2 border-[#747474]/70 py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-semibold shadow-[0_6px_18px_rgba(28,27,24,0.06)] transition-colors cursor-pointer"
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
    </section>
  );
}
