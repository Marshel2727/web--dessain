"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSapa } from "@/context/SapaContext";
import { HeritageIcon, type HeritageIconId } from "@/components/ui/HeritageIcons";
import type { TrackingRecord } from "@/types/sapa";

const RESI_RE = /^LADS-\d{4}-\d{4}$/;

const SEED_RECEIPTS = [
  "LADS-2026-0891",
  "LADS-2026-0456",
  "LADS-2026-1024",
  "LADS-2026-0745",
  "LADS-2026-0914",
] as const;

const SEED_RECEIPT_SET = new Set<string>(SEED_RECEIPTS);

const STEP_ICON_MAP: Record<1 | 2 | 3 | 4, HeritageIconId> = {
  1: "i-inbox",
  2: "i-clipboard",
  3: "i-pen",
  4: "i-check-circle",
};

type HubViewStatus = "idle" | "loading" | "found" | "not-found";

function findRecord(
  records: Record<string, TrackingRecord>,
  code: string
): TrackingRecord | null {
  if (!code) return null;
  if (records[code]) return records[code];
  const upper = code.toUpperCase();
  return (
    Object.values(records).find(
      (item) => item.receiptNumber.toUpperCase() === upper
    ) ?? null
  );
}

export function TrackingHubPage() {
  const {
    trackingRecords,
    services,
    activeReceipt,
    setActiveReceipt,
    trackTrigger,
    openSubmission,
    notify,
  } = useSapa();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputValue, setInputValue] = useState("");
  const [errorKind, setErrorKind] = useState<"empty" | "format" | null>(null);
  const [viewStatus, setViewStatus] = useState<HubViewStatus>("idle");
  const [searchedCode, setSearchedCode] = useState("");
  const [stampsIn, setStampsIn] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordsRef = useRef(trackingRecords);
  const lastTrackedQueryRef = useRef<string | null>(null);
  const handledTriggerRef = useRef(0);

  useEffect(() => {
    recordsRef.current = trackingRecords;
  }, [trackingRecords]);

  const cancelPending = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelPending();
  }, [cancelPending]);

  const { userReceipts, seedRecords } = useMemo(() => {
    const user: TrackingRecord[] = [];
    for (const [key, rec] of Object.entries(trackingRecords)) {
      if (!SEED_RECEIPT_SET.has(key)) {
        user.push(rec);
      }
    }
    const seeds = SEED_RECEIPTS.map((code) => trackingRecords[code]).filter(
      (rec): rec is TrackingRecord => Boolean(rec)
    );
    return { userReceipts: user, seedRecords: seeds };
  }, [trackingRecords]);

  const runTrack = useCallback(
    (
      rawCode: string,
      options: { syncUrl?: boolean; updateActive?: boolean } = {}
    ) => {
      const { syncUrl = true, updateActive = true } = options;
      const code = rawCode.trim().toUpperCase().replace(/\s+/g, "");
      setInputValue(code);

      if (!code) {
        setErrorKind("empty");
        inputRef.current?.focus();
        return;
      }

      if (!RESI_RE.test(code)) {
        setErrorKind("format");
        inputRef.current?.focus();
        return;
      }

      setErrorKind(null);
      cancelPending();
      setSearchedCode(code);
      setStampsIn(false);
      setViewStatus("loading");
      lastTrackedQueryRef.current = code;

      if (updateActive) {
        setActiveReceipt(code);
      }

      if (syncUrl) {
        router.replace(`/pelacakan?resi=${encodeURIComponent(code)}`, {
          scroll: false,
        });
      }

      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const found = findRecord(recordsRef.current, code);
        if (!found) {
          setViewStatus("not-found");
          return;
        }
        setViewStatus("found");
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            setStampsIn(true);
          });
        });
      }, reduceMotion ? 0 : 650);
    },
    [cancelPending, router, setActiveReceipt]
  );

  const resiParamRaw = searchParams.get("resi");
  const resiParam = resiParamRaw
    ? resiParamRaw.trim().toUpperCase().replace(/\s+/g, "")
    : "";

  useEffect(() => {
    if (resiParam && resiParam !== lastTrackedQueryRef.current) {
      const id = requestAnimationFrame(() => {
        lastTrackedQueryRef.current = resiParam;
        runTrack(resiParam, { syncUrl: false, updateActive: true });
      });
      return () => cancelAnimationFrame(id);
    }

    if (
      !resiParam &&
      trackTrigger > 0 &&
      trackTrigger !== handledTriggerRef.current &&
      activeReceipt
    ) {
      const id = requestAnimationFrame(() => {
        handledTriggerRef.current = trackTrigger;
        runTrack(activeReceipt, { syncUrl: false, updateActive: false });
      });
      return () => cancelAnimationFrame(id);
    }
  }, [resiParam, trackTrigger, activeReceipt, runTrack]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runTrack(inputValue, { syncUrl: true, updateActive: true });
  };

  const handleCopyShareLink = async (code: string) => {
    const shareUrl = `${window.location.origin}/pelacakan?resi=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify("Tautan resi disalin", `${shareUrl} disalin ke papan klip.`);
    } catch {
      notify("Salin tautan manual", shareUrl, "info");
    }
  };

  const foundRecord =
    viewStatus === "found" ? findRecord(trackingRecords, searchedCode) : null;
  const matchedService = foundRecord
    ? services.find((svc) => svc.id === foundRecord.serviceId)
    : undefined;
  const isFinished = foundRecord ? foundRecord.currentStep >= 4 : false;
  const targetProgress = foundRecord
    ? foundRecord.currentStep >= 4
      ? 1
      : (foundRecord.currentStep - 1) / 3
    : 0;
  const progressValue = stampsIn ? targetProgress : 0;

  return (
    <>
      <section className="subpage-hero">
        <div className="container">
          <nav className="subpage-crumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Lacak Status</span>
          </nav>

          <div className="subpage-head-row">
            <div>
              <p className="hero-kicker">Pelacakan Real-Time LADS</p>
              <h1>Pusat Pelacakan &amp; Riwayat Resi</h1>
              <p className="lead">
                Pantau disposisi arsiparis secara menyeluruh, cek log catatan
                tiap tahap, verifikasi kode TTE BSrE, atau cetak bukti disposisi.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-brass"
              onClick={() => openSubmission()}
            >
              Ajukan Permohonan Baru
            </button>
          </div>
        </div>
      </section>

      <section
        className="section folder f-sand is-tab-in"
        data-tab="Lacak Status"
      >
        <div className="container">
          <div className="tracking-hub-grid">
            <div className="track-card">
              <form
                className="track-form"
                onSubmit={handleSubmit}
                noValidate
              >
                <label htmlFor="hub-track-input" className="track-label">
                  Nomor resi permohonan
                </label>
                <div className="track-row">
                  <input
                    ref={inputRef}
                    id="hub-track-input"
                    className="mono"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (errorKind) setErrorKind(null);
                    }}
                    placeholder="LADS-2026-0891"
                    aria-invalid={errorKind ? "true" : "false"}
                    aria-describedby="hub-track-hint hub-track-error"
                  />
                  <button type="submit" className="btn btn-primary">
                    <HeritageIcon id="i-search" /> Lacak
                  </button>
                </div>

                <p className="track-error" id="hub-track-error" role="alert">
                  {errorKind === "empty" &&
                    "Masukkan nomor resi terlebih dahulu."}
                  {errorKind === "format" && (
                    <>
                      Format nomor resi tidak sesuai. Gunakan format{" "}
                      <span className="mono">LADS-2026-0891</span>.
                    </>
                  )}
                </p>

                <p className="track-hint" id="hub-track-hint">
                  Masukkan kode resi atau pilih langsung dari riwayat resi di
                  samping.
                </p>
              </form>

              <div className="track-result" aria-live="polite">
                {viewStatus === "idle" && (
                  <div className="track-empty">
                    <HeritageIcon id="i-archive" />
                    <p>
                      Masukkan nomor resi atau pilih salah satu nomor pada
                      daftar riwayat untuk menampilkan lembar disposisi lengkap.
                    </p>
                  </div>
                )}

                {viewStatus === "loading" && (
                  <div className="track-loading" aria-label="Memuat status">
                    <div className="skeleton" style={{ width: "40%" }} />
                    <div className="skeleton" style={{ width: "70%" }} />
                    <div className="skeleton" style={{ height: "64px" }} />
                  </div>
                )}

                {(viewStatus === "not-found" ||
                  (viewStatus === "found" && !foundRecord)) && (
                  <div className="track-empty">
                    <HeritageIcon id="i-alert" />
                    <p>
                      <strong style={{ color: "var(--ink)" }}>
                        Nomor resi {searchedCode} tidak ditemukan.
                      </strong>
                      <br />
                      Periksa kembali nomor pada bukti pengajuan, atau pilih
                      nomor simulasi dari panel riwayat.
                    </p>
                  </div>
                )}

                {viewStatus === "found" && foundRecord && (
                  <>
                    <div className="slip-head">
                      <div>
                        <span className="slip-label">Nomor resi</span>
                        <strong className="mono">
                          {foundRecord.receiptNumber}
                        </strong>
                      </div>
                      <p className="slip-status">
                        {isFinished
                          ? "Selesai, dokumen siap"
                          : `Tahap ${foundRecord.currentStep} dari 4, sedang diproses`}
                      </p>
                    </div>

                    <dl className="slip-meta">
                      <div>
                        <dt>Layanan</dt>
                        <dd>
                          {matchedService?.name ?? foundRecord.serviceName}
                        </dd>
                      </div>
                      <div>
                        <dt>Pemohon</dt>
                        <dd>
                          {foundRecord.applicantName}, {foundRecord.institution}
                        </dd>
                      </div>
                      <div>
                        <dt>Diajukan</dt>
                        <dd>{foundRecord.submittedAt}</dd>
                      </div>
                      {foundRecord.documentFileName && (
                        <div>
                          <dt>Berkas</dt>
                          <dd className="mono">
                            {foundRecord.documentFileName}
                          </dd>
                        </div>
                      )}
                      {foundRecord.tteVerificationCode && (
                        <div>
                          <dt>Kode TTE</dt>
                          <dd className="mono">
                            {foundRecord.tteVerificationCode}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <ol
                      className={`stamps${stampsIn ? " is-in" : ""}`}
                      style={{ "--p": progressValue } as CSSProperties}
                      aria-label={`Tahapan permohonan ${foundRecord.receiptNumber}`}
                    >
                      {foundRecord.stages.map((stage, index) => {
                        const st =
                          isFinished || stage.status === "completed"
                            ? "is-done"
                            : stage.status === "current"
                              ? "is-active"
                              : "is-pending";
                        const srStatus =
                          st === "is-done"
                            ? "selesai"
                            : st === "is-active"
                              ? "sedang berjalan"
                              : "menunggu";
                        const dateLabel =
                          st === "is-done"
                            ? stage.timestamp || "Selesai"
                            : st === "is-active"
                              ? stage.timestamp
                                ? `Sedang diproses · ${stage.timestamp}`
                                : "Sedang diproses"
                              : "Menunggu";

                        return (
                          <li
                            key={stage.step}
                            className={`stamp-cell ${st}`}
                            style={{ "--i": index } as CSSProperties}
                            aria-current={st === "is-active" ? "step" : undefined}
                          >
                            <span className="stamp-slot">
                              <span className="stamp">
                                {st === "is-pending" ? (
                                  <b>{stage.step}</b>
                                ) : (
                                  <HeritageIcon
                                    id={
                                      st === "is-done"
                                        ? "i-check"
                                        : STEP_ICON_MAP[stage.step]
                                    }
                                  />
                                )}
                              </span>
                            </span>
                            <div className="stamp-body">
                              <span className="stamp-num">
                                Tahap {stage.step}
                                <span className="sr-only">, {srStatus}</span>
                              </span>
                              <h4>{stage.title}</h4>
                              <p>{stage.description}</p>
                              <span className="stamp-date">{dateLabel}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>

                    {isFinished && (
                      <div className="tte-verify-box">
                        <img
                          src="/assets/heritage/seal.svg"
                          alt=""
                          width={64}
                          height={64}
                        />
                        <div className="tte-verify-body">
                          <strong>Dokumen Terverifikasi TTE BSrE</strong>
                          <span className="tte-verify-code">
                            {foundRecord.tteVerificationCode ??
                              `BSRE-LADS-${foundRecord.receiptNumber}`}
                          </span>
                          <p style={{ fontSize: "13.5px", color: "var(--ink-soft)" }}>
                            Sah secara hukum sesuai UU ITE dan setara tanda
                            tangan basah serta cap resmi LADS.
                          </p>
                        </div>
                      </div>
                    )}

                    <ol
                      className="stage-audit-list"
                      aria-label="Log catatan dan waktu disposisi"
                    >
                      {foundRecord.stages.map((stage) => {
                        const itemState =
                          isFinished || stage.status === "completed"
                            ? "is-done"
                            : stage.status === "current"
                              ? "is-active"
                              : "";
                        const statusText =
                          itemState === "is-done"
                            ? "Selesai"
                            : itemState === "is-active"
                              ? "Sedang diproses"
                              : "Menunggu";
                        return (
                          <li
                            key={stage.step}
                            className={`stage-audit-item${itemState ? ` ${itemState}` : ""}`}
                          >
                            <span
                              className="mono"
                              style={{
                                fontSize: "12.5px",
                                fontWeight: 600,
                                color: "var(--brass-text)",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Tahap {stage.step}
                            </span>
                            <div style={{ display: "grid", gap: "3px" }}>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  justifyContent: "space-between",
                                  gap: "6px 12px",
                                }}
                              >
                                <strong style={{ color: "var(--ink)" }}>
                                  {stage.title}
                                </strong>
                                <span
                                  className="mono"
                                  style={{
                                    fontSize: "12px",
                                    color: "var(--muted)",
                                  }}
                                >
                                  {stage.timestamp ?? "Menunggu antrean"} ·{" "}
                                  {statusText}
                                </span>
                              </div>
                              <p
                                style={{
                                  fontSize: "13.5px",
                                  color: "var(--muted)",
                                }}
                              >
                                {stage.officerNote ??
                                  "Belum ada catatan petugas pada tahap ini."}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>

                    <div className="track-actions">
                      {!isFinished && (
                        <p className="track-note">
                          Estimasi selesai: {foundRecord.estimatedCompletion}
                          {matchedService?.estimatedTime
                            ? ` (${matchedService.estimatedTime})`
                            : ""}
                          .
                        </p>
                      )}
                      {isFinished && (
                        <p className="track-note">
                          Dokumen ditandatangani elektronik dan siap diunduh.
                        </p>
                      )}

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() =>
                          handleCopyShareLink(foundRecord.receiptNumber)
                        }
                      >
                        <HeritageIcon id="i-copy" /> Salin Tautan Resi
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => window.print()}
                      >
                        <HeritageIcon id="i-file" /> Cetak Disposisi
                      </button>

                      {isFinished ? (
                        <a
                          className="btn btn-primary"
                          href="/assets/docs/contoh-dokumen-tte.pdf"
                          download
                        >
                          <HeritageIcon id="i-download" /> Unduh Dokumen TTE
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            runTrack(foundRecord.receiptNumber, {
                              syncUrl: false,
                              updateActive: false,
                            })
                          }
                        >
                          Perbarui status
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            <aside className="tracking-history" aria-label="Riwayat nomor resi">
              <div className="history-group">
                <h2 className="history-group-title">
                  Pengajuan Anda di Perangkat Ini
                </h2>
                {userReceipts.length === 0 ? (
                  <div
                    style={{
                      display: "grid",
                      gap: "10px",
                      fontSize: "13.5px",
                      color: "var(--muted)",
                    }}
                  >
                    <p>
                      Belum ada pengajuan baru yang tersimpan di perangkat ini.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openSubmission()}
                    >
                      Ajukan Layanan
                    </button>
                  </div>
                ) : (
                  <ul
                    style={{
                      listStyle: "none",
                      margin: 0,
                      padding: 0,
                      display: "grid",
                      gap: "8px",
                    }}
                  >
                    {userReceipts.map((rec) => {
                      const isActive =
                        searchedCode === rec.receiptNumber &&
                        viewStatus === "found";
                      return (
                        <li key={rec.receiptNumber}>
                          <button
                            type="button"
                            className={`history-item${isActive ? " is-active" : ""}`}
                            onClick={() =>
                              runTrack(rec.receiptNumber, {
                                syncUrl: true,
                                updateActive: true,
                              })
                            }
                          >
                            <span className="history-item-head">
                              <span className="history-item-code">
                                {rec.receiptNumber}
                              </span>
                              <span
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  color:
                                    rec.currentStep >= 4
                                      ? "var(--success)"
                                      : "var(--brass-text)",
                                }}
                              >
                                {rec.currentStep >= 4
                                  ? "Selesai"
                                  : `Tahap ${rec.currentStep}/4`}
                              </span>
                            </span>
                            <span
                              style={{
                                fontSize: "14px",
                                fontWeight: 600,
                                color: "var(--ink)",
                              }}
                            >
                              {rec.applicantName}
                            </span>
                            <span className="history-item-meta">
                              {rec.serviceName}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="history-group">
                <h2 className="history-group-title">Resi Simulasi LADS</h2>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    gap: "8px",
                  }}
                >
                  {seedRecords.map((rec) => {
                    const isActive =
                      searchedCode === rec.receiptNumber &&
                      viewStatus === "found";
                    return (
                      <li key={rec.receiptNumber}>
                        <button
                          type="button"
                          className={`history-item${isActive ? " is-active" : ""}`}
                          onClick={() =>
                            runTrack(rec.receiptNumber, {
                              syncUrl: true,
                              updateActive: true,
                            })
                          }
                        >
                          <span className="history-item-head">
                            <span className="history-item-code">
                              {rec.receiptNumber}
                            </span>
                            <span
                              style={{
                                fontSize: "12px",
                                fontWeight: 600,
                                color:
                                  rec.currentStep >= 4
                                    ? "var(--success)"
                                    : "var(--brass-text)",
                              }}
                            >
                              {rec.currentStep >= 4
                                ? "Selesai"
                                : `Tahap ${rec.currentStep}/4`}
                            </span>
                          </span>
                          <span
                            style={{
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "var(--ink)",
                            }}
                          >
                            {rec.applicantName}
                          </span>
                          <span className="history-item-meta">
                            {rec.serviceName}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
