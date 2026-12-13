"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSapa } from "@/context/SapaContext";
import {
  HeritageIcon,
  serviceIconToHeritageId,
} from "@/components/ui/HeritageIcons";

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function ServicesDirectoryPage() {
  const { services, openSubmission } = useSapa();
  const searchParams = useSearchParams();

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(services.map((s) => s.category)))],
    [services]
  );

  const paramCat = searchParams.get("kategori");
  const resolvedParamCat = useMemo(() => {
    if (!paramCat) return "Semua";
    const found = categories.find(
      (cat) => normalizeText(cat) === normalizeText(paramCat)
    );
    return found ?? "Semua";
  }, [categories, paramCat]);

  const [lastParamCat, setLastParamCat] = useState(resolvedParamCat);
  const [selectedCategory, setSelectedCategory] = useState(resolvedParamCat);
  const [searchQuery, setSearchQuery] = useState("");

  if (resolvedParamCat !== lastParamCat) {
    setLastParamCat(resolvedParamCat);
    setSelectedCategory(resolvedParamCat);
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: services.length };
    for (const svc of services) {
      counts[svc.category] = (counts[svc.category] ?? 0) + 1;
    }
    return counts;
  }, [services]);

  const filteredServices = useMemo(() => {
    const qNorm = normalizeText(searchQuery);
    const words = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];

    return services.filter((service) => {
      if (
        selectedCategory !== "Semua" &&
        service.category !== selectedCategory
      ) {
        return false;
      }
      if (!words.length) return true;
      const hay = normalizeText(
        [
          service.code,
          service.name,
          service.category,
          service.shortDescription,
          service.outputFormat,
          service.fee,
          service.keywords.join(" "),
          service.requirements.join(" "),
        ].join(" ")
      );
      return words.every((w) => hay.includes(w));
    });
  }, [searchQuery, selectedCategory, services]);

  const isFiltered =
    selectedCategory !== "Semua" || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory("Semua");
    setSearchQuery("");
  };

  return (
    <>
      <section className="subpage-hero">
        <div className="container">
          <nav className="subpage-crumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Katalog Layanan</span>
          </nav>

          <p className="hero-kicker">Direktori Layanan Publik LADS</p>
          <div className="subpage-head-row">
            <div>
              <h1>Layanan Administrasi &amp; Kearsipan</h1>
              <p className="lead">
                Tinjau seluruh jenis layanan kearsipan LADS beserta persyaratan
                dokumen, estimasi waktu SLA, biaya PNBP, dan format keluaran
                digital bertanda tangan elektronik.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openSubmission()}
            >
              Ajukan Layanan
            </button>
          </div>
        </div>
      </section>

      <section
        className="section folder f-paper is-tab-in"
        aria-labelledby="directory-heading"
        data-tab="Katalog Layanan"
      >
        <div className="container">
          <h2 id="directory-heading" className="sr-only">
            Daftar Lengkap Layanan LADS
          </h2>

          <div className="explorer-toolbar">
            <div className="explorer-search-row">
              <HeritageIcon id="i-search" className="icon" />
              <label htmlFor="service-directory-search" className="sr-only">
                Cari layanan administrasi atau kode layanan
              </label>
              <input
                id="service-directory-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama layanan, kode LAY-0X, syarat, atau kata kunci…"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label="Hapus pencarian layanan"
                  onClick={() => setSearchQuery("")}
                >
                  <HeritageIcon id="i-x" className="icon" />
                </button>
              )}
            </div>

            <div className="chips" role="group" aria-label="Kategori layanan">
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    className="chip"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                  >
                    <span>{category}</span>
                    <span className="chip-count">
                      {categoryCounts[category] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="explorer-controls">
              <div className="explorer-meta">
                <span>
                  Menampilkan <strong>{filteredServices.length}</strong> dari{" "}
                  <strong>{services.length}</strong> layanan aktif
                </span>
                {isFiltered && (
                  <button
                    type="button"
                    className="explorer-reset"
                    onClick={resetFilters}
                  >
                    Reset filter
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="explorer-empty">
              <HeritageIcon id="i-search" className="icon" />
              <h3>Layanan tidak ditemukan</h3>
              <p>
                Tidak ada layanan yang sesuai dengan kategori atau kata kunci
                pencarian Anda.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={resetFilters}
              >
                Tampilkan Semua Layanan
              </button>
            </div>
          ) : (
            <div className="directory-grid">
              {filteredServices.map((service) => (
                <article key={service.id} className="service-card">
                  <div className="card-media">
                    <img
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="card-cat">{service.category}</span>
                  </div>

                  <div className="card-content">
                    <div className="card-top">
                      <div>
                        <span className="card-code mono">{service.code}</span>
                        <h3>{service.name}</h3>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <HeritageIcon
                          id={serviceIconToHeritageId(service.iconName)}
                          className="icon"
                        />
                      </span>
                    </div>

                    <p>{service.shortDescription}</p>

                    <ul className="card-reqs" aria-label="Syarat permohonan">
                      {service.requirements.map((req) => (
                        <li key={req}>
                          <HeritageIcon id="i-check" className="icon" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="svc-meta-pills">
                      <span className="svc-meta-pill">
                        SLA: <strong>{service.estimatedTime}</strong>
                      </span>
                      <span className="svc-meta-pill">
                        Biaya: <strong>{service.fee}</strong>
                      </span>
                      <span className="svc-meta-pill">
                        Keluaran: <strong>{service.outputFormat}</strong>
                      </span>
                    </div>

                    <div className="card-foot">
                      <span className="card-time">
                        <HeritageIcon id="i-clock" className="icon" />
                        <span>{service.estimatedTime}</span>
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openSubmission(service.id)}
                      >
                        Ajukan Layanan
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div style={{ marginTop: 12 }} aria-labelledby="sla-table-title">
            <div style={{ marginBottom: 16 }}>
              <h3 id="sla-table-title" style={{ fontSize: 24 }}>
                Matriks Perbandingan SLA, Biaya &amp; Keluaran Layanan
              </h3>
              <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 15 }}>
                Acuan standar pelayanan publik LADS untuk seluruh jalur
                pengajuan daring.
              </p>
            </div>
            <div className="sla-table-wrap">
              <table className="sla-table">
                <thead>
                  <tr>
                    <th scope="col">Kode</th>
                    <th scope="col">Layanan</th>
                    <th scope="col">Kategori</th>
                    <th scope="col">Estimasi</th>
                    <th scope="col">Biaya</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id}>
                      <td className="mono">{service.code}</td>
                      <td>
                        <strong>{service.name}</strong>
                      </td>
                      <td>{service.category}</td>
                      <td className="mono">{service.estimatedTime}</td>
                      <td>{service.fee}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ minHeight: 36, padding: "0 14px", fontSize: 13.5 }}
                          onClick={() => openSubmission(service.id)}
                        >
                          Ajukan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
