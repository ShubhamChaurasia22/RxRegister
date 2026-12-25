"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  FORM_TYPE_LABELS,
  getCategoryLabels,
  getStorefrontCopy,
} from "@/lib/i18n";
import { resolveStorefrontCssVars } from "@/lib/themes";
import { getStateProfile } from "@/lib/states";
import {
  formatDateShort,
  formatInr,
  formatIstDateTime,
  getDaysSince,
} from "@/lib/pricing";
import type {
  Locale,
  ProductCategory,
  PublicCatalogItem,
  PublicStorefrontPayload,
} from "@/lib/types";
import { FadeIn, SMOOTH_EASE } from "./MotionPrimitives";
import {
  IconAlert,
  IconChevronDown,
  IconExternal,
  IconPrint,
  IconSearch,
  IconStampCheck,
  IconUser,
} from "./icons";
import { RxRegisterLogo } from "./icons/BespokePharmacyIcons";

interface StorefrontViewProps {
  initialData: PublicStorefrontPayload;
  source: "supabase" | "sample";
}

type SortKey = "brand" | "ptr_asc" | "ptc_asc" | "spread_desc";

export function StorefrontView({ initialData, source }: StorefrontViewProps) {
  const [data, setData] = useState<PublicStorefrontPayload>(initialData);
  const [locale, setLocale] = useState<Locale>("en");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [saltFilter, setSaltFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("brand");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<"connected" | "idle">("idle");
  const [dynamicTranslations, setDynamicTranslations] = useState<
    Record<string, { name?: string; address?: string; hours?: string }>
  >({});

  useEffect(() => {
    if (locale === "en" || dynamicTranslations[locale]) return;
    let cancelled = false;
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texts: [
          data.tenant.display_name_en,
          data.tenant.premises_address,
          data.tenant.operating_hours,
        ],
        source: "en",
        target: locale,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!cancelled && res?.translations) {
          setDynamicTranslations((prev) => ({
            ...prev,
            [locale]: {
              name: res.translations[0],
              address: res.translations[1],
              hours: res.translations[2],
            },
          }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale, data.tenant.display_name_en, data.tenant.premises_address, data.tenant.operating_hours, dynamicTranslations]);

  const t = getStorefrontCopy(locale);
  const categoryLabels = getCategoryLabels(locale);
  const stateProfile = data.state_profile ?? getStateProfile(data.tenant.state_code);
  const themeVars = useMemo(
    () => resolveStorefrontCssVars(data.site_config),
    [data.site_config]
  );
  const languageOptions = useMemo(() => {
    const opts: Array<{ code: Locale; label: string }> = [
      { code: "en", label: "EN" },
      { code: "hi", label: "हिंदी" },
    ];
    if (
      stateProfile.native_language_code &&
      stateProfile.native_language_code !== "en" &&
      stateProfile.native_language_code !== "hi"
    ) {
      opts.push({
        code: stateProfile.native_language_code,
        label: stateProfile.native_language_name,
      });
    }
    return opts;
  }, [stateProfile]);
  const isHospital = data.tenant.pharmacy_type === "hospital";
  const daysOld = getDaysSince(data.tenant.last_stock_updated_at);

  useEffect(() => {
    if (source !== "supabase" || !isSupabaseConfigured()) return;
    let cancelled = false;
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`storefront-ver-${data.tenant.slug}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "public_storefront_versions",
          filter: `slug=eq.${data.tenant.slug}`,
        },
        async () => {
          try {
            const res = await fetch(
              `/api/public/storefront/${encodeURIComponent(data.tenant.slug)}`,
              { cache: "no-store" }
            );
            if (!res.ok || cancelled) return;
            const json = (await res.json()) as PublicStorefrontPayload;
            if (!cancelled && json?.tenant) setData(json);
          } catch {
            // Keep existing snapshot on transient errors.
          }
        }
      )
      .subscribe((status) => {
        if (!cancelled && status === "SUBSCRIBED") setLiveStatus("connected");
      });

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [data.tenant.slug, source]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory | "all", number> = {
      all: data.catalog.length,
      medicine: 0,
      medical_device: 0,
      surgical_consumable: 0,
      nutraceutical: 0,
    };
    for (const item of data.catalog) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [data.catalog]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.catalog.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (saltFilter && item.generic_salt !== saltFilter) return false;
      if (!q) return true;
      return (
        item.brand_name.toLowerCase().includes(q) ||
        item.generic_salt.toLowerCase().includes(q) ||
        item.manufacturer_name.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (isHospital && sortBy === "ptr_asc") {
        return (a.net_effective_ptr ?? 0) - (b.net_effective_ptr ?? 0);
      }
      if (isHospital && sortBy === "ptc_asc") {
        return (a.ptc_price ?? 0) - (b.ptc_price ?? 0);
      }
      if (isHospital && sortBy === "spread_desc") {
        return (b.spread_pct ?? 0) - (a.spread_pct ?? 0);
      }
      return a.brand_name.localeCompare(b.brand_name);
    });
    return sorted;
  }, [data.catalog, category, saltFilter, query, sortBy, isHospital]);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${data.tenant.firm_legal_name}, ${data.tenant.premises_address}, ${data.tenant.district_name_en}, Uttar Pradesh ${data.tenant.pincode}`
  )}`;

  const renderStockPill = (status: PublicCatalogItem["stock_status"]) => {
    if (status === "IN_STOCK") return <span className="pill-badge pill-ok">{t.inStock}</span>;
    if (status === "LOW_STOCK") return <span className="pill-badge pill-warn">{t.lowStock}</span>;
    return <span className="pill-badge pill-rose">{t.outOfStock}</span>;
  };

  const displayName =
    locale === "hi" && data.tenant.display_name_hi
      ? data.tenant.display_name_hi
      : data.tenant.display_name_en;

  const districtName =
    locale === "hi" ? data.tenant.district_name_hi : data.tenant.district_name_en;

  const hasValidLicence = data.licences.some((l) => l.verification_status !== "expired");

  const freshnessBadge =
    daysOld >= 7 ? (
      <span className="pill-badge pill-rose">
        <IconAlert className="w-3.5 h-3.5" />
        {t.stockOverdueStamp}
      </span>
    ) : daysOld >= 5 ? (
      <span className="pill-badge pill-warn">
        <IconAlert className="w-3.5 h-3.5" />
        {t.stockWarnStamp}
      </span>
    ) : (
      <span className="pill-badge pill-ok">
        <IconStampCheck className="w-3.5 h-3.5" />
        {t.stockFreshStamp}
      </span>
    );

  return (
    <div
      data-locale={locale}
      style={themeVars}
      className="min-h-dvh bg-[var(--surface-canvas,#fafafb)] text-[var(--ink-primary,#17191c)]"
    >
      {/* Sticky glassmorphic top bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle,#ececec)] bg-[var(--surface-card,#ffffff)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 sm:px-6 h-14">
          <div className="flex items-center gap-4 min-w-0">
            <Link href={`/${data.tenant.slug}`} className="flex items-center gap-2 font-display text-sm font-extrabold shrink-0">
              <RxRegisterLogo className="w-7 h-7" />
              <span className="whitespace-nowrap truncate max-w-[160px] sm:max-w-none">
                {locale === "hi" && data.tenant.display_name_hi
                  ? data.tenant.display_name_hi
                  : data.tenant.display_name_en}
              </span>
            </Link>
            <nav aria-label="Storefront pages" className="hidden md:flex items-center gap-4 text-xs font-semibold text-[var(--ink-muted,#475569)]">
              <Link href={`/${data.tenant.slug}`} className="hover:text-[var(--brand-primary,#0B7A4B)]">{t.navHome}</Link>
              <Link href={`/${data.tenant.slug}/license-details`} className="hover:text-[var(--brand-primary,#0B7A4B)]">{t.navLicences}</Link>
              <Link href={`/${data.tenant.slug}/registered-pharmacists`} className="hover:text-[var(--brand-primary,#0B7A4B)]">{t.navPharmacists}</Link>
              <Link href={`/${data.tenant.slug}/medicines`} className="hover:text-[var(--brand-primary,#0B7A4B)]">{t.navMedicines}</Link>
              <Link href={`/${data.tenant.slug}/contact`} className="hover:text-[var(--brand-primary,#0B7A4B)]">{t.navContact}</Link>
            </nav>
            {source === "sample" && (
              <span className="pill-badge pill-warn py-0.5 px-2 text-[10px] shrink-0">
                <span className="hidden sm:inline">Demo Mode</span>
                <span className="sm:hidden">Demo</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {liveStatus === "connected" && (
              <span className="hidden sm:inline-flex pill-badge pill-ok">
                {t.liveSyncLabel}
              </span>
            )}
            <a
              href={`/api/standee/${encodeURIComponent(data.tenant.slug)}/pdf?size=A5`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle,#ececec)] bg-[var(--surface-card,#ffffff)] px-2.5 sm:px-3 text-xs font-semibold shadow-sm hover:opacity-90"
            >
              <IconPrint className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Standee PDF</span>
            </a>

            {/* 3-Language Toggle (EN | हिंदी | State Native) */}
            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex rounded-full bg-[#ececec]/80 p-0.5 shadow-inner"
            >
              {languageOptions.map((lang) => {
                const active = locale === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLocale(lang.code)}
                    className={`relative z-10 rounded-full px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      active ? "text-[#17191c]" : "text-[#777b86]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="storefront-lang-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
                      />
                    )}
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Compact Crisp White Pharmacy Header Card with Emerald Top Ribbon */}
        <FadeIn>
          <section
            className="saas-card overflow-hidden"
            aria-label="Verified pharmacy licence and pharmacist header"
          >
            {/* Top Emerald Verification Ribbon */}
            <div className="bg-[#17191c] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <IconStampCheck className="w-4 h-4 text-[#fbe1d1] shrink-0" />
                <span>
                  {hasValidLicence ? "Form 20/21 Active" : "Licence Expired"} ·{" "}
                  {isHospital ? "Hospital / In-Patient Pharmacy" : "Retail Medical Store"}
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-[#fbe1d1]/90">
                {t.lastUpdatedLabel}: {formatIstDateTime(data.tenant.last_stock_updated_at)} IST
              </span>
            </div>

            {/* Compact Card Body */}
            <div className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-3 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#17191c] leading-tight">
                    {displayName}
                  </h1>
                  {freshnessBadge}
                </div>

                {/* Licence chips */}
                <div className="flex flex-wrap gap-2">
                  {data.licences.map((lic) => {
                    const isExpired = lic.verification_status === "expired";
                    return (
                      <div
                        key={`${lic.form_type}-${lic.licence_number}`}
                        className={`inline-flex flex-wrap items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          isExpired
                            ? "bg-[#fbe1d1] text-[#5d2a1a] ring-[#e8bfa4]"
                            : "bg-[#f2f2f3] text-[#17191c] ring-[#ececec]"
                        }`}
                      >
                        <IconStampCheck className="w-3.5 h-3.5" />
                        <span>{FORM_TYPE_LABELS[lic.form_type] ?? lic.form_type}:</span>
                        <span className="font-mono-num font-bold">{lic.licence_number}</span>
                        <span className="opacity-75 hidden sm:inline">
                          · valid {formatDateShort(lic.expiry_date)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="text-xs sm:text-sm text-[#777b86] flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    {data.tenant.premises_address}, {districtName} -{" "}
                    <span className="font-mono-num">{data.tenant.pincode}</span>{" "}
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-[#17191c] underline underline-offset-2 ml-1"
                    >
                      Map
                      <IconExternal className="w-3 h-3" />
                    </a>
                  </span>
                  <span className="text-[#777b86]">{data.tenant.operating_hours}</span>
                </div>
              </div>

              {/* Compact Duty Pharmacist Pill Card on the Right */}
              <div className="shrink-0 rounded-2xl border border-[#ececec] bg-[#fafafb] p-3.5 flex items-center gap-3 md:min-w-[260px]">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec] flex items-center justify-center">
                  {data.on_duty_pharmacist?.photo_url ? (
                    <img
                      src={data.on_duty_pharmacist.photo_url}
                      alt={`${data.on_duty_pharmacist.full_name} passport photograph`}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <IconUser className="w-6 h-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {data.on_duty_pharmacist?.is_on_duty && (
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className="duty-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#5d2a1a]" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5d2a1a]" />
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-[#17191c]">
                      {data.on_duty_pharmacist?.is_on_duty
                        ? t.onDutyStamp
                        : t.primaryStamp}
                    </span>
                  </div>
                  {data.on_duty_pharmacist ? (
                    <>
                      <div className="text-sm font-bold text-[#17191c] truncate">
                        {data.on_duty_pharmacist.full_name}
                      </div>
                      <div className="text-[11px] text-[#777b86] font-mono-num truncate">
                        {data.on_duty_pharmacist.qualification} · {data.on_duty_pharmacist.upspc_reg_no}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs font-semibold text-[#5d2a1a]">Pending verification</div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Search & Animated Category Filter Pills */}
        <section className="space-y-3" aria-label="Search and filter inventory">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                "all",
                "medicine",
                "medical_device",
                "surgical_consumable",
                "nutraceutical",
              ] as const
            ).map((cat) => {
              if (!isHospital && cat !== "all" && categoryCounts[cat] === 0) return null;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative z-10 min-h-[38px] whitespace-nowrap rounded-full px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#292524] bg-white border border-[#ececec] hover:bg-[#f2f2f3] shadow-sm"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="storefront-cat-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#17191c] shadow-sm"
                    />
                  )}
                  {categoryLabels[cat]}
                  <span className={`font-mono-num text-[11px] ml-1.5 ${active ? "text-[#ececec]" : "text-[#78716C]"}`}>
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <label htmlFor="storefront-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <IconSearch className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="storefront-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="saas-input pl-10 pr-3"
              />
            </div>

            {isHospital && (
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="sr-only">Sort items</label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="saas-input sm:w-56"
                >
                  <option value="brand">Sort: Brand A to Z</option>
                  <option value="ptr_asc">Sort: Net PTR low to high</option>
                  <option value="ptc_asc">Sort: PTC low to high</option>
                  <option value="spread_desc">Sort: Spread % high to low</option>
                </select>
              </div>
            )}
          </div>

          <AnimatePresence>
            {saltFilter && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f1cdb6] bg-[#fbe1d1] px-4 py-2.5 text-sm text-[#78350F]">
                  <span>
                    Comparing generic salt: <strong className="font-semibold">{saltFilter}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSaltFilter(null)}
                    className="font-bold underline underline-offset-2"
                  >
                    {t.clearFilters}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Disclosure Note */}
        <div className="rounded-xl border border-[#ececec] bg-white px-4 py-3 text-xs text-[#777b86]">
          {isHospital ? t.hospitalDisclaimer : t.retailPrivacyNote}
        </div>

        {/* Empty State */}
        {filteredCatalog.length === 0 ? (
          <div className="saas-card p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#17191c]">{t.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setSaltFilter(null);
              }}
              className="btn-primary"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <>
            {/* MOBILE-FIRST CARDS (< 768px) */}
            <div className="grid gap-3 md:hidden">
              {filteredCatalog.map((item) => {
                const rowKey = `${item.category}-${item.brand_name}-${item.pack_size}`;
                const isExpanded = expandedKey === rowKey;
                const whatsappHref = data.tenant.whatsapp_number
                  ? `https://wa.me/${data.tenant.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Namaste ${data.tenant.display_name_en}, is ${item.brand_name} (${item.pack_size}) available?`
                    )}`
                  : null;

                return (
                  <div key={rowKey} className="saas-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-[#17191c] leading-snug">
                          {item.brand_name}
                        </div>
                        <div className="text-xs text-[#777b86] mt-0.5">
                          {item.pack_size} · {item.manufacturer_name}
                        </div>
                      </div>
                      {renderStockPill(item.stock_status)}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777b86]">
                      <span>{item.generic_salt}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSaltFilter(item.generic_salt);
                          if (isHospital) setSortBy("ptc_asc");
                        }}
                        className="rounded-full bg-[#f2f2f3] border border-[#ececec] px-2.5 py-1 text-[11px] font-semibold text-[#17191c] hover:bg-[#f2f2f3] hover:border-[#ececec] whitespace-nowrap"
                      >
                        Compare generic salt
                      </button>
                    </div>

                    {isHospital && (
                      <>
                        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#fafafb] border border-[#ececec] p-3 font-mono-num">
                          <div>
                            <div className="text-[10px] font-sans font-semibold text-[#17191c]">
                              PTR ({t.ptrTag})
                            </div>
                            <div className="text-sm font-bold text-[#17191c]">
                              {formatInr(item.net_effective_ptr)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-sans font-semibold text-[#777b86]">
                              PTC
                            </div>
                            <div className="text-sm font-bold text-[#17191c]">
                              {formatInr(item.ptc_price)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-sans font-semibold text-[#777b86]">
                              MRP
                            </div>
                            <div className="text-sm text-[#777b86]">
                              {formatInr(item.mrp)}
                            </div>
                          </div>
                        </div>

                        {item.batches && item.batches.length > 0 && (
                          <div>
                            <button
                              type="button"
                              onClick={() => setExpandedKey(isExpanded ? null : rowKey)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f2f3] border border-[#ececec] px-3 py-1 text-[11px] font-semibold text-[#17191c]"
                            >
                              {isExpanded ? "Hide batch math" : `${t.batchesToggle} (${item.active_batch_count})`}
                              <IconChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                            </button>
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                                  className="overflow-hidden"
                                >
                                  <div className="mt-2.5 space-y-2">
                                    {item.batches.map((b) => (
                                      <div key={b.batch_no} className="rounded-xl border border-[#ececec]/80 bg-[#f2f2f3]/50 p-3 text-xs space-y-1">
                                        <div className="flex justify-between font-mono-num font-bold text-[#17191c]">
                                          <span>Batch {b.batch_no}</span>
                                          <span>Exp {formatDateShort(b.expiry_date)}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-mono-num text-[#777b86]">
                                          <span>Inv PTR {formatInr(b.invoice_ptr)}</span>
                                          <span>GST {b.gst_slab}%</span>
                                          <span>TD {b.trade_discount_pct}%</span>
                                          <span>Scheme {b.scheme_free_qty > 0 ? `${b.scheme_paid_qty}+${b.scheme_free_qty}` : "None"}</span>
                                        </div>
                                        <div className="font-mono-num font-bold text-[#17191c]">
                                          Net Landed: {formatInr(b.net_effective_ptr)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </>
                    )}

                    {!isHospital && data.tenant.enable_whatsapp_inquiry && whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary w-full min-h-[40px] text-xs text-[#17191c] border-[#ececec] hover:bg-[#f2f2f3]"
                      >
                        {t.askWhatsapp}
                      </a>
                    )}
                  </div>
                );
              })}
            </div>

            {/* DESKTOP STICKY TABLE */}
            <section className="hidden md:block saas-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>{t.brandCol}</th>
                      <th>{t.genericSaltCol}</th>
                      <th>{t.mfgCol}</th>
                      {isHospital && (
                        <>
                          <th className="text-right">
                            <span>{t.ptrCol}</span>{" "}
                            <span className="pill-badge pill-sapphire ml-1 py-0.5 px-2 text-[10px]">
                              {t.ptrTag}
                            </span>
                          </th>
                          <th className="text-right">{t.ptcCol}</th>
                          <th className="text-right">{t.mrpCol}</th>
                          <th className="text-right">{t.spreadCol}</th>
                        </>
                      )}
                      <th>{t.statusCol}</th>
                      {!isHospital && data.tenant.enable_whatsapp_inquiry && data.tenant.whatsapp_number && (
                        <th>Action</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCatalog.map((item) => {
                      const rowKey = `${item.category}-${item.brand_name}-${item.pack_size}`;
                      const isExpanded = expandedKey === rowKey;
                      const whatsappHref = data.tenant.whatsapp_number
                        ? `https://wa.me/${data.tenant.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                            `Namaste ${data.tenant.display_name_en}, is ${item.brand_name} (${item.pack_size}) available right now?`
                          )}`
                        : null;

                      return (
                        <React.Fragment key={rowKey}>
                          <tr>
                            <td className="min-w-[210px]">
                              <div className="font-bold text-[#17191c]">
                                {item.brand_name}
                              </div>
                              <div className="text-xs text-[#777b86] mt-0.5">
                                {item.pack_size}
                                {item.dosage_form ? ` · ${item.dosage_form}` : ""}
                              </div>
                              {isHospital && item.active_batch_count && item.active_batch_count > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedKey(isExpanded ? null : rowKey)}
                                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#f2f2f3] border border-[#ececec] px-2.5 py-0.5 whitespace-nowrap text-[11px] font-semibold text-[#17191c] hover:bg-[#f2f2f3] transition-colors"
                                >
                                  {isExpanded ? "Hide" : t.batchesToggle} ({item.active_batch_count})
                                  <IconChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                </button>
                              )}
                            </td>
                            <td>
                              <div className="text-[#292524] max-w-[250px]">
                                {item.generic_salt}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSaltFilter(item.generic_salt);
                                  if (isHospital) setSortBy("ptc_asc");
                                }}
                                className="mt-2 inline-flex items-center rounded-full bg-[#f2f2f3] border border-[#ececec] px-2.5 py-0.5 whitespace-nowrap text-[11px] font-semibold text-[#17191c] hover:bg-[#f2f2f3] hover:border-[#ececec] transition-colors"
                              >
                                Compare generic salt
                              </button>
                            </td>
                            <td className="text-[#777b86]">
                              <div className="text-sm">{item.manufacturer_name}</div>
                              <div className="text-xs text-[#78716C] mt-0.5">
                                {categoryLabels[item.category]}
                              </div>
                            </td>
                            {isHospital && (
                              <>
                                <td className="text-right font-mono-num whitespace-nowrap">
                                  <div className="font-bold text-[#17191c]">
                                    {formatInr(item.net_effective_ptr)}
                                  </div>
                                  <div className="text-[11px] text-[#78716C]">
                                    {t.ptrTag} ({item.gst_slab}%)
                                  </div>
                                </td>
                                <td className="text-right font-mono-num font-bold text-[#17191c] whitespace-nowrap">
                                  {formatInr(item.ptc_price)}
                                </td>
                                <td className="text-right font-mono-num text-[#78716C] whitespace-nowrap">
                                  {formatInr(item.mrp)}
                                </td>
                                <td className="text-right font-mono-num whitespace-nowrap">
                                  <div className="font-semibold text-[#17191c]">
                                    {formatInr(item.spread_amount)}
                                  </div>
                                  <div className="text-xs text-[#78716C]">
                                    {item.spread_pct?.toFixed(1)}%
                                  </div>
                                </td>
                              </>
                            )}
                            <td>{renderStockPill(item.stock_status)}</td>
                            {!isHospital && data.tenant.enable_whatsapp_inquiry && whatsappHref && (
                              <td>
                                <a
                                  href={whatsappHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex h-9 items-center rounded-lg border border-[#ececec] bg-[#f2f2f3] px-3 text-xs font-semibold text-[#17191c] hover:bg-[#fbe1d1] whitespace-nowrap"
                                >
                                  {t.askWhatsapp}
                                </a>
                              </td>
                            )}
                          </tr>
                          <AnimatePresence>
                            {isHospital && isExpanded && item.batches && (
                              <tr>
                                <td colSpan={8} className="bg-[#fafafb] p-0">
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                                    className="overflow-hidden px-5 py-4"
                                  >
                                    <div className="text-xs font-bold text-[#17191c] mb-2.5">
                                      Batch-wise Net Landed PTR &amp; GST breakdown (earliest expiry first)
                                    </div>
                                    <div className="overflow-x-auto rounded-xl border border-[#ececec] bg-white shadow-sm">
                                      <table className="w-full text-xs">
                                        <thead>
                                          <tr className="border-b border-[#ececec] bg-[#fafafb] text-[#777b86]">
                                            <th className="px-3 py-2 text-left font-semibold">Batch</th>
                                            <th className="px-3 py-2 text-left font-semibold">Expiry</th>
                                            <th className="px-3 py-2 text-right font-semibold">Invoice PTR</th>
                                            <th className="px-3 py-2 text-right font-semibold">GST</th>
                                            <th className="px-3 py-2 text-right font-semibold">TD %</th>
                                            <th className="px-3 py-2 text-right font-semibold">Scheme</th>
                                            <th className="px-3 py-2 text-right font-semibold">GST-Incl.</th>
                                            <th className="px-3 py-2 text-right font-semibold text-[#17191c]">Net Landed</th>
                                            <th className="px-3 py-2 text-right font-semibold">PTC</th>
                                            <th className="px-3 py-2 text-right font-semibold">MRP</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#f2f2f3] font-mono-num">
                                          {item.batches.map((b) => (
                                            <tr key={b.batch_no}>
                                              <td className="px-3 py-2 font-bold text-[#17191c]">{b.batch_no}</td>
                                              <td className="px-3 py-2 text-[#777b86]">{formatDateShort(b.expiry_date)}</td>
                                              <td className="px-3 py-2 text-right">{formatInr(b.invoice_ptr)}</td>
                                              <td className="px-3 py-2 text-right">{b.gst_slab}%</td>
                                              <td className="px-3 py-2 text-right">{b.trade_discount_pct}%</td>
                                              <td className="px-3 py-2 text-right">
                                                {b.scheme_free_qty > 0 ? `${b.scheme_paid_qty}+${b.scheme_free_qty}` : "None"}
                                              </td>
                                              <td className="px-3 py-2 text-right">{formatInr(b.gst_inclusive_ptr)}</td>
                                              <td className="px-3 py-2 text-right font-bold text-[#17191c]">{formatInr(b.net_effective_ptr)}</td>
                                              <td className="px-3 py-2 text-right font-bold text-[#17191c]">{formatInr(b.ptc_price)}</td>
                                              <td className="px-3 py-2 text-right text-[#78716C]">{formatInr(b.mrp)}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </motion.div>
                                </td>
                              </tr>
                            )}
                          </AnimatePresence>
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="border-t border-[#ececec] pt-5 pb-8 text-xs text-[#777b86] flex flex-wrap items-center justify-between gap-2">
          <span>{t.helplineNote}</span>
          <span>RxRegister UP · Zero-login public pharmacy page</span>
        </footer>
      </main>
    </div>
  );
}
