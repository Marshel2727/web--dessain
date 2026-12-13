"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Award,
  Building2,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useSapa, type AdminUser } from "@/context/SapaContext";

export interface AdminProfilePanelProps {
  adminUser: AdminUser;
  onUpdateProfile: (updates: Partial<AdminUser>) => void;
  onLogout: () => void;
  totalProcessed: number;
  totalArchives: number;
}

const ARCHIVAL_EASE = [0.22, 1, 0.36, 1] as const;

function getInitials(fullName: string): string {
  const baseName = fullName.split(",")[0]?.trim() || fullName;
  const parts = baseName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const SESSION_ACTIVITY_LOGS = [
  {
    id: "log-1",
    title: "Login SSO / Kredensial Arsiparis",
    detail: "Autentikasi sesi kerja internal LADS terverifikasi.",
    time: "08:05 WIB",
    status: "Terverifikasi",
  },
  {
    id: "log-2",
    title: "Sinkronisasi Katalog Alih Media",
    detail: "Status digitalisasi dan indeks berkas tersinkron ke portal publik.",
    time: "08:42 WIB",
    status: "Sinkron",
  },
  {
    id: "log-3",
    title: "Validasi Sertifikat TTE BSrE",
    detail: "Kredensial tanda tangan elektronik aktif untuk pengesahan dokumen.",
    time: "09:15 WIB",
    status: "Aktif",
  },
];

export function AdminProfilePanel({
  adminUser,
  onUpdateProfile,
  onLogout,
  totalProcessed,
  totalArchives,
}: AdminProfilePanelProps) {
  const { notify } = useSapa();
  const [prevAdminUser, setPrevAdminUser] = useState<AdminUser>(adminUser);
  const [name, setName] = useState(adminUser.name);
  const [role, setRole] = useState(adminUser.role);
  const [unit, setUnit] = useState(adminUser.unit);
  const [phone, setPhone] = useState(adminUser.phone);
  const [email, setEmail] = useState(adminUser.email);

  if (adminUser !== prevAdminUser) {
    setPrevAdminUser(adminUser);
    setName(adminUser.name);
    setRole(adminUser.role);
    setUnit(adminUser.unit);
    setPhone(adminUser.phone);
    setEmail(adminUser.email);
  }

  const initials = getInitials(adminUser.name);

  const isDirty =
    name.trim() !== adminUser.name.trim() ||
    role.trim() !== adminUser.role.trim() ||
    unit.trim() !== adminUser.unit.trim() ||
    phone.trim() !== adminUser.phone.trim() ||
    email.trim() !== adminUser.email.trim();

  const handleReset = () => {
    setName(adminUser.name);
    setRole(adminUser.role);
    setUnit(adminUser.unit);
    setPhone(adminUser.phone);
    setEmail(adminUser.email);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isDirty) return;
    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const trimmedUnit = unit.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    if (
      !trimmedName ||
      !trimmedRole ||
      !trimmedUnit ||
      !trimmedPhone ||
      !trimmedEmail
    ) {
      notify(
        "Profil belum lengkap",
        "Nama, jabatan, unit kerja, telepon internal, dan email instansi wajib diisi.",
        "info"
      );
      return;
    }

    onUpdateProfile({
      name: trimmedName,
      role: trimmedRole,
      unit: trimmedUnit,
      phone: trimmedPhone,
      email: trimmedEmail,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 4 Cols: Identity & TTE Credential Card */}
      <motion.aside
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: ARCHIVAL_EASE }}
        className="lg:col-span-4 lg:sticky lg:top-24 bg-[#FFFDF8] border border-[#E3DACA] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(31,58,52,0.04)]"
      >
        {/* Deep Archival Teal Banner Header */}
        <div className="bg-[#1F3A34] px-6 pt-7 pb-12 relative">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#DCE5DF]">
            <span>Kartu Identitas Arsiparis</span>
            <span className="px-2 py-0.5 rounded bg-[#132622] border border-white/15 text-[#F3EBD9]">
              Aktif
            </span>
          </div>
        </div>

        {/* Overlapping Monogram Avatar */}
        <div className="px-6 pb-6 -mt-9 relative">
          <div className="relative inline-flex items-center justify-center w-[72px] h-[72px] rounded-full bg-[#1F3A34] text-[#F6F1E7] font-serif text-2xl font-bold border-[3px] border-[#B08D57] shadow-sm">
            {initials}
            <span
              className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#3F7D58] border-2 border-[#FFFDF8]"
              title="Sesi Aktif"
            />
          </div>

          <div className="mt-3.5">
            <h2 className="font-serif text-xl font-bold text-[#1F3A34] leading-snug">
              {adminUser.name}
            </h2>
            <p className="text-sm text-[#6B675E] mt-0.5">{adminUser.role}</p>
          </div>

          {/* Credential Metadata */}
          <dl className="mt-5 pt-4 border-t border-[#E3DACA] space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-[#1F3A34] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <dt className="text-[#6B675E]">NIP Pejabat</dt>
                <dd className="font-mono font-semibold text-[#2A2A28] mt-0.5">
                  {adminUser.nip}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#1F3A34] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <dt className="text-[#6B675E]">Email Instansi</dt>
                <dd className="font-mono text-[#2A2A28] mt-0.5 truncate">
                  {adminUser.email}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-[#B08D57] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <dt className="text-[#6B675E]">Unit Kerja</dt>
                <dd className="text-[#2A2A28] font-medium mt-0.5 leading-snug">
                  {adminUser.unit}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#B08D57] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <dt className="text-[#6B675E]">Telepon Internal</dt>
                <dd className="text-[#2A2A28] font-medium mt-0.5 tabular-nums">
                  {adminUser.phone}
                </dd>
              </div>
            </div>
          </dl>

          {/* Verified BSrE TTE Status Badge */}
          <div className="mt-5 p-3 rounded-lg bg-[#E6F0E8] border border-[#B6D4BE] flex items-start gap-2.5">
            <Award className="w-4 h-4 text-[#3F7D58] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#285A3D]">
                Sertifikat TTE BSrE
              </p>
              <p className="text-xs font-medium text-[#285A3D] mt-0.5">
                {adminUser.tteCertStatus}
              </p>
            </div>
          </div>

          {/* Compact Activity Counters */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-[#F6F1E7] border border-[#E3DACA]">
              <p className="font-mono text-xl font-bold text-[#1F3A34] tabular-nums">
                {totalProcessed}
              </p>
              <p className="text-[11px] text-[#6B675E] mt-0.5">
                Permohonan Selesai
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F6F1E7] border border-[#E3DACA]">
              <p className="font-mono text-xl font-bold text-[#7A5E33] tabular-nums">
                {totalArchives}
              </p>
              <p className="text-[11px] text-[#6B675E] mt-0.5">
                Khazanah Dikelola
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] active:scale-[0.98] text-xs font-semibold text-[#2A2A28] transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#6B675E]" />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </motion.aside>

      {/* Right 8 Cols: 3 Stacked White Cards */}
      <div className="lg:col-span-8 space-y-5">
        {/* Card 1: Informasi Pejabat Arsiparis */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.05, ease: ARCHIVAL_EASE }}
          className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-6 shadow-[0_1px_2px_rgba(31,58,52,0.04)]"
        >
          <div className="pb-4 border-b border-[#E3DACA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1F3A34]">
                Informasi Pejabat Arsiparis
              </h3>
              <p className="text-xs text-[#6B675E] mt-0.5">
                Perbarui data profil pejabat yang ditampilkan pada header dan
                lembar verifikasi internal.
              </p>
            </div>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#EFE6D3] text-[#6B675E] self-start">
              NIP {adminUser.nip}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="admin-profile-name"
                  className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
                >
                  Nama Lengkap &amp; Gelar
                </label>
                <input
                  id="admin-profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-profile-role"
                  className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
                >
                  Jabatan
                </label>
                <input
                  id="admin-profile-role"
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-profile-unit"
                  className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
                >
                  Unit Kerja
                </label>
                <input
                  id="admin-profile-unit"
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-profile-phone"
                  className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
                >
                  Telepon Internal
                </label>
                <input
                  id="admin-profile-phone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] text-sm text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-profile-email"
                className="block text-xs font-semibold text-[#2A2A28] mb-1.5"
              >
                Email Instansi
              </label>
              <input
                id="admin-profile-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-[#D3C6AE] bg-[#F6F1E7] font-mono text-xs text-[#2A2A28] focus:outline-none focus:border-[#1F3A34] focus:bg-[#FFFDF8] transition-colors"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="min-h-[26px] flex items-center">
                <AnimatePresence>
                  {isDirty && (
                    <motion.span
                      key="dirty-indicator"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.18, ease: ARCHIVAL_EASE }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F3EBD9] border border-[#D9BF8E] text-[11px] font-semibold text-[#7A5E33]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B08D57]" />
                      <span>Perubahan belum disimpan</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <AnimatePresence>
                  {isDirty && (
                    <motion.button
                      key="reset-btn"
                      type="button"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: ARCHIVAL_EASE }}
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#D3C6AE] bg-[#FFFDF8] hover:bg-[#EFE6D3] active:scale-[0.98] text-xs font-semibold text-[#2A2A28] transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#6B675E]" />
                      <span>Reset</span>
                    </motion.button>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={!isDirty}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1F3A34] text-white text-xs font-semibold transition-all ${
                    isDirty
                      ? "hover:bg-[#132622] active:scale-[0.98] cursor-pointer"
                      : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>
          </form>
        </motion.section>

        {/* Card 2: Keamanan & Preferensi Sistem */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.1, ease: ARCHIVAL_EASE }}
          className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-6 shadow-[0_1px_2px_rgba(31,58,52,0.04)]"
        >
          <div className="pb-4 border-b border-[#E3DACA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#1F3A34] shrink-0" />
              <h3 className="font-serif text-lg font-bold text-[#1F3A34]">
                Keamanan &amp; Preferensi Sistem
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F0E8] border border-[#B6D4BE] text-xs font-semibold text-[#285A3D] self-start">
              <KeyRound className="w-3.5 h-3.5" />
              <span>2FA SSO: Aktif · Terproteksi</span>
            </span>
          </div>

          <div className="mt-4 divide-y divide-[#E3DACA]">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#2A2A28]">
                  Notifikasi Permohonan Masuk
                </p>
                <p className="text-xs text-[#6B675E] mt-0.5">
                  Tampilkan penanda instan saat pemohon mengirim berkas baru
                  melalui portal publik.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={adminUser.notifyIncoming}
                aria-label="Notifikasi Permohonan Masuk"
                onClick={() =>
                  onUpdateProfile({
                    notifyIncoming: !adminUser.notifyIncoming,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors cursor-pointer ${
                  adminUser.notifyIncoming
                    ? "justify-end bg-[#1F3A34] border-[#1F3A34]"
                    : "justify-start bg-[#EFE6D3] border-[#D3C6AE]"
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className="inline-block h-4 w-4 rounded-full bg-[#FFFDF8] shadow-xs"
                />
              </button>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#2A2A28]">
                  Ringkasan Harian Alih Media
                </p>
                <p className="text-xs text-[#6B675E] mt-0.5">
                  Kirim rekapitulasi progres digitalisasi dan pembubuhan TTE
                  setiap akhir hari kerja.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={adminUser.notifyDailyDigest}
                aria-label="Ringkasan Harian Alih Media"
                onClick={() =>
                  onUpdateProfile({
                    notifyDailyDigest: !adminUser.notifyDailyDigest,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors cursor-pointer ${
                  adminUser.notifyDailyDigest
                    ? "justify-end bg-[#1F3A34] border-[#1F3A34]"
                    : "justify-start bg-[#EFE6D3] border-[#D3C6AE]"
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className="inline-block h-4 w-4 rounded-full bg-[#FFFDF8] shadow-xs"
                />
              </button>
            </div>
          </div>
        </motion.section>

        {/* Card 3: Log Aktivitas Sesi Hari Ini */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.15, ease: ARCHIVAL_EASE }}
          className="bg-[#FFFDF8] border border-[#E3DACA] rounded-xl p-6 shadow-[0_1px_2px_rgba(31,58,52,0.04)]"
        >
          <div className="pb-4 border-b border-[#E3DACA] flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-[#B08D57] shrink-0" />
            <h3 className="font-serif text-lg font-bold text-[#1F3A34]">
              Log Aktivitas Sesi Hari Ini
            </h3>
          </div>

          <div className="mt-5 relative space-y-3">
            {/* Vertical Archival Timeline Connector */}
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-4 bottom-4 w-px bg-[#D3C6AE]"
            />

            {SESSION_ACTIVITY_LOGS.map((entry, idx) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: 0.18 + idx * 0.05,
                  ease: ARCHIVAL_EASE,
                }}
                className="relative pl-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-3.5 w-6 h-6 rounded-full bg-[#FFFDF8] border border-[#B6D4BE] flex items-center justify-center shadow-[0_1px_2px_rgba(31,58,52,0.04)]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7D58]" />
                </span>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-lg bg-[#F6F1E7]/70 border border-[#E3DACA]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2A2A28]">
                      {entry.title}
                    </p>
                    <p className="text-xs text-[#6B675E] mt-0.5">
                      {entry.detail}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:shrink-0">
                    <span className="px-2 py-0.5 rounded bg-[#E6EFEA] text-[#1F3A34] text-[11px] font-semibold">
                      {entry.status}
                    </span>
                    <span className="font-mono text-xs text-[#6B675E] tabular-nums">
                      {entry.time}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
