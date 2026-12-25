"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Search } from "lucide-react";
import {
  IconExcelBridge,
  IconFormSeal,
  IconPharmacistShield,
  IconQrStandee,
} from "./icons/BespokePharmacyIcons";
import { AcrylicStandeeFrame } from "./ui/AcrylicStandeeFrame";
import { buildCanonicalQrUrl } from "@/lib/pricing";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import {
  FadeIn,
  InteractiveCounter,
  SMOOTH_EASE,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "./MotionPrimitives";

const TRUST_ITEMS = [
  "Marg ERP 9+",
  "Busy Accounting",
  "Tally Prime",
  "CSV / XLSX Exports",
  "Row-Level Isolation",
  "DPDP Act 2023 Ready",
];

const ARTIFACT_ROWS = [
  { brand: "Meronem 1g Vial", salt: "Meropenem 1g", netPtr: "₹631.27", ptc: "₹1,180", stock: "In stock" },
  { brand: "Augmentin 625 Duo", salt: "Amoxycillin + Clav", netPtr: "₹159.04", ptc: "₹198", stock: "In stock" },
  { brand: "BD Venflon Pro 20G", salt: "IV Cannula Safety", netPtr: "₹71.68", ptc: "₹145", stock: "Low stock" },
  { brand: "Romsons IV Set", salt: "Macro Drip Set", netPtr: "₹18.33", ptc: "₹68", stock: "In stock" },
];

const ERP_PRESETS = {
  marg: {
    label: "Marg ERP",
    rows: [
      { source: "ItemName", target: "Brand Name", note: "Matched" },
      { source: "Comp / Salt", target: "Generic Composition", note: "Enriched" },
      { source: "Batch / Exp", target: "Batch Lot & Expiry", note: "Quarantine checked" },
      { source: "P.T.R (Rate)", target: "Net Landed PTR", note: "Incl. GST" },
    ],
  },
  busy: {
    label: "Busy",
    rows: [
      { source: "Item Alias", target: "Brand Name", note: "Matched" },
      { source: "Salt Desc", target: "Generic Composition", note: "Auto-mapped" },
      { source: "Bch No / Dt", target: "Batch Lot & Expiry", note: "Quarantine checked" },
      { source: "Purc. Price", target: "Net Landed PTR", note: "Incl. GST" },
    ],
  },
  tally: {
    label: "Tally Prime",
    rows: [
      { source: "Stock Item", target: "Brand Name", note: "Matched" },
      { source: "Part No / Desc", target: "Generic Composition", note: "Enriched" },
      { source: "Godown Batch", target: "Batch Lot & Expiry", note: "Quarantine checked" },
      { source: "Standard Cost", target: "Net Landed PTR", note: "Incl. GST" },
    ],
  },
} as const;

type ErpPresetKey = keyof typeof ERP_PRESETS;

const WORKFLOW_CARDS = [
  {
    tag: "Onboarding",
    title: "Verify licence & pharmacist",
    body: "Enter Form 20/21 licence numbers and UPSPC pharmacist credentials once. Each branch receives a permanent QR URL.",
    href: "/login?mode=signup",
    cta: "Start onboarding",
    icon: IconFormSeal,
  },
  {
    tag: "Sync",
    title: "Bridge your existing ERP",
    body: "Drop daily exports from Marg ERP, Busy, or Tally. Headers auto-map in browser memory while expired lots quarantine automatically.",
    href: "/demo",
    cta: "Try the Excel bridge",
    icon: IconExcelBridge,
  },
  {
    tag: "Counter",
    title: "Print the acrylic standee",
    body: "Download a print-ready A4 or A5 vector PDF with bilingual scan instructions. Zero login walls for patients or Drug Inspectors.",
    href: "/dashboard/standee",
    cta: "Preview standee PDF",
    icon: IconQrStandee,
  },
];

export function LandingShowcase() {
  const [heroMode, setHeroMode] = useState<"hospital" | "retail">("hospital");
  const [compareMode, setCompareMode] = useState<"retail" | "hospital">("retail");
  const [heroQuery, setHeroQuery] = useState("");
  const [erpPreset, setErpPreset] = useState<ErpPresetKey>("marg");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const isHospital = heroMode === "hospital";

  const filteredHeroRows = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return ARTIFACT_ROWS;
    return ARTIFACT_ROWS.filter(
      (r) =>
        r.brand.toLowerCase().includes(q) ||
        r.salt.toLowerCase().includes(q) ||
        r.stock.toLowerCase().includes(q)
    );
  }, [heroQuery]);

  useEffect(() => {
    QRCode.toDataURL(buildCanonicalQrUrl("your-pharmacy"), {
      errorCorrectionLevel: "H",
      width: 240,
      margin: 1,
      color: { dark: "#17191C", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      {/* Shared Editorial Header */}
      <SiteHeader />

      <main className="flex-1">
        {/* HERO — Editorial Serif Headline + Floating Product Artifacts */}
        <section className="bg-white pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <FadeIn className="mx-auto max-w-[820px] text-center space-y-6">
              <p className="text-[14px] text-[#979799] tracking-[0.01em]">
                BYOP (Bring Your Own Pharmacy) · Pan-India · Public Beta
              </p>

              <h1 className="font-serif-editorial text-[42px] sm:text-[64px] lg:text-[82px] leading-[1.08] tracking-[-0.025em] text-[#17191c]">
                Bring your own pharmacy,{" "}
                <em className="italic">online &amp; compliant</em> in minutes.
              </h1>

              <p className="mx-auto max-w-[58ch] text-[17px] leading-[1.45] text-[#777b86]">
                Build a custom multi-page pharmacy website in English, Hindi, and your state language. Sync Marg ERP, Busy, or Tally stock into an inspection-ready QR storefront across India. Basic sites are free during Beta (advanced features may become paid later).
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href="/login?mode=signup" className="btn-primary min-h-[46px] px-6 text-[16px]">
                  Start free in Beta
                </Link>
                <Link href="/demo" className="btn-secondary min-h-[46px] px-6 text-[16px]">
                  Try live demo
                </Link>
              </div>
            </FadeIn>

            {/* Mode Switcher above Floating Artifact Collage */}
            <div className="mt-14 flex justify-center">
              <div
                role="tablist"
                aria-label="Preview pharmacy disclosure mode"
                className="inline-flex rounded-full bg-[#f2f2f3] p-1"
              >
                {(["hospital", "retail"] as const).map((key) => {
                  const active = heroMode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroMode(key)}
                      className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] transition-colors ${
                        active ? "text-[#17191c] font-medium" : "text-[#777b86] hover:text-[#17191c]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-mode-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                        />
                      )}
                      {key === "hospital" ? "Hospital mode" : "Retail chemist mode"}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Floating Product Artifacts Collage */}
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] items-start">
              {/* Artifact 1: Live Transparency Table Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                className="steep-artifact p-5 sm:p-6 overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ececec]">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f0ec] text-[12px] font-medium text-[#17191c] ring-2 ring-white">
                        AS
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#fbe1d1] text-[12px] font-medium text-[#5d2a1a] ring-2 ring-white">
                        RV
                      </span>
                    </div>
                    <div>
                      <div className="text-[15px] font-medium text-[#17191c]">
                        {isHospital ? "Swaroop Care Hospital" : "Aminabad Medicos"}
                      </div>
                      <div className="text-[13px] text-[#777b86]">
                        {isHospital ? "Form 20/21 · UP-KN-20-DEMO01" : "Form 20/21 · UP-LU-20-DEMO02"}
                      </div>
                    </div>
                  </div>
                  <span className="text-[13px] text-[#979799]">
                    {isHospital ? "Net Landed PTR · Incl. GST" : "Purchase rates masked"}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={heroMode}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                    className="overflow-x-auto pt-3"
                  >
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-[12px] text-[#979799] border-b border-[#f2f2f3]">
                          <th className="py-2 pr-4 font-normal">Item</th>
                          <th className="py-2 pr-4 font-normal">Salt</th>
                          {isHospital && (
                            <>
                              <th className="py-2 pr-4 font-normal text-right">Net PTR</th>
                              <th className="py-2 pr-4 font-normal text-right">PTC</th>
                            </>
                          )}
                          <th className="py-2 font-normal text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHeroRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={isHospital ? 5 : 3}
                              className="py-6 text-center text-[13px] text-[#777b86]"
                            >
                              No item matches “{heroQuery}”.
                            </td>
                          </tr>
                        ) : (
                          filteredHeroRows.map((row) => (
                            <tr
                              key={row.brand}
                              className="border-b border-[#f2f2f3] last:border-0 text-[14px] hover:bg-[#fafafb] transition-colors"
                            >
                              <td className="py-3 pr-4 font-medium text-[#17191c] whitespace-nowrap">
                                {row.brand}
                              </td>
                              <td className="py-3 pr-4 text-[#777b86] whitespace-nowrap">
                                {row.salt}
                              </td>
                              {isHospital && (
                                <>
                                  <td className="py-3 pr-4 text-right font-mono-num text-[#17191c] whitespace-nowrap">
                                    {row.netPtr}
                                  </td>
                                  <td className="py-3 pr-4 text-right font-mono-num text-[#777b86] whitespace-nowrap">
                                    {row.ptc}
                                  </td>
                                </>
                              )}
                              <td className="py-3 text-right whitespace-nowrap">
                                <span
                                  className={
                                    row.stock === "In stock"
                                      ? "text-[#17191c] text-[13px]"
                                      : "inline-flex rounded-full bg-[#fbe1d1] px-2.5 py-0.5 text-[12px] text-[#5d2a1a]"
                                  }
                                >
                                  {row.stock}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </motion.div>
                </AnimatePresence>

                {/* Interactive Search Composer Fragment */}
                <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-[#ececec] bg-white px-4 py-2 focus-within:border-[#17191c] transition-colors">
                  <Search className="w-4 h-4 text-[#a3a6af] shrink-0" />
                  <input
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Try typing Meronem, IV, or Augmentin…"
                    aria-label="Filter preview items"
                    className="flex-1 bg-transparent text-[14px] text-[#17191c] placeholder:text-[#a3a6af] focus:outline-none min-w-0"
                  />
                  <Link
                    href="/demo"
                    aria-label="Open full live demo"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#17191c] text-white hover:bg-[#2b2e34] transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>

              {/* Right Column: Stat Card with Animated Chart + Acrylic Standee */}
              <div className="grid gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: SMOOTH_EASE }}
                  className="steep-artifact p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[13px] text-[#979799]">Catalog sync health</div>
                      <div className="mt-1 text-[22px] font-medium tracking-[-0.01em] text-[#17191c] font-mono-num">
                        <InteractiveCounter to={98.4} decimals={1} suffix="%" />
                      </div>
                      <div className="text-[13px] text-[#777b86]">
                        Updated 4 minutes ago · IST
                      </div>
                    </div>
                    <span className="text-[12px] rounded-full bg-[#fbe1d1] px-2.5 py-0.5 text-[#5d2a1a]">
                      Active
                    </span>
                  </div>
                  {/* Gestural minimal line chart in Sienna Brown — animates on mount */}
                  <svg viewBox="0 0 240 48" className="w-full h-12" fill="none" aria-hidden="true">
                    <motion.path
                      d="M2 38 C 34 36, 48 22, 82 26 S 134 14, 166 18 S 206 8, 238 6"
                      stroke="#5d2a1a"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0.3 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.1, delay: 0.2, ease: SMOOTH_EASE }}
                    />
                  </svg>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: SMOOTH_EASE }}
                  className="flex justify-center rounded-[24px] bg-[#f2f2f3] py-6 px-4"
                >
                  <AcrylicStandeeFrame
                    title={isHospital ? "Swaroop Care Hospital" : "Aminabad Medicos"}
                    subtitle={isHospital ? "Kanpur Nagar, UP" : "Lucknow, UP"}
                    licenceCode={isHospital ? "UP-KN-20-DEMO01" : "UP-LU-20-DEMO02"}
                    badgeText={isHospital ? "HOSPITAL PTR PORTAL" : "VERIFIED CHEMIST QR"}
                    qrDataUrl={qrDataUrl}
                    caption="Zero Login · Instant Scan"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Trust Strip */}
        <section className="bg-[#fafafb] py-10 border-y border-[#ececec]">
          <ScrollReveal className="mx-auto max-w-[1200px] px-5 sm:px-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[14px] text-[#777b86]">
            {TRUST_ITEMS.map((item) => (
              <span key={item} className="whitespace-nowrap">
                {item}
              </span>
            ))}
          </ScrollReveal>
        </section>

        {/* WORKFLOW — 3 Neutral Cards (#f2f2f3, 24px radius, flat) */}
        <section id="workflow" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 space-y-12">
            <ScrollReveal className="max-w-[640px] space-y-3">
              <p className="text-[14px] text-[#979799]">Workflow</p>
              <h2 className="font-serif-editorial text-[36px] sm:text-[48px] leading-[1.18] tracking-[-0.015em] text-[#17191c]">
                Three quiet steps from spreadsheet to{" "}
                <em className="italic">counter QR</em>.
              </h2>
            </ScrollReveal>

            <ScrollStagger className="grid gap-6 md:grid-cols-3">
              {WORKFLOW_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <ScrollStaggerItem key={card.title}>
                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                      className="steep-card h-full p-7 flex flex-col justify-between gap-8"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] text-[#979799]">{card.tag}</span>
                          <Icon className="w-5 h-5 text-[#17191c]" />
                        </div>
                        <h3 className="text-[20px] font-medium text-[#17191c] leading-[1.3]">
                          {card.title}
                        </h3>
                        <p className="text-[15px] leading-[1.55] text-[#777b86]">
                          {card.body}
                        </p>
                      </div>
                      <Link href={card.href} className="steep-link text-[15px]">
                        {card.cta} →
                      </Link>
                    </motion.div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>
          </div>
        </section>

        {/* EXCEL BRIDGE — Interactive ERP Preset Switcher */}
        <section className="bg-[#fafafb] py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 grid gap-12 lg:grid-cols-2 items-center">
            <ScrollReveal className="space-y-5">
              <p className="text-[14px] text-[#979799]">Zero ERP replacement</p>
              <h2 className="font-serif-editorial text-[36px] sm:text-[46px] leading-[1.18] tracking-[-0.015em] text-[#17191c]">
                Keep Marg, Busy, or Tally. Sync in seconds.
              </h2>
              <p className="text-[16px] leading-[1.55] text-[#777b86] max-w-[48ch]">
                Your billing team changes nothing about their daily workflow. Switch presets on the right to preview how headers auto-map before publishing.
              </p>
              <div className="pt-2">
                <Link href="/demo" className="steep-link">
                  Inspect the live mapper →
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="steep-artifact p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ececec]">
                <span className="text-[13px] text-[#979799]">Detected header mapping</span>
                <div className="inline-flex rounded-full bg-[#f2f2f3] p-0.5">
                  {(Object.keys(ERP_PRESETS) as ErpPresetKey[]).map((key) => {
                    const active = erpPreset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setErpPreset(key)}
                        className={`relative z-10 rounded-full px-3 py-1 text-[12px] transition-colors ${
                          active ? "text-[#17191c] font-medium" : "text-[#777b86] hover:text-[#17191c]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="erp-preset-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                          />
                        )}
                        {ERP_PRESETS[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={erpPreset}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                >
                  {ERP_PRESETS[erpPreset].rows.map((row) => (
                    <div
                      key={row.source}
                      className="flex items-center justify-between gap-3 py-2.5 border-b border-[#f2f2f3] last:border-0 text-[14px]"
                    >
                      <span className="font-mono-num text-[#777b86]">{row.source}</span>
                      <span className="text-[#17191c] font-medium flex-1 text-center">
                        → {row.target}
                      </span>
                      <span className="text-[12px] text-[#979799] whitespace-nowrap">
                        {row.note}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </ScrollReveal>
          </div>
        </section>

        {/* RARE ACCENT PEACH CARD — Single Editorial Spotlight on Paper White */}
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <ScrollReveal>
              <div className="steep-card-peach p-8 sm:p-14 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
                <div className="space-y-4">
                  <div className="text-[14px] text-[#5d2a1a]/80">Compliance note</div>
                  <p className="font-serif-editorial text-[28px] sm:text-[38px] leading-[1.24] tracking-[-0.015em] text-[#5d2a1a]">
                    “Every pharmacy stays strictly isolated behind row-level security. Retail purchase rates never leave your private vault.”
                  </p>
                  <div className="text-[14px] text-[#5d2a1a]/85 pt-1">
                    DPDP Act 2023 aligned · Append-only weekly audit log
                  </div>
                </div>
                <div className="space-y-4 text-[15px] text-[#5d2a1a]">
                  <div className="flex items-start gap-3">
                    <IconPharmacistShield className="w-5 h-5 shrink-0 mt-0.5 text-[#5d2a1a]" />
                    <span>Live duty pharmacist handoff recorded with IST timestamps.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <IconFormSeal className="w-5 h-5 shrink-0 mt-0.5 text-[#5d2a1a]" />
                    <span>Expired batches automatically quarantined before patients scan.</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* DUAL MODE — Retail vs Hospital Toggle */}
        <section id="dual-mode" className="bg-[#fafafb] py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 space-y-10">
            <ScrollReveal className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-[600px] space-y-3">
                <p className="text-[14px] text-[#979799]">Architecture</p>
                <h2 className="font-serif-editorial text-[36px] sm:text-[48px] leading-[1.18] tracking-[-0.015em] text-[#17191c]">
                  Two modes, one platform.
                </h2>
              </div>

              <div className="inline-flex rounded-full bg-[#f2f2f3] p-1">
                {(["retail", "hospital"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCompareMode(m)}
                    className={`relative z-10 rounded-full px-4 py-1.5 text-[13px] transition-colors ${
                      compareMode === m
                        ? "text-[#17191c] font-medium"
                        : "text-[#777b86] hover:text-[#17191c]"
                    }`}
                  >
                    {compareMode === m && (
                      <motion.span
                        layoutId="dual-mode-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                      />
                    )}
                    {m === "retail" ? "Retail chemist" : "Hospital pharmacy"}
                  </button>
                ))}
              </div>
            </ScrollReveal>

            <ScrollStagger className="grid gap-6 md:grid-cols-2">
              <ScrollStaggerItem>
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className={`h-full rounded-[24px] p-8 space-y-4 transition-colors duration-200 ${
                    compareMode === "retail" ? "bg-[#17191c] text-white" : "bg-[#f2f2f3] text-[#17191c]"
                  }`}
                >
                  <div className={compareMode === "retail" ? "text-[14px] text-[#a3a6af]" : "text-[14px] text-[#979799]"}>
                    Retail mode
                  </div>
                  <h3 className="text-[24px] font-medium leading-[1.25]">
                    Complete margin privacy
                  </h3>
                  <ul className="space-y-2.5 text-[15px]">
                    {[
                      "Public QR displays Form 20/21 licences and pharmacist.",
                      "Stock status shown cleanly without pricing exposure.",
                      "PTR, PTC, MRP, and batch cost strictly stripped server-side.",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-1 ${compareMode === "retail" ? "text-[#fbe1d1]" : "text-[#17191c]"}`} />
                        <span className={compareMode === "retail" ? "text-white/85" : "text-[#777b86]"}>{line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </ScrollStaggerItem>

              <ScrollStaggerItem>
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className={`h-full rounded-[24px] p-8 space-y-4 transition-colors duration-200 ${
                    compareMode === "hospital" ? "bg-[#17191c] text-white" : "bg-[#f2f2f3] text-[#17191c]"
                  }`}
                >
                  <div className={compareMode === "hospital" ? "text-[14px] text-[#a3a6af]" : "text-[14px] text-[#979799]"}>
                    Hospital mode
                  </div>
                  <h3 className="text-[24px] font-medium leading-[1.25]">
                    Transparent Net Landed PTR
                  </h3>
                  <ul className="space-y-2.5 text-[15px]">
                    {[
                      "Stores invoice PTR, GST-inclusive PTR, and Net Effective PTR.",
                      "Public table clearly tags Net Landed PTR (Incl. GST).",
                      "Supports medicines, surgicals, implants, and nutraceuticals.",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-1 ${compareMode === "hospital" ? "text-[#fbe1d1]" : "text-[#17191c]"}`} />
                        <span className={compareMode === "hospital" ? "text-white/85" : "text-[#777b86]"}>{line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </ScrollStaggerItem>
            </ScrollStagger>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 space-y-12">
            <ScrollReveal className="max-w-[540px] space-y-3">
              <p className="text-[14px] text-[#979799]">Pricing</p>
              <h2 className="font-serif-editorial text-[36px] sm:text-[48px] leading-[1.18] tracking-[-0.015em] text-[#17191c]">
                Simple plans for every counter.
              </h2>
            </ScrollReveal>

            <ScrollStagger className="grid gap-6 md:grid-cols-2 max-w-[880px]">
              <ScrollStaggerItem>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className="steep-card h-full p-8 flex flex-col justify-between gap-8"
                >
                  <div className="space-y-4">
                    <div className="text-[14px] text-[#979799]">Starter</div>
                    <div className="text-[40px] font-serif-editorial text-[#17191c]">Free</div>
                    <p className="text-[15px] text-[#777b86]">
                      Single pharmacy branch with live QR storefront, licence header, and printable A4/A5 standee.
                    </p>
                    <ul className="space-y-2.5 text-[14px] text-[#17191c] pt-2">
                      {["Permanent branch QR URL", "Bilingual EN / हिंदी storefront", "Excel / CSV inventory upload", "Duty pharmacist status"].map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#17191c]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href="/login?mode=signup" className="btn-secondary w-full">
                    Get started free
                  </Link>
                </motion.div>
              </ScrollStaggerItem>

              <ScrollStaggerItem>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className="steep-artifact h-full p-8 flex flex-col justify-between gap-8"
                >
                  <div className="space-y-4">
                    <div className="text-[14px] text-[#979799]">Pro compliance</div>
                    <div className="text-[40px] font-serif-editorial text-[#17191c]">Custom</div>
                    <p className="text-[15px] text-[#777b86]">
                      Designed for hospital groups and multi-branch chains requiring centralized audit packs and onboarding.
                    </p>
                    <ul className="space-y-2.5 text-[14px] text-[#17191c] pt-2">
                      {["Multi-branch management", "Net Landed PTR + scheme math", "Exportable 52-week audit CSV", "Priority onboarding support"].map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#17191c]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href="/demo" className="btn-primary w-full">
                    Explore live demo
                  </Link>
                </motion.div>
              </ScrollStaggerItem>
            </ScrollStagger>
          </div>
        </section>

        {/* Quiet Closing CTA */}
        <section className="bg-[#fafafb] py-20 sm:py-24 border-t border-[#ececec]">
          <ScrollReveal className="mx-auto max-w-[760px] px-5 sm:px-6 text-center space-y-6">
            <h2 className="font-serif-editorial text-[36px] sm:text-[52px] leading-[1.14] tracking-[-0.015em] text-[#17191c]">
              Bring every counter <em className="italic">up to date</em>.
            </h2>
            <p className="text-[16px] text-[#777b86]">
              Publish your first verified pharmacy QR page in under five minutes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link href="/login?mode=signup" className="btn-primary min-h-[46px] px-6">
                Create free QR
              </Link>
              <Link href="/demo" className="btn-secondary min-h-[46px] px-6">
                Try live demo
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
