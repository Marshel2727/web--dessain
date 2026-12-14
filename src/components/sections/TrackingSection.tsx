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
import { HeritageIcon, type HeritageIconId } from "@/components/ui/HeritageIcons";
import type { ServiceItem, TrackingRecord } from "@/types/sapa";

export interface TrackingSectionProps {
  records: Record<string, TrackingRecord>;
  services: ServiceItem[];
  activeReceipt: string;
  trackTrigger: number;
  onActiveReceiptChange: (receipt: string) => void;
}

const RESI_RE = /^LADS-\d{4}-\d{4}$/;

const SAMPLE_RECEIPTS = [
  "LADS-2026-0891",
  "LADS-2026-0456",
  "LADS-2026-1024",
  "LADS-2026-0745",
] as const;

const KNOWN_SEED_RECEIPTS = new Set<string>([
  ...SAMPLE_RECEIPTS,
  "LADS-2026-0914",
]);

const STEP_ICON_MAP: Record<1 | 2 | 3 | 4, HeritageIconId> = {
  1: "i-inbox",
  2: "i-clipboard",
  3: "i-pen",
  4: "i-check-circle",
};

type TrackViewStatus = "idle" | "loading" | "found" | "not-found";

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

export function TrackingSection({
  records,
  services,
  activeReceipt,
  trackTrigger,
  onActiveReceiptChange,
}: TrackingSectionProps) {
  const [inputValue, setInputValue] = useState("");
  const [errorKind, setErrorKind] = useState<"empty" | "format" | null>(null);
  const [viewStatus, setViewStatus] = useState<TrackViewStatus>("idle");
  const [searchedCode, setSearchedCode] = useState("");
  const [stampsIn, setStampsIn] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordsRef = useRef(records);
  const handledTriggerRef = useRef(0);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  const sampleButtons = useMemo(() => {
    const keys = Object.keys(records);
    const orderedSamples = SAMPLE_RECEIPTS.filter((code) => Boolean(records[code]));
    const customReceipts = keys.filter((code) => !KNOWN_SEED_RECEIPTS.has(code));
    return [...orderedSamples, ...customReceipts];
  }, [records]);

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

  const runTrack = useCallback(
    (rawCode: string, notifyParent = true) => {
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
      if (notifyParent) {
        onActiveReceiptChange(code);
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
    [cancelPending, onActiveReceiptChange]
  );

  useEffect(() => {
    if (trackTrigger <= 0 || trackTrigger === handledTriggerRef.current) return;
    if (!activeReceipt) return;
    const id = requestAnimationFrame(() => {
      handledTriggerRef.current = trackTrigger;
      runTrack(activeReceipt, false);
    });
    return () => cancelAnimationFrame(id);
  }, [trackTrigger, activeReceipt, runTrack]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runTrack(inputValue);
  };

  const foundRecord =
    viewStatus === "found" ? findRecord(records, searchedCode) : null;
  const matchedService = foundRecord
    ? services.find((svc) => svc.id === foundRecord.serviceId)
    : undefined;
  const isRejected = foundRecord?.status === "rejected";
  const isFinished = foundRecord
    ? !isRejected && foundRecord.currentStep >= 4
    : false;
  const targetProgress = foundRecord
    ? isFinished
      ? 1
      : (foundRecord.currentStep - 1) / 3
    : 0;
  const progressValue = stampsIn ? targetProgress : 0;

  return (
    <section
      className="section folder f-sand"
      id="lacak"
      aria-labelledby="lacak-title"
      data-tab="Lacak Status"
    >
      <div className="container">
        <div className="section-head reveal">
          <div>
            <h2 id="lacak-title">Tahu persis posisi permohonan Anda</h2>
          </div>
          <p className="section-desc">
            Masukkan nomor resi yang Anda terima setelah mengajukan. Status
            diperbarui setiap kali arsiparis menyelesaikan satu tahap.
          </p>
        </div>

        <div className="track-card reveal">
          <form className="track-form" id="track-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="track-input" className="track-label">
              Nomor resi permohonan
            </label>
            <div className="track-row">
              <input
                ref={inputRef}
                id="track-input"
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
                aria-describedby="track-hint track-error"
              />
              <button type="submit" className="btn btn-primary">
                <HeritageIcon id="i-search" /> Lacak
              </button>
            </div>

            <p className="track-error" id="track-error" role="alert">
              {errorKind === "empty" && "Masukkan nomor resi terlebih dahulu."}
              {errorKind === "format" && (
                <>
                  Format nomor resi tidak sesuai. Gunakan format{" "}
                  <span className="mono">LADS-2026-0891</span>.
                </>
              )}
            </p>

            <p className="track-hint" id="track-hint">
              <span>Coba:</span>
              {sampleButtons.map((code, index) => (
                <span key={code}>
                  {index > 0 && ", "}
                  <button
                    type="button"
                    className="resi-link"
                    onClick={() => runTrack(code)}
                  >
                    {code}
                  </button>
                </span>
              ))}
            </p>
          </form>

          <div className="track-result" id="track-result" aria-live="polite">
            {viewStatus === "idle" && (
              <div className="track-empty">
                <HeritageIcon id="i-archive" />
                <p>
                  Hasil pelacakan akan tampil di sini, lengkap dengan tahap
                  proses dan waktunya.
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
                  Periksa kembali nomor pada bukti pengajuan, atau coba salah
                  satu nomor simulasi di atas.
                </p>
              </div>
            )}

            {viewStatus === "found" && foundRecord && (
              <>
                <div className="slip-head">
                  <div>
                    <span className="slip-label">Nomor resi</span>
                    <strong className="mono">{foundRecord.receiptNumber}</strong>
                  </div>
                  <p className={`slip-status${isRejected ? " is-rejected" : ""}`}>
                    {isRejected
                      ? `Ditolak pada Tahap ${foundRecord.currentStep}`
                      : isFinished
                        ? "Selesai, dokumen siap"
                        : `Tahap ${foundRecord.currentStep} dari 4, sedang diproses`}
                  </p>
                </div>

                <dl className="slip-meta">
                  <div>
                    <dt>Layanan</dt>
                    <dd>{matchedService?.name ?? foundRecord.serviceName}</dd>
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
                  {foundRecord.tteVerificationCode && (
                    <div>
                      <dt>Kode TTE</dt>
                      <dd className="mono">{foundRecord.tteVerificationCode}</dd>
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
                      stage.status === "rejected"
                        ? "is-rejected"
                        : isFinished || stage.status === "completed"
                          ? "is-done"
                          : stage.status === "current"
                            ? "is-active"
                            : "is-pending";
                    const srStatus =
                      st === "is-rejected"
                        ? "ditolak"
                        : st === "is-done"
                          ? "selesai"
                          : st === "is-active"
                            ? "sedang berjalan"
                            : "menunggu";
                    const dateLabel =
                      st === "is-rejected"
                        ? stage.timestamp
                          ? `Ditolak · ${stage.timestamp}`
                          : "Ditolak"
                        : st === "is-done"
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
                                  st === "is-rejected"
                                    ? "i-x"
                                    : st === "is-done"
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
                          {stage.officerNote && (
                            <p
                              className="stamp-note"
                              style={{ fontSize: "12.5px", marginTop: "6px" }}
                            >
                              {stage.officerNote}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <div className="track-actions">
                  {isRejected ? (
                    <>
                      <p className="track-note">
                        {foundRecord.rejectionReason ??
                          "Permohonan ditolak oleh arsiparis."}
                      </p>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => runTrack(searchedCode)}
                      >
                        Perbarui status
                      </button>
                    </>
                  ) : isFinished ? (
                    <>
                      <p className="track-note">
                        Dokumen ditandatangani elektronik dan siap diunduh.
                      </p>
                      <a
                        className="btn btn-primary"
                        href="/assets/docs/contoh-dokumen-tte.pdf"
                        download
                      >
                        <HeritageIcon id="i-download" /> Unduh Dokumen
                      </a>
                    </>
                  ) : (
                    <>
                      <p className="track-note">
                        Estimasi selesai: {foundRecord.estimatedCompletion}
                        {matchedService?.estimatedTime
                          ? ` (${matchedService.estimatedTime})`
                          : ""}
                        .
                      </p>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => runTrack(searchedCode)}
                      >
                        Perbarui status
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="section-more-wrap">
          <Link
            href={
              foundRecord
                ? `/pelacakan?resi=${encodeURIComponent(foundRecord.receiptNumber)}`
                : "/pelacakan"
            }
            className="btn btn-primary"
          >
            Buka Pusat Pelacakan &amp; Riwayat{" "}
            <HeritageIcon id="i-arrow" className="icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
