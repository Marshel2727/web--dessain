import type { CSSProperties } from "react";
import Image from "next/image";

const FLOW_STEPS = [
  {
    title: "Diajukan",
    description:
      "Formulir dan surat pengantar masuk ke sistem, Anda langsung menerima nomor resi.",
  },
  {
    title: "Diverifikasi",
    description:
      "Arsiparis memeriksa kelengkapan syarat sesuai jenis layanan.",
  },
  {
    title: "Ditandatangani / alih media",
    description:
      "Arsip didigitalisasi dan dokumen diberi Tanda Tangan Elektronik (TTE).",
  },
  {
    title: "Selesai",
    description:
      "Dokumen digital siap diunduh, atau jadwal peminjaman ruang terkonfirmasi.",
  },
] as const;

export function PublicFlowSection() {
  return (
    <section
      className="section section-ink folder f-ink"
      id="alur"
      aria-labelledby="alur-title"
      data-tab="Alur Layanan"
    >
      <div className="container alur-grid">
        <figure className="alur-photo" data-anim="clip">
          <Image
            src="/assets/heritage/stacks.webp"
            alt="Lorong rak penyimpanan arsip berwarna putih"
            width={900}
            height={1100}
            sizes="(max-width: 900px) 100vw, 480px"
          />
          <figcaption>
            Naskah asli tetap di rak penyimpanan. Yang Anda terima adalah salinan
            digitalnya.
          </figcaption>
        </figure>

        <div className="alur-body">
          <h2 id="alur-title">Dari loket fisik ke satu alur digital</h2>
          <p className="section-desc">
            Dulu pemohon datang ke loket dan dokumen asli sering berpindah
            tangan. Sekarang setiap permohonan melewati empat tahap yang bisa
            Anda pantau.
          </p>

          <ol className="flow" data-anim="stagger">
            {FLOW_STEPS.map((step, i) => (
              <li key={step.title} style={{ "--i": i } as CSSProperties}>
                <span className="flow-num">{i + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <a href="#lacak" className="link-light">
            Lacak permohonan yang sudah diajukan
          </a>
        </div>
      </div>
    </section>
  );
}
