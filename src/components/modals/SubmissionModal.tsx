"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HeritageIcon } from "@/components/ui/HeritageIcons";
import { useSapa } from "@/context/SapaContext";
import { createNewTrackingRecord } from "@/data/tracking";
import type { ServiceItem, SubmissionFormData, TrackingRecord } from "@/types/sapa";

export interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: ServiceItem[];
  initialServiceId?: string;
  prefilledNote?: string;
  onSubmitSuccess: (record: TrackingRecord) => void;
  onTrackCreatedReceipt: (receiptNumber: string) => void;
  onNotify: (title: string, description?: string) => void;
}

interface SelectedFileMeta {
  name: string;
  sizeLabel: string;
  mimeType?: string;
  dataUrl?: string;
  isReading?: boolean;
}

type FieldKey = "layanan" | "nama" | "instansi" | "email" | "file";

const STEP_TITLES = [
  "Layanan apa yang Anda ajukan?",
  "Siapa yang mengajukan?",
  "Unggah surat pengantar",
] as const;

const STEP_KEYS: Record<1 | 2 | 3, FieldKey[]> = {
  1: ["layanan"],
  2: ["nama", "instansi", "email"],
  3: ["file"],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ACCEPTED_EXT_RE = /\.(pdf|jpe?g|png|docx)$/i;

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function SubmissionModal({
  isOpen,
  onClose,
  services,
  initialServiceId,
  prefilledNote,
  onSubmitSuccess,
  onTrackCreatedReceipt,
}: SubmissionModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);
  const isUnmountingRef = useRef(false);
  const restoredOnCloseRef = useRef(false);
  const [hasCreatedRecord, setHasCreatedRecord] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      skipRestoreFocusRef.current = false;
      isUnmountingRef.current = false;
      restoredOnCloseRef.current = false;
      if (!dialog.open) {
        lastTriggerRef.current = document.activeElement as HTMLElement | null;
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      isUnmountingRef.current = true;
      if (dialog?.open) {
        dialog.close();
      }
      if (
        !skipRestoreFocusRef.current &&
        !restoredOnCloseRef.current &&
        lastTriggerRef.current &&
        document.contains(lastTriggerRef.current)
      ) {
        lastTriggerRef.current.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleDialogClose = () => {
    if (isUnmountingRef.current) return;
    setHasCreatedRecord(false);
    if (isOpen) {
      onClose();
    }
    if (
      !skipRestoreFocusRef.current &&
      lastTriggerRef.current &&
      document.contains(lastTriggerRef.current)
    ) {
      restoredOnCloseRef.current = true;
      lastTriggerRef.current.focus({ preventScroll: true });
    }
  };

  const handleTrackCreated = (receiptNumber: string) => {
    skipRestoreFocusRef.current = true;
    onClose();
    onTrackCreatedReceipt(receiptNumber);
  };

  return (
    <dialog
      ref={dialogRef}
      className="sapa-modal modal"
      id="apply-modal"
      aria-labelledby={isOpen && hasCreatedRecord ? "success-title" : "modal-title"}
      onClose={handleDialogClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {isOpen ? (
        <SubmissionModalBody
          key={`${initialServiceId ?? "default"}::${prefilledNote ?? ""}`}
          services={services}
          initialServiceId={initialServiceId}
          prefilledNote={prefilledNote}
          onClose={onClose}
          onSubmitSuccess={onSubmitSuccess}
          onRecordCreated={() => setHasCreatedRecord(true)}
          onTrackCreatedReceipt={handleTrackCreated}
        />
      ) : null}
    </dialog>
  );
}

interface SubmissionModalBodyProps {
  services: ServiceItem[];
  initialServiceId?: string;
  prefilledNote?: string;
  onClose: () => void;
  onSubmitSuccess: (record: TrackingRecord) => void;
  onRecordCreated: () => void;
  onTrackCreatedReceipt: (receiptNumber: string) => void;
}

function SubmissionModalBody({
  services,
  initialServiceId,
  prefilledNote,
  onClose,
  onSubmitSuccess,
  onRecordCreated,
  onTrackCreatedReceipt,
}: SubmissionModalBodyProps) {
  const { trackingRecords } = useSapa();
  const matchedServiceId =
    services.find((s) => s.id === initialServiceId)?.id ?? "";

  const modalTitleRef = useRef<HTMLHeadingElement | null>(null);
  const svcOptionsRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const instInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const successTitleRef = useRef<HTMLHeadingElement | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const fileReadSeqRef = useRef(0);

  const [step, setStep] = useState<1 | 2 | 3>(() =>
    matchedServiceId ? 2 : 1
  );
  const [serviceId, setServiceId] = useState(matchedServiceId);
  const [applicantName, setApplicantName] = useState("");
  const [institution, setInstitution] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const notes = prefilledNote ?? "";
  const [selectedFile, setSelectedFile] = useState<SelectedFileMeta | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRecord, setCreatedRecord] = useState<TrackingRecord | null>(
    null
  );
  const [copyNote, setCopyNote] = useState("");
  const [errors, setErrors] = useState<Record<FieldKey, string>>({
    layanan: "",
    nama: "",
    instansi: "",
    email: "",
    file: "",
  });

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      if (matchedServiceId) {
        nameInputRef.current?.focus();
      } else {
        const firstRadio = svcOptionsRef.current?.querySelector<HTMLInputElement>(
          "input:checked, input"
        );
        (firstRadio ?? modalTitleRef.current)?.focus();
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
      fileReadSeqRef.current += 1;
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, [matchedServiceId]);

  const focusStep = (targetStep: 1 | 2 | 3) => {
    requestAnimationFrame(() => {
      if (targetStep === 1) {
        const target =
          svcOptionsRef.current?.querySelector<HTMLInputElement>("input:checked") ??
          svcOptionsRef.current?.querySelector<HTMLInputElement>("input");
        target?.focus();
      } else if (targetStep === 2) {
        nameInputRef.current?.focus();
      } else {
        modalTitleRef.current?.focus();
      }
    });
  };

  const goStep = (nextStep: 1 | 2 | 3, shouldFocus = true) => {
    setStep(nextStep);
    if (shouldFocus) {
      focusStep(nextStep);
    }
  };

  const validateField = (
    key: FieldKey,
    override?: {
      layanan?: string;
      nama?: string;
      instansi?: string;
      email?: string;
      file?: SelectedFileMeta | null;
    }
  ): boolean => {
    let msg = "";
    if (key === "layanan") {
      const val = override?.layanan ?? serviceId;
      if (!val) msg = "Pilih jenis layanan yang diajukan.";
    } else if (key === "nama") {
      const val = (override?.nama ?? applicantName).trim();
      if (!val) msg = "Nama pemohon wajib diisi.";
      else if (val.length < 3) msg = "Nama terlalu pendek, minimal 3 huruf.";
    } else if (key === "instansi") {
      const val = (override?.instansi ?? institution).trim();
      if (!val) msg = "Isi instansi atau asal Anda, mis. nama kampus.";
    } else if (key === "email") {
      const val = (override?.email ?? applicantEmail).trim();
      if (!val) {
        msg = "Alamat email wajib diisi agar salinan nomor resi bisa dikirim.";
      } else if (!EMAIL_RE.test(val)) {
        msg = "Format email tidak valid, mis. nama@gmail.com.";
      }
    } else if (key === "file") {
      const val = override && "file" in override ? override.file : selectedFile;
      if (!val) {
        msg = "Unggah surat pengantar dalam format PDF, JPG, PNG, atau DOCX.";
      }
    }

    setErrors((prev) => ({ ...prev, [key]: msg }));
    return !msg;
  };

  const acceptFile = (file: File | undefined) => {
    if (!file) return;
    const readSeq = ++fileReadSeqRef.current;

    if (!ACCEPTED_EXT_RE.test(file.name)) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setErrors((prev) => ({
        ...prev,
        file: "Format tidak didukung. Gunakan PDF, JPG, PNG, atau DOCX.",
      }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setErrors((prev) => ({
        ...prev,
        file: `Ukuran file ${formatFileSize(file.size)} melebihi batas 2 MB.`,
      }));
      return;
    }

    const mimeType = file.type || undefined;
    const nextFile: SelectedFileMeta = {
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      mimeType,
      isReading: true,
    };
    setSelectedFile(nextFile);
    setErrors((prev) => ({ ...prev, file: "" }));

    const reader = new FileReader();
    reader.onload = () => {
      if (fileReadSeqRef.current !== readSeq) return;
      const dataUrl =
        typeof reader.result === "string" ? reader.result : undefined;
      setSelectedFile((prev) =>
        prev
          ? {
              ...prev,
              dataUrl,
              isReading: false,
            }
          : prev
      );
    };
    reader.onerror = () => {
      if (fileReadSeqRef.current !== readSeq) return;
      setSelectedFile((prev) =>
        prev
          ? {
              ...prev,
              dataUrl: undefined,
              isReading: false,
            }
          : prev
      );
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    fileReadSeqRef.current += 1;
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    requestAnimationFrame(() => fileInputRef.current?.focus());
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || (step === 3 && selectedFile?.isReading)) return;

    const keys = STEP_KEYS[step];
    const results = keys.map((k) => validateField(k));
    const firstBad = keys.find((_, i) => !results[i]);

    if (firstBad) {
      if (firstBad === "layanan") {
        svcOptionsRef.current?.querySelector<HTMLInputElement>("input")?.focus();
      } else if (firstBad === "nama") {
        nameInputRef.current?.focus();
      } else if (firstBad === "instansi") {
        instInputRef.current?.focus();
      } else if (firstBad === "email") {
        emailInputRef.current?.focus();
      } else {
        fileInputRef.current?.focus();
      }
      return;
    }

    if (step < 3) {
      goStep((step + 1) as 2 | 3);
      return;
    }

    const chosenService = services.find((s) => s.id === serviceId);
    if (!chosenService || !selectedFile) return;

    setIsSubmitting(true);

    const payload: SubmissionFormData = {
      applicantName: applicantName.trim(),
      applicantEmail: applicantEmail.trim(),
      institution: institution.trim(),
      serviceId: chosenService.id,
      serviceName: chosenService.name,
      notes: notes.trim() || undefined,
      fileName: selectedFile.name,
      fileSizeLabel: selectedFile.sizeLabel,
      fileMimeType: selectedFile.mimeType,
      fileDataUrl: selectedFile.dataUrl,
    };

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    submitTimerRef.current = window.setTimeout(() => {
      const record = createNewTrackingRecord({
        ...payload,
        estimatedTime: chosenService.estimatedTime,
        existingReceipts: Object.keys(trackingRecords),
      });
      onSubmitSuccess(record);
      setCreatedRecord(record);
      onRecordCreated();
      setIsSubmitting(false);
      setCopyNote("");
      requestAnimationFrame(() => successTitleRef.current?.focus());
    }, reduceMotion ? 0 : 900);
  };

  const handleCopyReceipt = async () => {
    if (!createdRecord) return;
    try {
      await navigator.clipboard.writeText(createdRecord.receiptNumber);
      setCopyNote("Nomor resi tersalin ke papan klip.");
    } catch {
      setCopyNote(`Salin manual: ${createdRecord.receiptNumber}`);
    }
  };

  return (
    <>
      <ol className="form-tabs" aria-label="Langkah pengajuan">
        {([1, 2, 3] as const).map((tabStep) => {
          const tabLabel =
            tabStep === 1
              ? "Layanan"
              : tabStep === 2
                ? "Pemohon"
                : "Surat pengantar";
          const isDone = Boolean(createdRecord) || tabStep < step;
          const isDisabled = Boolean(createdRecord) || isSubmitting || tabStep > step;
          const isCurrent = !createdRecord && tabStep === step;

          return (
            <li key={tabStep}>
              <button
                type="button"
                data-goto={tabStep}
                disabled={isDisabled}
                className={isDone ? "is-done" : undefined}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => goStep(tabStep)}
              >
                <span>{tabStep}</span>
                {tabLabel}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="modal-inner">
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Tutup formulir"
        >
          <HeritageIcon id="i-x" />
        </button>

        <form
          id="apply-form"
          className="apply-form"
          noValidate
          hidden={Boolean(createdRecord)}
          onSubmit={handleSubmit}
        >
          <h2 id="modal-title" ref={modalTitleRef} tabIndex={-1}>
            {STEP_TITLES[step - 1]}
          </h2>

          <div className="step-pane" data-step="1" hidden={step !== 1}>
            <div
              ref={svcOptionsRef}
              className="svc-options"
              id="svc-options"
              role="radiogroup"
              aria-labelledby="modal-title"
              aria-describedby="e-layanan"
              aria-invalid={errors.layanan ? "true" : "false"}
            >
              {services.map((service, index) => (
                <label key={service.id} className="svc-opt">
                  <input
                    type="radio"
                    name="layanan-opt"
                    value={service.id}
                    checked={serviceId === service.id}
                    onChange={() => {
                      setServiceId(service.id);
                      validateField("layanan", { layanan: service.id });
                    }}
                  />
                  <span className="svc-opt-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="svc-opt-title">{service.name}</span>
                  <span className="svc-opt-days">{service.estimatedTime}</span>
                </label>
              ))}
            </div>
            <p className="field-error" id="e-layanan">
              {errors.layanan ? (
                <>
                  <HeritageIcon id="i-alert" />
                  <span>{errors.layanan}</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="step-pane" data-step="2" hidden={step !== 2}>
            {notes ? (
              <div
                className="svc-info"
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  background: "var(--parchment)",
                  border: "1px solid var(--line)",
                }}
              >
                <span>
                  <HeritageIcon id="i-file" />
                  <span>{notes}</span>
                </span>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="f-nama">Nama pemohon</label>
              <input
                ref={nameInputRef}
                id="f-nama"
                name="nama"
                type="text"
                autoComplete="name"
                required
                aria-describedby="e-nama"
                aria-invalid={errors.nama ? "true" : "false"}
                placeholder="Nama lengkap sesuai KTP"
                value={applicantName}
                onChange={(e) => {
                  const val = e.target.value;
                  setApplicantName(val);
                  if (errors.nama) validateField("nama", { nama: val });
                }}
                onBlur={() => {
                  if (applicantName) validateField("nama");
                }}
              />
              <p className="field-error" id="e-nama">
                {errors.nama ? (
                  <>
                    <HeritageIcon id="i-alert" />
                    <span>{errors.nama}</span>
                  </>
                ) : null}
              </p>
            </div>

            <div className="field">
              <label htmlFor="f-instansi">Instansi / asal</label>
              <input
                ref={instInputRef}
                id="f-instansi"
                name="instansi"
                type="text"
                autoComplete="organization"
                required
                aria-describedby="e-instansi"
                aria-invalid={errors.instansi ? "true" : "false"}
                placeholder="Kampus, media, atau instansi"
                value={institution}
                onChange={(e) => {
                  const val = e.target.value;
                  setInstitution(val);
                  if (errors.instansi) {
                    validateField("instansi", { instansi: val });
                  }
                }}
                onBlur={() => {
                  if (institution) validateField("instansi");
                }}
              />
              <p className="field-error" id="e-instansi">
                {errors.instansi ? (
                  <>
                    <HeritageIcon id="i-alert" />
                    <span>{errors.instansi}</span>
                  </>
                ) : null}
              </p>
            </div>

            <div className="field">
              <label htmlFor="f-email">Email aktif</label>
              <input
                ref={emailInputRef}
                id="f-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-describedby="email-hint e-email"
                aria-invalid={errors.email ? "true" : "false"}
                placeholder="nama@gmail.com"
                value={applicantEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setApplicantEmail(val);
                  if (errors.email) {
                    validateField("email", { email: val });
                  }
                }}
                onBlur={() => {
                  if (applicantEmail) validateField("email");
                }}
              />
              <small id="email-hint" className="field-hint">
                Salinan nomor resi dikirim ke email ini agar kode pelacakan tidak hilang.
              </small>
              <p className="field-error" id="e-email">
                {errors.email ? (
                  <>
                    <HeritageIcon id="i-alert" />
                    <span>{errors.email}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="step-pane" data-step="3" hidden={step !== 3}>
            <input
              ref={fileInputRef}
              type="file"
              id="f-file"
              name="surat"
              className="sr-only"
              accept=".pdf,.jpg,.jpeg,.png,.docx"
              aria-labelledby="modal-title"
              aria-describedby="file-hint e-file"
              aria-invalid={errors.file ? "true" : "false"}
              onChange={(e) => acceptFile(e.target.files?.[0])}
            />
            <label
              htmlFor="f-file"
              className={`dropzone${isDragging ? " is-drag" : ""}${errors.file ? " is-invalid" : ""}`}
              id="dropzone"
              hidden={Boolean(selectedFile)}
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                acceptFile(e.dataTransfer.files?.[0]);
              }}
            >
              <HeritageIcon id="i-upload" />
              <span>
                <strong>Pilih file</strong> atau seret ke sini
              </span>
              <small id="file-hint">PDF, JPG, PNG, atau DOCX, maks. 2 MB</small>
            </label>

            <div className="file-chip" id="file-chip" hidden={!selectedFile}>
              <HeritageIcon id="i-file" />
              <span className="file-name" id="file-name">
                {selectedFile?.name ?? ""}
              </span>
              <span className="file-size mono" id="file-size">
                {selectedFile?.sizeLabel ?? ""}
              </span>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                id="file-remove"
                aria-label="Hapus file"
                onClick={handleRemoveFile}
              >
                <HeritageIcon id="i-x" />
              </button>
            </div>

            <p className="field-error" id="e-file">
              {errors.file ? (
                <>
                  <HeritageIcon id="i-alert" />
                  <span>{errors.file}</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              id="step-back"
              hidden={step === 1}
              disabled={isSubmitting}
              onClick={() => goStep((step - 1) as 1 | 2)}
            >
              Kembali
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              id="apply-submit"
              disabled={isSubmitting || (step === 3 && Boolean(selectedFile?.isReading))}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Mengirim…
                </>
              ) : step === 3 && selectedFile?.isReading ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Membaca berkas…
                </>
              ) : step === 3 ? (
                "Kirim Permohonan"
              ) : (
                "Lanjut"
              )}
            </button>
          </div>
        </form>

        <div
          className="apply-success"
          id="apply-success"
          hidden={!createdRecord}
        >
          <Image
            className="success-stamp"
            src="/assets/heritage/seal.svg"
            alt=""
            width={96}
            height={96}
          />
          <h3 ref={successTitleRef} tabIndex={-1} id="success-title">
            Permohonan terkirim
          </h3>
          <p id="success-text">
            {createdRecord
              ? `${createdRecord.serviceName} atas nama ${createdRecord.applicantName}.`
              : "Berkas Anda sudah masuk antrean verifikasi."}
          </p>
          <div className="resi-slip">
            <span>No. Resi</span>
            <strong className="mono" id="success-resi">
              {createdRecord?.receiptNumber ?? "LADS-2026-0000"}
            </strong>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              id="copy-resi"
              aria-label="Salin nomor resi"
              onClick={handleCopyReceipt}
            >
              <HeritageIcon id="i-copy" />
            </button>
          </div>
          {createdRecord?.applicantEmail ? (
            <div className="success-email-note" role="note">
              <HeritageIcon id="i-mail" />
              <div>
                <strong>
                  Cek email Anda ({createdRecord.applicantEmail})
                </strong>
                <span>
                  Salinan nomor resi telah dikirim (simulasi) agar kode
                  pelacakan tidak hilang. Anda juga dapat menyalin resi di atas.
                </span>
              </div>
            </div>
          ) : null}
          <p className="success-note" id="copy-note" aria-live="polite">
            {copyNote}
          </p>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Tutup
            </button>
            <button
              type="button"
              className="btn btn-primary"
              id="track-now"
              onClick={() =>
                createdRecord &&
                onTrackCreatedReceipt(createdRecord.receiptNumber)
              }
            >
              Lacak Sekarang
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
