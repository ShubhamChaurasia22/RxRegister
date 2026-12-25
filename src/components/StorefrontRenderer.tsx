"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  X,
} from "lucide-react";
import { FORM_TYPE_LABELS, getCategoryLabels, getStorefrontCopy } from "@/lib/i18n";
import { DEFAULT_SITE_CONFIG, resolveStorefrontCssVars } from "@/lib/themes";
import { getStateProfile } from "@/lib/states";
import { formatDateShort, formatInr, formatIstDateTime } from "@/lib/pricing";
import type {
  Locale,
  ProductCategory,
  PublicStorefrontPayload,
  SectionId,
  SiteConfig,
  SiteCustomCopy,
  StorefrontPageId,
} from "@/lib/types";
import { RxRegisterLogo } from "./icons/BespokePharmacyIcons";

interface StorefrontRendererProps {
  data: PublicStorefrontPayload;
  siteConfigOverride?: SiteConfig | null;
  activePage?: StorefrontPageId;
  onNavigatePage?: (page: StorefrontPageId) => void;
  localeOverride?: Locale;
  onLocaleChange?: (locale: Locale) => void;
  isPreview?: boolean;
}

export function StorefrontRenderer({
  data,
  siteConfigOverride,
  activePage = "home",
  onNavigatePage,
  localeOverride,
  onLocaleChange,
  isPreview = false,
}: StorefrontRendererProps) {
  const [internalLocale, setInternalLocale] = useState<Locale>("en");
  const locale = localeOverride ?? internalLocale;
  const setLocale = (next: Locale) => {
    setInternalLocale(next);
    onLocaleChange?.(next);
  };

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [availability, setAvailability] = useState<"all" | "IN_STOCK" | "LOW_STOCK">("all");
  const [sortBy, setSortBy] = useState<"name" | "mrp_asc" | "mrp_desc">("name");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const config: SiteConfig = useMemo(() => {
    const base = siteConfigOverride ?? data.site_config ?? DEFAULT_SITE_CONFIG;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...base,
      palette: { ...DEFAULT_SITE_CONFIG.palette, ...base.palette },
      typography: { ...DEFAULT_SITE_CONFIG.typography, ...base.typography },
      componentVariants: {
        licenceLayout: base.componentVariants?.licenceLayout ?? "cards-2col",
        pharmacistLayout: base.componentVariants?.pharmacistLayout ?? "portrait-cards",
        stockLayout: base.componentVariants?.stockLayout ?? "full-table",
        servicesLayout: base.componentVariants?.servicesLayout ?? "3-col-cards",
        faqLayout: base.componentVariants?.faqLayout ?? "accordion",
      },
      fieldVisibility: { ...DEFAULT_SITE_CONFIG.fieldVisibility, ...base.fieldVisibility },
      sections: base.sections?.length ? base.sections : DEFAULT_SITE_CONFIG.sections,
      pages: base.pages?.length ? base.pages : DEFAULT_SITE_CONFIG.pages,
    };
  }, [siteConfigOverride, data.site_config]);

  const variants = config.componentVariants ?? DEFAULT_SITE_CONFIG.componentVariants!;
  const themeVars = useMemo(() => resolveStorefrontCssVars(config), [config]);
  const stateProfile = data.state_profile ?? getStateProfile(data.tenant.state_code);
  const t = getStorefrontCopy(locale);
  const categoryLabels = getCategoryLabels(locale);
  const isHospital = data.tenant.pharmacy_type === "hospital";
  const siteMode = config.siteMode ?? "multi_page";

  const copyBucket: SiteCustomCopy = useMemo(() => {
    const enCopy = config.customCopy?.en ?? DEFAULT_SITE_CONFIG.customCopy.en ?? {};
    if (locale === "en") return enCopy;
    if (locale === "hi") return { ...enCopy, ...(config.customCopy?.hi ?? {}) };
    return { ...enCopy, ...(config.customCopy?.native ?? {}) };
  }, [config.customCopy, locale]);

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

  const shopName =
    locale === "hi" && data.tenant.display_name_hi
      ? data.tenant.display_name_hi
      : data.tenant.display_name_en;

  const pharmacistsList =
    data.pharmacists && data.pharmacists.length > 0
      ? data.pharmacists
      : data.on_duty_pharmacist
      ? [data.on_duty_pharmacist]
      : [];

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.catalog.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (availability !== "all" && item.stock_status !== availability) return false;
      if (!q) return true;
      return (
        item.brand_name.toLowerCase().includes(q) ||
        item.generic_salt.toLowerCase().includes(q) ||
        item.manufacturer_name.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === "mrp_asc") return (a.mrp ?? 0) - (b.mrp ?? 0);
      if (sortBy === "mrp_desc") return (b.mrp ?? 0) - (a.mrp ?? 0);
      return a.brand_name.localeCompare(b.brand_name);
    });
  }, [data.catalog, category, availability, query, sortBy]);

  const navPages = (config.pages ?? DEFAULT_SITE_CONFIG.pages ?? []).filter(
    (p) => p.enabled || p.lockedByLaw
  );

  const navigateAction = (page: StorefrontPageId, anchor?: string) => {
    if (onNavigatePage && siteMode === "multi_page") {
      onNavigatePage(page);
      return;
    }
    if (siteMode === "single_page" && anchor) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderNavItem = (p: NonNullable<SiteConfig["pages"]>[number]) => {
    const isActive = activePage === p.id;
    const cls = `text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
      isActive
        ? "text-[var(--brand-primary)] underline underline-offset-4"
        : "text-[var(--ink-muted)] hover:text-[var(--brand-primary)]"
    }`;

    const anchorMap: Record<StorefrontPageId, string> = {
      home: "top",
      "license-details": "licences",
      "registered-pharmacists": "pharmacists",
      medicines: "medicines",
      about: "about",
      contact: "contact",
    };

    if (siteMode === "single_page") {
      return (
        <a
          key={p.id}
          href={`#${anchorMap[p.id]}`}
          onClick={(e) => {
            if (onNavigatePage) {
              e.preventDefault();
              document.getElementById(anchorMap[p.id])?.scrollIntoView({ behavior: "smooth" });
            }
          }}
          className={cls}
        >
          {p.label}
        </a>
      );
    }

    if (onNavigatePage) {
      return (
        <button key={p.id} type="button" onClick={() => onNavigatePage(p.id)} className={cls}>
          {p.label}
        </button>
      );
    }

    const href = p.id === "home" ? `/${data.tenant.slug}` : `/${data.tenant.slug}/${p.id}`;
    return (
      <Link key={p.id} href={href} className={cls}>
        {p.label}
      </Link>
    );
  };

  const sortedSections = useMemo(
    () => [...config.sections].sort((a, b) => a.order - b.order),
    [config.sections]
  );

  const heroTitle = copyBucket.heroTitle || `${shopName} — Verified Licence & Live Stock`;
  const heroSubtitle =
    copyBucket.heroSubtitle ||
    `Official pharmacy compliance portal under ${stateProfile.authority_name}.`;
  const ctaLabel = copyBucket.ctaLabel || t.navMedicines;
  const servicesList = copyBucket.services ?? DEFAULT_SITE_CONFIG.customCopy.en?.services ?? [];
  const faqList = copyBucket.faqItems ?? DEFAULT_SITE_CONFIG.customCopy.en?.faqItems ?? [];

  const renderPharmacistPhoto = (ph: (typeof pharmacistsList)[number], sizeClass = "h-20 w-20") => (
    <div className={`${sizeClass} rounded-xl overflow-hidden bg-[var(--brand-secondary)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0`}>
      {ph.photo_url ? (
        <img src={ph.photo_url} alt={`Photograph of ${ph.full_name}`} className="h-full w-full object-cover" />
      ) : (
        <div className="flex flex-col items-center justify-center text-[var(--brand-primary)] p-2 text-center">
          <UserCheck className="w-6 h-6" />
          <span className="text-[9px] font-semibold mt-0.5 leading-tight">Photo</span>
        </div>
      )}
    </div>
  );

  const renderHeroBlock = () => (
    <section
      key="hero"
      className={`rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-10 ${
        config.heroVariant === "split-summary"
          ? "grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center"
          : config.heroVariant === "compact-mobile"
          ? "flex flex-col sm:flex-row items-center justify-between gap-6"
          : "text-center space-y-5"
      }`}
    >
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]">
          <Sparkles className="w-3.5 h-3.5" />
          {stateProfile.circular_reference}
        </span>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">{heroTitle}</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl mx-auto">
          {heroSubtitle}
        </p>
        <div
          className={`flex flex-wrap gap-3 pt-1 ${
            config.heroVariant === "split-summary" || config.heroVariant === "compact-mobile"
              ? ""
              : "justify-center"
          }`}
        >
          <button
            type="button"
            onClick={() => navigateAction("medicines", "medicines")}
            className="rounded-[var(--radius-button,9999px)] px-5 py-2.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            style={{
              backgroundColor: "var(--brand-primary)",
              color: "var(--brand-on-primary)",
            }}
          >
            {ctaLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigateAction("license-details", "licences")}
            className="rounded-[var(--radius-button,9999px)] border border-[var(--border-subtle)] px-5 py-2.5 text-xs font-semibold cursor-pointer"
          >
            {t.navLicences}
          </button>
        </div>
      </div>

      {(config.heroVariant === "split-summary" || config.heroVariant === "compact-mobile") && (
        <div className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-5 space-y-3 text-xs min-w-[260px]">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
            {pharmacistsList[0] && renderPharmacistPhoto(pharmacistsList[0], "h-14 w-14")}
            <div>
              <div className="font-bold text-sm">{shopName}</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {pharmacistsList[0]?.full_name || "Appointed Pharmacist"}
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Primary Licence</span>
            <span className="font-mono font-semibold">{data.licences[0]?.licence_number ?? "Pending"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Pharmacists</span>
            <span className="font-mono font-semibold">{pharmacistsList.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Stock Updated</span>
            <span className="font-mono">{formatIstDateTime(data.tenant.last_stock_updated_at)}</span>
          </div>
        </div>
      )}
    </section>
  );

  const renderLicencesBlock = (isFullPage = false) => (
    <section id="licences" key="license_summary" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">{t.navLicences}</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            {stateProfile.authority_name} · {stateProfile.circular_reference}
          </p>
        </div>
        {!isFullPage && siteMode === "multi_page" ? (
          <button
            type="button"
            onClick={() => navigateAction("license-details", "licences")}
            className="text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            View all {data.licences.length} licences <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]">
            Mandatory Regulatory Disclosure
          </span>
        )}
      </div>

      {variants.licenceLayout === "compact-strip" && !isFullPage ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.licences.map((lic) => (
            <div
              key={`${lic.form_type}-${lic.licence_number}`}
              className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-bold">{FORM_TYPE_LABELS[lic.form_type] ?? lic.form_type}</div>
                <div className="font-mono text-[var(--ink-muted)]">{lic.licence_number}</div>
              </div>
              <span className="rounded-full px-2.5 py-0.5 font-semibold bg-[#DCFCE7] text-[#15803D]">
                Valid till {formatDateShort(lic.expiry_date)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            variants.licenceLayout === "detailed-list" && !isFullPage ? "grid-cols-1" : "md:grid-cols-2"
          }`}
        >
          {data.licences.map((lic) => (
            <article
              key={`${lic.form_type}-${lic.licence_number}`}
              className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[var(--brand-primary)] shrink-0" />
                  <div>
                    <h3 className="font-bold text-sm">{FORM_TYPE_LABELS[lic.form_type] ?? lic.form_type}</h3>
                    <p className="font-mono text-xs text-[var(--ink-muted)]">{lic.licence_number}</p>
                  </div>
                </div>
                <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D]">
                  {lic.verification_status}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <dt className="text-[var(--ink-muted)]">Legal Pharmacy</dt>
                  <dd className="font-semibold mt-0.5">{data.tenant.firm_legal_name}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Licence Holder</dt>
                  <dd className="font-semibold mt-0.5">{lic.licence_holder_name}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Issue Date</dt>
                  <dd className="font-mono mt-0.5">{formatDateShort(lic.issue_date)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-muted)]">Valid Until</dt>
                  <dd className="font-mono mt-0.5">{formatDateShort(lic.expiry_date)}</dd>
                </div>
                {isFullPage && (
                  <>
                    <div className="col-span-2">
                      <dt className="text-[var(--ink-muted)]">Issuing Authority</dt>
                      <dd className="font-medium mt-0.5">{stateProfile.authority_name}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[var(--ink-muted)]">{t.addressLabel}</dt>
                      <dd className="font-medium mt-0.5">
                        {data.tenant.premises_address}, {data.tenant.district_name_en} - {data.tenant.pincode}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const renderPharmacistsBlock = (isFullPage = false) => (
    <section id="pharmacists" key="pharmacists_grid" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">{t.pharmacistHeading}</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">{stateProfile.pharmacy_council_name}</p>
        </div>
        {!isFullPage && siteMode === "multi_page" && (
          <button
            type="button"
            onClick={() => navigateAction("registered-pharmacists", "pharmacists")}
            className="text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            All pharmacists ({pharmacistsList.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div
        className={`grid gap-4 ${
          variants.pharmacistLayout === "horizontal-row"
            ? "grid-cols-1 md:grid-cols-2"
            : variants.pharmacistLayout === "compact-badge"
            ? "sm:grid-cols-2 lg:grid-cols-4"
            : "sm:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {pharmacistsList.map((ph) => (
          <article
            key={ph.upspc_reg_no}
            className={`rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 ${
              variants.pharmacistLayout === "horizontal-row"
                ? "flex items-center gap-4"
                : "space-y-3.5"
            }`}
          >
            <div className="flex items-center gap-3.5">
              {renderPharmacistPhoto(
                ph,
                variants.pharmacistLayout === "compact-badge" ? "h-14 w-14" : "h-20 w-20"
              )}
              <div className="min-w-0">
                <h3 className="font-bold text-sm truncate">{ph.full_name}</h3>
                <p className="text-xs text-[var(--ink-muted)]">{ph.qualification}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      ph.is_on_duty
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-black/5 text-[var(--ink-muted)]"
                    }`}
                  >
                    {ph.is_on_duty ? t.onDutyStamp : t.primaryStamp}
                  </span>
                  <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]">
                    {ph.shift_label || "General Shift"}
                  </span>
                </div>
              </div>
            </div>
            <div className={`text-xs space-y-1 ${variants.pharmacistLayout === "horizontal-row" ? "flex-1 border-l border-[var(--border-subtle)] pl-4" : "border-t border-[var(--border-subtle)] pt-2.5"}`}>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Duty Shift</span>
                <span className="font-medium text-right">{ph.shift_timing || data.tenant.operating_hours}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-muted)]">{t.upspcLabel}</span>
                <span className="font-mono font-semibold">{ph.upspc_reg_no}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Council</span>
                <span className="font-medium text-right truncate max-w-[160px]">{stateProfile.pharmacy_council_name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Valid Until</span>
                <span className="font-mono">{formatDateShort(ph.upspc_valid_upto)}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );

  const renderStockBlock = (isFullPage = false) => {
    const itemsToShow = !isFullPage && siteMode === "multi_page" ? filteredCatalog.slice(0, 6) : filteredCatalog;
    return (
      <section id="medicines" key="featured_stock" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">{t.navMedicines}</h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              {t.lastUpdatedLabel}: {formatIstDateTime(data.tenant.last_stock_updated_at)} · {filteredCatalog.length} items
            </p>
          </div>
          {!isFullPage && siteMode === "multi_page" ? (
            <button
              type="button"
              onClick={() => navigateAction("medicines", "medicines")}
              className="text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              Search all {data.catalog.length} medicines <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(["all", "medicine", "medical_device", "surgical_consumable", "nutraceutical"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-[var(--radius-button,9999px)] px-3 py-1 text-xs font-semibold cursor-pointer ${
                    category === cat
                      ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]"
                  }`}
                >
                  {categoryLabels[cat]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] pl-10 pr-4 py-2 text-sm"
            />
          </div>
          {isFullPage && (
            <>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as typeof availability)}
                className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All Availability</option>
                <option value="IN_STOCK">{t.inStock}</option>
                <option value="LOW_STOCK">{t.lowStock}</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold"
              >
                <option value="name">Sort: Name (A–Z)</option>
                <option value="mrp_asc">Sort: MRP Low → High</option>
                <option value="mrp_desc">Sort: MRP High → Low</option>
              </select>
            </>
          )}
        </div>

        {variants.stockLayout === "card-grid" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {itemsToShow.map((item, idx) => (
              <div
                key={`${item.brand_name}-${idx}`}
                className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm">{item.brand_name}</div>
                    <div className="text-[var(--ink-muted)]">{item.generic_salt}</div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold shrink-0 ${
                      item.stock_status === "IN_STOCK"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {item.stock_status === "IN_STOCK" ? t.inStock : t.lowStock}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[var(--ink-muted)] pt-1 border-t border-[var(--border-subtle)]">
                  <span>{item.manufacturer_name}</span>
                  {item.mrp != null && <span className="font-mono font-semibold text-[var(--ink-primary)]">{formatInr(item.mrp)}</span>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                <tr>
                  <th className="p-3 font-semibold">{t.brandCol}</th>
                  <th className="p-3 font-semibold">{t.genericSaltCol}</th>
                  <th className="p-3 font-semibold">{t.mfgCol}</th>
                  <th className="p-3 font-semibold">{t.statusCol}</th>
                  {config.fieldVisibility.showStockQuantity && <th className="p-3 font-semibold text-right">{t.qtyCol}</th>}
                  {isHospital && <th className="p-3 font-semibold text-right">{t.ptrCol}</th>}
                  {isHospital && <th className="p-3 font-semibold text-right">{t.ptcCol}</th>}
                  {(isHospital || config.fieldVisibility.showMrpInRetail) && (
                    <th className="p-3 font-semibold text-right">{t.mrpCol}</th>
                  )}
                  {config.fieldVisibility.showWhatsappCta && data.tenant.whatsapp_number && <th className="p-3" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {itemsToShow.map((item, idx) => (
                  <tr key={`${item.brand_name}-${idx}`}>
                    <td className="p-3 font-semibold">
                      {item.brand_name} <span className="font-normal text-[var(--ink-muted)]">({item.pack_size})</span>
                    </td>
                    <td className="p-3">{item.generic_salt}</td>
                    <td className="p-3 text-[var(--ink-muted)]">{item.manufacturer_name}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          item.stock_status === "IN_STOCK"
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : item.stock_status === "LOW_STOCK"
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#FEE2E2] text-[#B91C1C]"
                        }`}
                      >
                        {item.stock_status === "IN_STOCK" ? t.inStock : item.stock_status === "LOW_STOCK" ? t.lowStock : t.outOfStock}
                      </span>
                    </td>
                    {config.fieldVisibility.showStockQuantity && (
                      <td className="p-3 text-right font-mono">{item.quantity_available ?? "—"}</td>
                    )}
                    {isHospital && (
                      <td className="p-3 text-right font-mono">
                        {item.net_effective_ptr != null ? formatInr(item.net_effective_ptr) : "—"}
                      </td>
                    )}
                    {isHospital && (
                      <td className="p-3 text-right font-mono font-semibold">
                        {item.ptc_price != null ? formatInr(item.ptc_price) : "—"}
                      </td>
                    )}
                    {(isHospital || config.fieldVisibility.showMrpInRetail) && (
                      <td className="p-3 text-right font-mono">{item.mrp != null ? formatInr(item.mrp) : "—"}</td>
                    )}
                    {config.fieldVisibility.showWhatsappCta && data.tenant.whatsapp_number && (
                      <td className="p-3 text-right">
                        <a
                          href={`https://wa.me/${data.tenant.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(
                            `Hi ${shopName}, is ${item.brand_name} available?`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                        >
                          <MessageCircle className="w-3 h-3" /> Ask
                        </a>
                      </td>
                    )}
                  </tr>
                ))}
                {itemsToShow.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-[var(--ink-muted)]">
                      {t.noResults}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  };

  const renderServicesBlock = () => (
    <section
      key="services_highlights"
      className={`grid gap-4 ${
        variants.servicesLayout === "icon-list" ? "grid-cols-1" : "sm:grid-cols-3"
      }`}
    >
      {servicesList.map((srv, idx) => (
        <div
          key={idx}
          className={`rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-1.5 ${
            variants.servicesLayout === "bordered-grid" ? "border-l-4 border-l-[var(--brand-primary)]" : ""
          }`}
        >
          <h3 className="font-bold text-sm">{srv.title}</h3>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{srv.description}</p>
        </div>
      ))}
    </section>
  );

  const renderAboutBlock = () => (
    <section
      id="about"
      key="about_section"
      className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 space-y-4"
    >
      <h2 className="text-xl sm:text-2xl font-bold">About {shopName}</h2>
      <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
        {copyBucket.about ||
          "We are a licensed pharmacy committed to dispensing authentic medicines under the personal supervision of qualified registered pharmacists."}
      </p>
      {servicesList.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          {servicesList.map((s, i) => (
            <div key={i} className="rounded-xl bg-[var(--surface-canvas)] p-3.5 border border-[var(--border-subtle)]">
              <div className="text-xs font-bold">{s.title}</div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">{s.description}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderFaqBlock = () => (
    <section key="faq" className="space-y-3">
      <h2 className="text-xl sm:text-2xl font-bold">{t.faqHeading}</h2>
      <div className={variants.faqLayout === "2-col-grid" ? "grid gap-3 sm:grid-cols-2" : "space-y-2"}>
        {faqList.map((item, idx) => {
          const isOpen = variants.faqLayout === "2-col-grid" || openFaq === idx;
          return (
            <div
              key={idx}
              className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen && variants.faqLayout !== "2-col-grid" ? null : idx)}
                className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left text-sm font-semibold cursor-pointer"
              >
                <span>{item.question}</span>
                {variants.faqLayout !== "2-col-grid" && (
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-xs text-[var(--ink-muted)] leading-relaxed">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );

  const renderContactBlock = () => (
    <section id="contact" key="contact_map" className="space-y-4">
      <h2 className="text-xl sm:text-2xl font-bold">{t.navContact}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-3 text-xs">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">{t.addressLabel}</div>
              <p className="text-[var(--ink-muted)] mt-0.5">
                {data.tenant.premises_address}, {data.tenant.district_name_en}, {stateProfile.state_name} - {data.tenant.pincode}
              </p>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(
                  `${data.tenant.firm_legal_name}, ${data.tenant.premises_address}, ${data.tenant.pincode}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block mt-1.5 font-semibold text-[var(--brand-primary)] hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">{t.hoursLabel}</div>
              <p className="text-[var(--ink-muted)] mt-0.5">{data.tenant.operating_hours}</p>
            </div>
          </div>
        </div>
        <div className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-3 text-xs">
          {data.tenant.whatsapp_number && (
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Phone / WhatsApp</div>
                <a href={`tel:${data.tenant.whatsapp_number}`} className="font-mono text-[var(--brand-primary)] hover:underline mt-0.5 block">
                  {data.tenant.whatsapp_number}
                </a>
              </div>
            </div>
          )}
          {config.fieldVisibility.showEmailInContact && data.tenant.contact_email && (
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Email</div>
                <a href={`mailto:${data.tenant.contact_email}`} className="text-[var(--brand-primary)] hover:underline mt-0.5 block">
                  {data.tenant.contact_email}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  // --- PAGE-SPECIFIC PURPOSE-BUILT COMPONENTS ---

  const renderRegulatoryAuthorityCard = () => (
    <section key="regulatory_authority_card" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Official Verification Ledger</h2>
            <p className="text-xs text-[var(--ink-muted)]">Jurisdiction &amp; live statutory checks</p>
          </div>
        </div>
        <span className="rounded-full px-3 py-1 text-[11px] font-mono font-semibold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]">
          {stateProfile.state_code} · {data.tenant.district_name_en}
        </span>
      </div>
      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] text-xs">
        <dl className="p-5 sm:p-6 space-y-3">
          <div>
            <dt className="text-[var(--ink-muted)]">Drug Control Authority</dt>
            <dd className="font-bold text-sm mt-0.5">{stateProfile.authority_name}</dd>
            <dd className="font-mono text-[11px] text-[var(--ink-muted)] mt-0.5">{stateProfile.circular_reference}</dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">State Pharmacy Council</dt>
            <dd className="font-bold text-sm mt-0.5">{stateProfile.pharmacy_council_name}</dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Legal Entity &amp; Premises</dt>
            <dd className="font-semibold mt-0.5">{data.tenant.firm_legal_name}</dd>
            <dd className="text-[var(--ink-muted)] mt-0.5">{data.tenant.premises_address} - {data.tenant.pincode}</dd>
          </div>
        </dl>
        <div className="p-5 sm:p-6 space-y-3">
          <div className="font-bold text-sm">Live Statutory Verification Checklist</div>
          {[
            { label: "Active Drug Licences Published", ok: data.licences.length > 0, detail: `${data.licences.length} form(s) listed` },
            { label: "Registered Pharmacist Assigned", ok: pharmacistsList.length > 0, detail: data.on_duty_pharmacist?.upspc_reg_no ?? "Pending" },
            { label: "Weekly Stock Attestation", ok: true, detail: formatIstDateTime(data.tenant.last_stock_updated_at) },
            { label: "Expired Batch Quarantine", ok: true, detail: "Active on public catalog" },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 last:border-0 last:pb-0">
              <div className="flex items-center gap-2">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${row.ok ? "text-[#15803D]" : "text-amber-600"}`} />
                <span className="font-medium">{row.label}</span>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)] text-right">{row.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const renderComplianceStandardsGrid = () => (
    <section key="compliance_standards_grid" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Dispensing &amp; Schedule Rules Matrix</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">Mandatory safeguards under Drugs &amp; Cosmetics Rules</p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 text-xs">
        {[
          { code: "SCH H / H1 / X", title: "Prescription Verification", desc: "Schedule drugs dispensed strictly against a valid medical practitioner prescription." },
          { code: "NO EXPIRED", title: "Automated Expiry Quarantine", desc: "Expired batches are automatically quarantined and excluded from public search." },
          { code: "7-DAY CLOCK", title: "Continuous Stock Attestation", desc: `Last attested ${formatIstDateTime(data.tenant.last_stock_updated_at)}.` },
          { code: "COUNTER QR", title: "Public Counter Transparency", desc: "Scan the billing-counter QR code anytime to verify licence & pharmacist." },
        ].map((item) => (
          <div key={item.code} className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5">
            <span className="rounded-md px-2 py-1 text-[10px] font-mono font-bold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)] shrink-0">
              {item.code}
            </span>
            <div>
              <div className="font-bold text-sm">{item.title}</div>
              <p className="text-[var(--ink-muted)] mt-0.5 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderShiftRosterTable = () => (
    <section key="shift_roster_table" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden">
      <div className="p-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Multi-Shift Pharmacist Duty Schedule</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">Shift-wise supervision across operating hours ({data.tenant.operating_hours})</p>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-semibold bg-[#DCFCE7] text-[#15803D]">
          {pharmacistsList.filter((p) => p.is_on_duty).length || 1} Active Shift(s)
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/[0.03] text-[var(--ink-muted)] uppercase text-[10px]">
            <tr>
              <th className="px-4 py-3">Shift</th>
              <th className="px-4 py-3">Timing</th>
              <th className="px-4 py-3">Pharmacist</th>
              <th className="px-4 py-3">Qualification &amp; Reg. No.</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {pharmacistsList.map((ph) => (
              <tr key={`shift-${ph.upspc_reg_no}`}>
                <td className="px-4 py-3 font-semibold">{ph.shift_label || "General Shift"}</td>
                <td className="px-4 py-3 font-mono text-[var(--ink-muted)]">{ph.shift_timing || data.tenant.operating_hours}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {renderPharmacistPhoto(ph, "h-8 w-8")}
                    <span className="font-semibold">{ph.full_name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono">{ph.qualification} · {ph.upspc_reg_no}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${ph.is_on_duty ? "bg-[#DCFCE7] text-[#15803D]" : "bg-black/5 text-[var(--ink-muted)]"}`}>
                    {ph.is_on_duty ? t.onDutyStamp : "Scheduled"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderPharmacistCounselingBanner = () => (
    <section key="pharmacist_counseling_banner" className="rounded-[var(--radius-card,20px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
      <div className="flex items-start gap-4 max-w-xl">
        <div className="h-12 w-12 rounded-2xl bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)] flex items-center justify-center shrink-0">
          <Stethoscope className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold">
            {copyBucket.counselingTitle || "Need Dosage Guidance or Generic Substitution Advice?"}
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {copyBucket.counselingSubtitle ||
              "Speak directly with our on-duty registered pharmacist for prescription clarification, drug-interaction checks, and storage instructions."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {data.tenant.whatsapp_number && (
          <a
            href={`https://wa.me/91${data.tenant.whatsapp_number.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[var(--radius-button,9999px)] px-5 py-2.5 text-xs font-semibold"
            style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
          >
            <MessageCircle className="w-4 h-4" />
            Ask on WhatsApp
          </a>
        )}
        {data.tenant.whatsapp_number && (
          <a
            href={`tel:${data.tenant.whatsapp_number}`}
            className="inline-flex items-center gap-2 rounded-[var(--radius-button,9999px)] border border-[var(--border-subtle)] px-5 py-2.5 text-xs font-semibold"
          >
            <Phone className="w-4 h-4" />
            Call Counter
          </a>
        )}
      </div>
    </section>
  );

  const renderCategoryShowcase = () => {
    const counts = {
      medicine: data.catalog.filter((i) => i.category === "medicine").length,
      medical_device: data.catalog.filter((i) => i.category === "medical_device").length,
      surgical_consumable: data.catalog.filter((i) => i.category === "surgical_consumable").length,
      nutraceutical: data.catalog.filter((i) => i.category === "nutraceutical").length,
    };
    const cards: Array<{ id: ProductCategory; icon: typeof Pill; desc: string }> = [
      { id: "medicine", icon: Pill, desc: "Tablets, syrups, injections & chronic care" },
      { id: "medical_device", icon: HeartPulse, desc: "BP monitors, glucometers, nebulizers" },
      { id: "surgical_consumable", icon: ShieldCheck, desc: "Dressings, syringes, sterile disposables" },
      { id: "nutraceutical", icon: Award, desc: "Vitamins, protein & daily supplements" },
    ];
    return (
      <section key="category_showcase" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const active = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(active ? "all" : c.id)}
              className={`rounded-[var(--radius-card,16px)] border p-4 text-left transition-all cursor-pointer space-y-2 ${
                active ? "border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)] bg-[var(--surface-card)]" : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--brand-primary)]/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="w-5 h-5 text-[var(--brand-primary)]" />
                <span className="font-mono text-xs font-bold text-[var(--ink-muted)]">{counts[c.id]} SKUs</span>
              </div>
              <div className="font-bold text-sm">{categoryLabels[c.id]}</div>
              <p className="text-[11px] text-[var(--ink-muted)]">{c.desc}</p>
            </button>
          );
        })}
      </section>
    );
  };

  const renderStockFreshnessBanner = () => (
    <section key="stock_freshness_banner" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
        <div>
          <div className="font-bold text-sm">Verified Live Inventory · {data.catalog.length} Active Items</div>
          <div className="text-[var(--ink-muted)]">
            Last synced {formatIstDateTime(data.tenant.last_stock_updated_at)}.{" "}
            {copyBucket.stockBannerNote || "Expired batches are automatically hidden."}
          </div>
        </div>
      </div>
      {data.tenant.whatsapp_number && (
        <a
          href={`https://wa.me/91${data.tenant.whatsapp_number.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-[var(--radius-button,9999px)] px-4 py-2 font-semibold"
          style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Check Unlisted Medicine on WhatsApp
        </a>
      )}
    </section>
  );

  const renderPharmacyStatsBar = () => (
    <section key="pharmacy_stats_bar" className="grid gap-3 grid-cols-2 lg:grid-cols-4">
      {[
        { label: "Active Medicines & SKUs", value: String(data.catalog.length) },
        { label: "Registered Pharmacists", value: String(pharmacistsList.length) },
        { label: "Verified Drug Licences", value: String(data.licences.length) },
        { label: "Operating Hours", value: data.tenant.operating_hours },
      ].map((st) => (
        <div key={st.label} className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <div className="text-xl sm:text-2xl font-bold font-mono">{st.value}</div>
          <div className="text-xs text-[var(--ink-muted)] mt-1">{st.label}</div>
        </div>
      ))}
    </section>
  );

  const renderQualityAssuranceSteps = () => {
    const steps = copyBucket.qualitySteps?.length
      ? copyBucket.qualitySteps
      : [
          { title: "Authorized Sourcing", description: "Procured exclusively from licensed pharmaceutical stockists and manufacturers." },
          { title: "Batch & Expiry Check", description: "Every inward batch is logged with GST invoice, batch number, and expiry date." },
          { title: "Cold-Chain Storage", description: "Temperature-sensitive insulins, vaccines, and biologics stored at 2°C–8°C." },
          { title: "Pharmacist Sign-Off", description: "Verified and dispensed under a state-registered pharmacist on duty." },
        ];
    return (
      <section key="quality_assurance_steps" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-xl font-bold">Our {steps.length}-Step Quality &amp; Dispensing Process</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">How every medicine reaches you safely</p>
        </div>
        <ol className="relative grid gap-6 md:grid-cols-4">
          {steps.map((item, idx) => (
            <li key={`${item.title}-${idx}`} className="relative flex md:flex-col gap-3.5 md:gap-2.5">
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="h-8 w-8 rounded-full flex items-center justify-center font-mono text-xs font-bold"
                  style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
                >
                  0{idx + 1}
                </span>
                {idx < steps.length - 1 && (
                  <div className="hidden md:block h-px flex-1 bg-[var(--border-subtle)]" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-sm">{item.title}</h3>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed mt-1">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  };

  const renderOperatingHoursCard = () => (
    <section key="operating_hours_card" className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 grid gap-6 md:grid-cols-2">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold">
          <CalendarClock className="w-4 h-4 text-[var(--brand-primary)]" />
          Store Timings &amp; Shift Coverage
        </div>
        <p className="text-xs text-[var(--ink-muted)]">
          Standard Hours: <span className="font-semibold text-[var(--ink-primary)]">{data.tenant.operating_hours}</span>
        </p>
        <p className="text-xs text-[var(--ink-muted)]">
          Jurisdiction: {stateProfile.authority_name} ({data.tenant.district_name_en})
        </p>
      </div>
      <div className="space-y-2 text-xs">
        <div className="font-bold text-sm">Assigned Pharmacist Shifts</div>
        {pharmacistsList.map((ph) => (
          <div key={`hrs-${ph.upspc_reg_no}`} className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 last:border-0">
            <span className="font-medium">{ph.shift_label || "General Shift"} — {ph.full_name}</span>
            <span className="font-mono text-[var(--ink-muted)]">{ph.shift_timing || data.tenant.operating_hours}</span>
          </div>
        ))}
      </div>
    </section>
  );

  const renderInquiryChannelsGrid = () => (
    <section key="inquiry_channels_grid" className="grid gap-4 sm:grid-cols-3">
      {[
        {
          title: "Prescription Availability",
          desc: "Send your prescription photo on WhatsApp to confirm stock before visiting.",
          cta: data.tenant.whatsapp_number ? "WhatsApp Counter" : "Visit Store",
          href: data.tenant.whatsapp_number ? `https://wa.me/91${data.tenant.whatsapp_number.replace(/\D/g, "")}` : "#contact",
        },
        {
          title: "Telephonic Inquiry",
          desc: "Call our dispensing desk directly for urgent or chronic medicine queries.",
          cta: data.tenant.whatsapp_number ? `Call ${data.tenant.whatsapp_number}` : "Counter Desk",
          href: data.tenant.whatsapp_number ? `tel:${data.tenant.whatsapp_number}` : "#contact",
        },
        {
          title: "Compliance & Feedback",
          desc: "Write to us for billing queries, batch verification, or customer support.",
          cta: data.tenant.contact_email ? "Send Email" : "In-Store Desk",
          href: data.tenant.contact_email ? `mailto:${data.tenant.contact_email}` : "#contact",
        },
      ].map((ch) => (
        <div key={ch.title} className="rounded-[var(--radius-card,16px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-bold text-sm">{ch.title}</h3>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{ch.desc}</p>
          </div>
          <a
            href={ch.href}
            target={ch.href.startsWith("http") ? "_blank" : undefined}
            rel={ch.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            {ch.cta} <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      ))}
    </section>
  );

  const renderSectionById = (id: SectionId) => {
    switch (id) {
      case "announcement_bar":
        return null; // Rendered above header
      case "hero":
        return renderHeroBlock();
      case "license_summary":
        return renderLicencesBlock(siteMode === "single_page");
      case "pharmacists_grid":
        return renderPharmacistsBlock(siteMode === "single_page");
      case "featured_stock":
        return renderStockBlock(siteMode === "single_page");
      case "services_highlights":
        return renderServicesBlock();
      case "about_section":
        return renderAboutBlock();
      case "faq":
        return renderFaqBlock();
      case "contact_map":
        return renderContactBlock();
      case "regulatory_authority_card":
        return renderRegulatoryAuthorityCard();
      case "compliance_standards_grid":
        return renderComplianceStandardsGrid();
      case "shift_roster_table":
        return renderShiftRosterTable();
      case "pharmacist_counseling_banner":
        return renderPharmacistCounselingBanner();
      case "category_showcase":
        return renderCategoryShowcase();
      case "stock_freshness_banner":
        return renderStockFreshnessBanner();
      case "pharmacy_stats_bar":
        return renderPharmacyStatsBar();
      case "quality_assurance_steps":
        return renderQualityAssuranceSteps();
      case "operating_hours_card":
        return renderOperatingHoursCard();
      case "inquiry_channels_grid":
        return renderInquiryChannelsGrid();
    }
  };

  const announcementVisible = sortedSections.find((s) => s.id === "announcement_bar")?.visible;

  return (
    <div
      id="top"
      data-locale={locale}
      style={themeVars}
      className="min-h-dvh bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex flex-col"
    >
      {activePage === "home" && announcementVisible && copyBucket.announcement && (
        <div
          className="px-4 py-2 text-center text-xs font-semibold"
          style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
        >
          {copyBucket.announcement}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3 min-w-0">
            {data.tenant.logo_url ? (
              <img src={data.tenant.logo_url} alt={shopName} className="h-8 w-8 rounded-lg object-cover shrink-0" />
            ) : (
              <RxRegisterLogo className="w-7 h-7 shrink-0" />
            )}
            <span className="font-bold text-sm truncate">{shopName}</span>
          </div>

          <nav className="hidden md:flex items-center gap-4">{navPages.map(renderNavItem)}</nav>

          <div className="flex items-center gap-2 shrink-0">
            {config.fieldVisibility.showPhoneInHeader && data.tenant.whatsapp_number && (
              <a
                href={`tel:${data.tenant.whatsapp_number}`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-[var(--radius-button,9999px)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                {data.tenant.whatsapp_number}
              </a>
            )}
            <div className="hidden sm:inline-flex rounded-full bg-black/5 p-0.5">
              {languageOptions.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLocale(lang.code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    locale === lang.code
                      ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2">
              {navPages.map((p) => (
                <button
                  key={`mob-${p.id}`}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigateAction(p.id, p.id);
                  }}
                  className={`text-left rounded-xl px-3 py-2 text-sm font-semibold cursor-pointer ${
                    activePage === p.id
                      ? "bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]"
                      : "text-[var(--ink-primary)] hover:bg-black/5"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="inline-flex rounded-full bg-black/5 p-0.5">
                {languageOptions.map((lang) => (
                  <button
                    key={`mob-lang-${lang.code}`}
                    type="button"
                    onClick={() => setLocale(lang.code)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      locale === lang.code
                        ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              {config.fieldVisibility.showPhoneInHeader && data.tenant.whatsapp_number && (
                <a
                  href={`tel:${data.tenant.whatsapp_number}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                  {data.tenant.whatsapp_number}
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 space-y-10">
        {activePage === "home" ? (
          sortedSections
            .filter((sec) => {
              if (siteMode === "single_page" && ["license_summary", "pharmacists_grid", "featured_stock"].includes(sec.id)) {
                return true;
              }
              return sec.visible;
            })
            .map((sec) => renderSectionById(sec.id))
        ) : (
          <>
            {/* Dedicated Multi-Page Header Banner */}
            <section className="rounded-[var(--radius-card,20px)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                  <button
                    type="button"
                    onClick={() => navigateAction("home", "top")}
                    className="hover:underline cursor-pointer"
                  >
                    {t.navHome}
                  </button>
                  <span>/</span>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {(config.pages ?? DEFAULT_SITE_CONFIG.pages ?? []).find((p) => p.id === activePage)?.label ?? activePage}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {shopName} —{" "}
                  {activePage === "license-details"
                    ? t.navLicences
                    : activePage === "registered-pharmacists"
                    ? t.navPharmacists
                    : activePage === "medicines"
                    ? t.navMedicines
                    : activePage === "contact"
                    ? t.navContact
                    : (config.pages ?? DEFAULT_SITE_CONFIG.pages ?? []).find((p) => p.id === activePage)?.label ?? "About"}
                </h1>
                <p className="text-sm text-[var(--ink-muted)]">
                  {stateProfile.authority_name} · {data.tenant.district_name_en}, {stateProfile.state_name}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full px-3 py-1 text-xs font-semibold bg-[var(--brand-secondary)] text-[var(--brand-on-secondary)]">
                  {isHospital ? "Hospital Pharmacy" : "Retail Pharmacy"}
                </span>
                {data.on_duty_pharmacist && (
                  <span className="rounded-full px-3 py-1 text-xs font-semibold bg-[#DCFCE7] text-[#15803D]">
                    {t.onDutyStamp}: {data.on_duty_pharmacist.full_name}
                  </span>
                )}
              </div>
            </section>

            {/* All Configured Sections for This Sub-Page */}
            {(() => {
              const defaultSub = DEFAULT_SITE_CONFIG.pages?.find((p) => p.id === activePage)?.sections;
              const customSub = config.pages?.find((p) => p.id === activePage)?.sections;
              const pageSections = [...(customSub?.length ? customSub : defaultSub ?? [])]
                .sort((a, b) => a.order - b.order)
                .filter((s) => s.visible);

              return pageSections.map((sec) => {
                if (sec.id === "license_summary") return renderLicencesBlock(activePage === "license-details");
                if (sec.id === "pharmacists_grid") return renderPharmacistsBlock(activePage === "registered-pharmacists");
                if (sec.id === "featured_stock") return renderStockBlock(activePage === "medicines");
                return renderSectionById(sec.id);
              });
            })()}
          </>
        )}
      </main>

      {/* Regulatory Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface-card)] py-8 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <div>
            © {new Date().getFullYear()} {data.tenant.firm_legal_name} · {stateProfile.authority_name}
            {copyBucket.footerNote ? ` · ${copyBucket.footerNote}` : ""}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono">{t.helplineNote}</span>
            {!isPreview && (
              <Link
                href={`/contact?report=${encodeURIComponent(data.tenant.slug)}`}
                className="underline hover:text-[var(--ink-primary)]"
              >
                Report Misuse / Takedown
              </Link>
            )}
          </div>
        </div>
        {!isPreview && (config.fieldVisibility.showFooterDisclaimer ?? true) && (
          <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-2 text-[11px] text-[var(--ink-muted)]">
            {isHospital ? t.hospitalDisclaimer : t.retailPrivacyNote}
          </div>
        )}
      </footer>
    </div>
  );
}
