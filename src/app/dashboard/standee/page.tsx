"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion } from "motion/react";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import { buildCanonicalQrUrl } from "@/lib/pricing";
import { COUNTER_MUST_HAVE, QR_PAGE_MUST_SHOW } from "@/lib/compliance-checklist";
import { IconPrint, IconStampCheck } from "@/components/icons";

export default function StandeePage() {
  const ctx = useTenantContext();
  const [size, setSize] = useState<"A5" | "A4">("A5");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const isSample = !ctx.tenant?.slug;
  const slug = ctx.tenant?.slug ?? "";
  const qrUrl = slug ? buildCanonicalQrUrl(slug) : "";

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toDataURL(qrUrl, {
      errorCorrectionLevel: "H",
      width: 480,
      margin: 2,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [qrUrl]);

  return (
    <DashboardShell
      tenantName={ctx.tenant?.display_name_en}
      tenantSlug={ctx.tenant?.slug}
      pharmacyType={ctx.tenant?.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="space-y-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tabletop Acrylic QR Standee</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Preview your counter display and download a crisp print-ready A4 or A5 vector PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full bg-slate-200/75 p-0.5 shadow-inner">
              {(["A5", "A4"] as const).map((paper) => {
                const active = size === paper;
                return (
                  <button
                    key={paper}
                    type="button"
                    onClick={() => setSize(paper)}
                    className={`relative z-10 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active ? "text-slate-900" : "text-slate-600"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="standee-size-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
                      />
                    )}
                    {paper === "A5" ? "A5 Counter" : "A4 Poster"}
                  </button>
                );
              })}
            </div>
            <a
              href={`/api/standee/${encodeURIComponent(slug)}/pdf?size=${size}`}
              className="btn-primary min-h-[42px]"
            >
              Download {size} PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary min-h-[42px]"
            >
              <IconPrint className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {/* Realistic 3D-Tilted Acrylic Counter Standee Stage */}
        <div className="acrylic-stage rounded-3xl border border-slate-200 bg-[radial-gradient(ellipse_at_50%_20%,#ffffff_0%,#eef2f6_65%,#e2e8f0_100%)] py-12 px-4 sm:px-8 flex flex-col items-center justify-center overflow-hidden">
          <div className={`relative w-full ${size === "A4" ? "max-w-[390px]" : "max-w-[340px]"}`}>
            <div className="acrylic-standee relative rounded-2xl border border-white/90 overflow-hidden p-5 sm:p-6 text-center space-y-4">
              {/* Diagonal glossy acrylic reflection */}
              <div className="acrylic-gloss absolute inset-0 rounded-2xl" />

              <div className="relative z-10 rounded-full bg-[#17191c] text-white py-2 px-3 text-[10.5px] font-medium tracking-wide">
                {ctx.tenant?.pharmacy_type === "hospital"
                  ? "HOSPITAL PHARMACY PTR & LICENCE PORTAL"
                  : "UP FSDA PUBLIC PHARMACY DISCLOSURE"}
              </div>

              <div className="relative z-10 space-y-0.5">
                <h2 className="font-display text-lg font-extrabold text-slate-900 leading-tight">
                  {ctx.tenant?.display_name_en ?? "Sample Pharmacy Standee"}
                </h2>
                {ctx.tenant?.display_name_hi && (
                  <p className="text-xs text-slate-600">{ctx.tenant.display_name_hi}</p>
                )}
              </div>

              {qrDataUrl && (
                <div className="relative z-10 inline-block rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
                  <img
                    src={qrDataUrl}
                    alt={`QR code linking to ${qrUrl}`}
                    width={196}
                    height={196}
                    className="w-[180px] h-[180px] sm:w-[196px] sm:h-[196px]"
                  />
                </div>
              )}

              <div className="relative z-10 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#17191c]">
                <IconStampCheck className="w-3.5 h-3.5 text-[#5d2a1a]" />
                <span>Scan with camera · Zero login required</span>
              </div>

              <div className="relative z-10 font-mono-num text-[11px] font-semibold text-[#17191c] bg-[#f2f2f3]/90 border border-[#ececec] rounded-lg px-2.5 py-1.5 break-all">
                {qrUrl}
              </div>

              <div className="relative z-10 border-t border-slate-200 pt-3 text-[10px] text-slate-500 space-y-0.5">
                <div className="font-semibold text-slate-700">
                  UP FSDA Circular No. FSDA/OC/2026-27/3208
                </div>
                <div>PvPI Helpline: 1800-180-3024</div>
              </div>
            </div>

            {/* Weighted acrylic stand base */}
            <div className="acrylic-base mx-auto h-7 w-[92%] rounded-full" aria-hidden="true" />
          </div>
          <p className="no-print mt-6 text-xs text-[#777b86] text-center">
            {isSample
              ? "Showing a sample preview until you complete onboarding. Hover to adjust angle; PDF downloads render flat at 300 DPI."
              : "Hover over the standee to adjust viewing angle. PDF exports render flat at 300 DPI vector precision for print shops."}
          </p>
        </div>

        {/* Counter Placement & QR Page Requirements */}
        <section className="no-print grid gap-6 lg:grid-cols-2">
          <div className="steep-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-[24px] text-[#17191c]">
              Physically required on your billing counter
            </h2>
            <ul className="space-y-3 text-[13.5px]">
              {COUNTER_MUST_HAVE.map((item) => (
                <li key={item.label} className="space-y-0.5">
                  <div className="font-medium text-[#17191c]">{item.label}</div>
                  <div className="text-[#777b86] leading-[1.45]">{item.detail}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="steep-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-[24px] text-[#17191c]">
              Required inside the scanned QR webpage
            </h2>
            <ul className="space-y-3 text-[13.5px]">
              {QR_PAGE_MUST_SHOW.map((item) => (
                <li key={item.label} className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#17191c]">{item.label}</span>
                    <span className={`pill-badge text-[10px] ${item.scope === "Hospital Only" ? "pill-warn" : "pill-neutral"}`}>
                      {item.scope}
                    </span>
                  </div>
                  <div className="text-[#777b86] leading-[1.45]">{item.detail}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
