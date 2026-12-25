"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ExternalLink,
  FileText,
  GripVertical,
  Languages,
  Layers,
  LayoutTemplate,
  Lock,
  Monitor,
  Palette,
  Save,
  Smartphone,
  Tablet,
  Type,
  Upload,
} from "lucide-react";
import { StorefrontRenderer } from "@/components/StorefrontRenderer";
import { DEFAULT_SITE_CONFIG, THEME_PRESETS, getContrastForeground, getContrastRatio } from "@/lib/themes";
import { getStateProfile } from "@/lib/states";
import type {
  HeroVariant,
  Locale,
  PublicStorefrontPayload,
  SectionId,
  SiteConfig,
  SiteSectionConfig,
  StorefrontPageId,
} from "@/lib/types";

type StudioTool = "templates" | "pages" | "sections" | "content" | "design";

const HERO_VARIANTS: Array<{ id: HeroVariant; label: string }> = [
  { id: "centered-search", label: "Centered Editorial" },
  { id: "split-summary", label: "Split + Pharmacist Card" },
  { id: "hospital-banner", label: "Institutional Banner" },
  { id: "compact-mobile", label: "Compact QR Mobile" },
];

const SECTION_LABELS: Record<SectionId, string> = {
  announcement_bar: "Announcement Bar",
  hero: "Hero & CTA",
  license_summary: "Drug Licences (Form 20/21)",
  pharmacists_grid: "Registered Pharmacists",
  featured_stock: "Live Medicine Stock",
  services_highlights: "Services & Highlights",
  about_section: "About Pharmacy",
  faq: "FAQs Accordion",
  contact_map: "Contact & Premises",
  regulatory_authority_card: "State Regulatory Authority",
  compliance_standards_grid: "Dispensing & Storage Standards",
  shift_roster_table: "Multi-Shift Duty Roster",
  pharmacist_counseling_banner: "Ask Our Pharmacist CTA",
  category_showcase: "4-Category Directory",
  stock_freshness_banner: "Weekly Stock Attestation",
  pharmacy_stats_bar: "Pharmacy Trust Metrics",
  quality_assurance_steps: "4-Step Quality Process",
  operating_hours_card: "Store Timings & Shift Coverage",
  inquiry_channels_grid: "Direct Inquiry Channels",
};

export default function WebsiteBuilderStudioPage() {
  const [tool, setTool] = useState<StudioTool>("templates");
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [storefront, setStorefront] = useState<PublicStorefrontPayload | null>(null);
  const [previewPage, setPreviewPage] = useState<StorefrontPageId>("home");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");
  const [previewLocale, setPreviewLocale] = useState<Locale>("en");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/builder", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.siteConfig) {
          setConfig({
            ...DEFAULT_SITE_CONFIG,
            ...data.siteConfig,
            componentVariants: {
              ...DEFAULT_SITE_CONFIG.componentVariants,
              ...(data.siteConfig.componentVariants || {}),
            },
            customCopy: {
              ...DEFAULT_SITE_CONFIG.customCopy,
              ...(data.siteConfig.customCopy || {}),
              en: {
                ...DEFAULT_SITE_CONFIG.customCopy.en,
                ...(data.siteConfig.customCopy?.en || {}),
              },
            },
          });
        }
        if (data?.storefront) setStorefront(data.storefront);
      })
      .finally(() => setLoading(false));
  }, []);

  const stateProfile = useMemo(
    () => getStateProfile(storefront?.tenant?.state_code),
    [storefront?.tenant?.state_code]
  );

  const applyThemePreset = (themeId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === themeId);
    if (!preset) return;
    setConfig((prev) => ({
      ...prev,
      themeId: preset.id,
      colorMode: preset.colorMode,
      heroVariant: preset.defaultHeroVariant,
      palette: {
        primary: preset.palette.primary,
        secondary: preset.palette.secondary,
        accent: preset.palette.accent,
      },
      typography: {
        headingFont: preset.typography.headingFont,
        bodyFont: preset.typography.bodyFont,
      },
      radii: preset.radii,
    }));
  };

  const pagesList = useMemo(() => {
    const defaultPages = DEFAULT_SITE_CONFIG.pages ?? [];
    const current = config.pages ?? defaultPages;
    return defaultPages.map((dp) => {
      const found = current.find((cp) => cp.id === dp.id);
      return found
        ? { ...dp, ...found, sections: found.sections?.length ? found.sections : dp.sections }
        : dp;
    });
  }, [config.pages]);

  const getActiveSections = (): SiteSectionConfig[] => {
    if ((config.siteMode ?? "multi_page") === "single_page" || previewPage === "home") {
      return config.sections;
    }
    const pageCfg = pagesList.find((p) => p.id === previewPage);
    return pageCfg?.sections?.length ? pageCfg.sections : DEFAULT_SITE_CONFIG.sections;
  };

  const updateActiveSections = (updater: (secs: SiteSectionConfig[]) => SiteSectionConfig[]) => {
    if ((config.siteMode ?? "multi_page") === "single_page" || previewPage === "home") {
      setConfig((prev) => ({ ...prev, sections: updater(prev.sections) }));
      return;
    }
    setConfig((prev) => ({
      ...prev,
      pages: pagesList.map((p) =>
        p.id === previewPage
          ? { ...p, sections: updater(p.sections?.length ? p.sections : DEFAULT_SITE_CONFIG.sections) }
          : p
      ),
    }));
  };

  const toggleSection = (id: SectionId) => {
    if (
      config.siteMode === "single_page" &&
      (id === "license_summary" || id === "pharmacists_grid" || id === "featured_stock")
    ) {
      return;
    }
    updateActiveSections((secs) =>
      secs.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    );
  };

  const reorderSections = (fromIdx: number, toIdx: number) => {
    updateActiveSections((secs) => {
      const sorted = [...secs].sort((a, b) => a.order - b.order);
      if (toIdx < 0 || toIdx >= sorted.length || fromIdx === toIdx) return secs;
      const [item] = sorted.splice(fromIdx, 1);
      sorted.splice(toIdx, 0, item);
      return sorted.map((s, idx) => ({ ...s, order: idx }));
    });
  };

  const handleSiteModeChange = (mode: "single_page" | "multi_page") => {
    setConfig((prev) => ({
      ...prev,
      siteMode: mode,
      pages: pagesList,
      sections: prev.sections.map((s) => {
        if (mode === "single_page" && ["license_summary", "pharmacists_grid", "featured_stock"].includes(s.id)) {
          return { ...s, visible: true };
        }
        return s;
      }),
    }));
    if (mode === "single_page") setPreviewPage("home");
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/builder/logo", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { error?: string; logoUrl?: string };
      if (!res.ok || !json.logoUrl) {
        setStatusMsg(json.error || "Logo upload failed.");
      } else {
        setStorefront((prev) =>
          prev ? { ...prev, tenant: { ...prev.tenant, logo_url: json.logoUrl! } } : prev
        );
        setStatusMsg("Shop logo updated!");
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleAutoTranslate = async () => {
    const en = config.customCopy.en ?? {};
    const texts = [
      en.heroTitle || "Licensed Pharmacy & Live Medicine Stock",
      en.heroSubtitle || "Verify our drug licences, registered pharmacists, and live medicine stock.",
      en.ctaLabel || "Check Medicine Stock",
      en.about || "Licensed pharmacy committed to authentic medicines.",
      en.counselingTitle || "Need Dosage Guidance or Generic Substitution Advice?",
      en.stockBannerNote || "Expired batches are automatically quarantined and hidden.",
    ];
    setTranslating(true);
    setStatusMsg(null);
    try {
      const hiRes = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts, source: "en", target: "hi" }),
      }).then((r) => r.json());

      const hasDistinctNative =
        stateProfile.native_language_code !== "hi" &&
        stateProfile.native_language_code !== "en";

      let nat: string[] | undefined;
      if (hasDistinctNative) {
        const natRes = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            texts,
            source: "en",
            target: stateProfile.native_language_code,
          }),
        }).then((r) => r.json());
        nat = natRes.translations;
      }

      setConfig((prev) => ({
        ...prev,
        customCopy: {
          ...prev.customCopy,
          hi: {
            ...prev.customCopy.hi,
            heroTitle: hiRes.translations?.[0],
            heroSubtitle: hiRes.translations?.[1],
            ctaLabel: hiRes.translations?.[2],
            about: hiRes.translations?.[3],
            counselingTitle: hiRes.translations?.[4],
            stockBannerNote: hiRes.translations?.[5],
          },
          ...(hasDistinctNative && nat
            ? {
                native: {
                  ...prev.customCopy.native,
                  heroTitle: nat[0],
                  heroSubtitle: nat[1],
                  ctaLabel: nat[2],
                  about: nat[3],
                  counselingTitle: nat[4],
                  stockBannerNote: nat[5],
                },
              }
            : {}),
        },
      }));
      setStatusMsg(
        hasDistinctNative
          ? `Auto-translated to Hindi and ${stateProfile.native_language_name}!`
          : "Auto-translated to Hindi (state language is Hindi, so no duplicate language added)."
      );
    } finally {
      setTranslating(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteConfig: config }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setStatusMsg(j.error || "Could not publish changes.");
      } else {
        setStatusMsg("Published! Your live pharmacy website is updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  const sortedSections = useMemo(() => {
    const active = getActiveSections();
    const existingIds = new Set(active.map((s) => s.id));
    const missing = (Object.keys(SECTION_LABELS) as SectionId[])
      .filter((id) => !existingIds.has(id))
      .map((id, i) => ({ id, visible: false, order: active.length + i }));
    return [...active, ...missing].sort((a, b) => a.order - b.order);
  }, [config.sections, config.siteMode, pagesList, previewPage]);

  const enCopy = config.customCopy.en ?? {};
  const variants = config.componentVariants ?? DEFAULT_SITE_CONFIG.componentVariants!;

  return (
    <div className="min-h-dvh bg-[#F3F4F6] text-[#17191C] flex flex-col">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#E5E7EB] bg-white px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold hover:bg-[#F9FAFB]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <span className="text-xs font-bold truncate hidden sm:inline">
            {storefront?.tenant?.display_name_en || "Website Builder Studio"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Preview page"
            value={previewPage}
            onChange={(e) => setPreviewPage(e.target.value as StorefrontPageId)}
            className="rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold"
          >
            {pagesList.map((p) => (
              <option key={p.id} value={p.id}>
                Page: {p.label}
              </option>
            ))}
          </select>

          <div className="hidden md:inline-flex rounded-full bg-[#F1F5F9] p-0.5">
            {(
              [
                { id: "desktop", icon: Monitor },
                { id: "tablet", icon: Tablet },
                { id: "mobile", icon: Smartphone },
              ] as const
            ).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setPreviewDevice(d.id)}
                  className={`rounded-full p-1.5 cursor-pointer ${
                    previewDevice === d.id ? "bg-[#17191C] text-white" : "text-[#64748B]"
                  }`}
                  aria-label={d.id}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <select
            aria-label="Preview language"
            value={previewLocale}
            onChange={(e) => setPreviewLocale(e.target.value as Locale)}
            className="rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold"
          >
            <option value="en">EN</option>
            <option value="hi">हिंदी</option>
            {stateProfile.native_language_code !== "hi" && (
              <option value={stateProfile.native_language_code}>
                {stateProfile.native_language_name}
              </option>
            )}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {storefront?.tenant?.slug && (
            <Link
              href={`/${storefront.tenant.slug}`}
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold hover:bg-[#F9FAFB]"
            >
              Live <ExternalLink className="w-3 h-3" />
            </Link>
          )}
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#17191C] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Publishing..." : "Publish"}
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className="bg-[#DCFCE7] border-b border-[#15803D]/20 px-4 py-2 text-center text-xs font-semibold text-[#15803D]">
          {statusMsg}
        </div>
      )}

      {/* Mobile/Tablet Edit vs Preview Toggle */}
      <div className="lg:hidden flex items-center justify-center gap-2 border-b border-[#E5E7EB] bg-white px-4 py-2">
        <button
          type="button"
          onClick={() => setMobilePane("editor")}
          className={`flex-1 rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
            mobilePane === "editor" ? "bg-[#17191C] text-white" : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          Customize &amp; Blocks
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`flex-1 rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
            mobilePane === "preview" ? "bg-[#17191C] text-white" : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* Studio Body */}
      <div className="flex-1 flex min-h-0">
        {/* Left Tool Rail */}
        <aside className={`w-16 sm:w-[74px] border-r border-[#E5E7EB] bg-white py-3 flex-col items-center gap-2 shrink-0 ${mobilePane === "editor" ? "flex" : "hidden lg:flex"}`}>
          {(
            [
              { id: "templates", label: "Templates", icon: LayoutTemplate },
              { id: "pages", label: "Pages", icon: FileText },
              { id: "sections", label: "Blocks", icon: Layers },
              { id: "content", label: "Content", icon: Type },
              { id: "design", label: "Design", icon: Palette },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className={`w-14 py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer ${
                  active ? "bg-[#17191C] text-white" : "text-[#64748B] hover:bg-[#F1F5F9]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Inspector Drawer */}
        <aside className={`flex-1 lg:flex-none lg:w-96 border-r border-[#E5E7EB] bg-white overflow-y-auto p-4 space-y-5 shrink-0 ${mobilePane === "editor" ? "block" : "hidden lg:block"}`}>
          {tool === "templates" && (
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-bold">Pre-Designed Templates</h2>
                <p className="text-[11px] text-[#64748B]">
                  Pick a complete layout &amp; palette. Mandatory compliance blocks stay active.
                </p>
              </div>
              <div className="grid gap-3">
                {THEME_PRESETS.map((preset) => {
                  const active = config.themeId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyThemePreset(preset.id)}
                      className={`rounded-2xl border p-3 text-left transition-all cursor-pointer space-y-2.5 ${
                        active ? "border-[#17191C] ring-1 ring-[#17191C]" : "border-[#E5E7EB] hover:border-[#94A3B8]"
                      }`}
                    >
                      <div
                        className="h-20 rounded-xl p-2.5 flex flex-col justify-between border border-black/5"
                        style={{ backgroundColor: preset.palette.canvas }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="h-2 w-14 rounded-full" style={{ backgroundColor: preset.palette.primary }} />
                          <span className="h-2 w-8 rounded-full" style={{ backgroundColor: preset.palette.accent }} />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="h-7 rounded-md" style={{ backgroundColor: preset.palette.card }} />
                          <div className="h-7 rounded-md" style={{ backgroundColor: preset.palette.card }} />
                          <div className="h-7 rounded-md" style={{ backgroundColor: preset.palette.secondary }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold">{preset.name}</div>
                          <div className="text-[11px] text-[#64748B]">{preset.subtitle}</div>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#17191C] shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tool === "pages" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold">Site Structure &amp; Pages</h2>
                <p className="text-[11px] text-[#64748B]">
                  Single-Page puts all sections on /. Multi-Page gives clean dedicated routes.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "multi_page", label: "Multi-Page Site", desc: "Dedicated sub-pages" },
                    { id: "single_page", label: "Single-Page Site", desc: "All blocks on Home" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSiteModeChange(m.id)}
                    className={`rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                      (config.siteMode ?? "multi_page") === m.id
                        ? "border-[#17191C] bg-[#F8FAFC]"
                        : "border-[#E5E7EB]"
                    }`}
                  >
                    <div className="font-bold">{m.label}</div>
                    <div className="text-[10px] text-[#64748B]">{m.desc}</div>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {pagesList.map((p, idx) => (
                  <div key={p.id} className="rounded-xl border border-[#E5E7EB] p-2.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 font-semibold">
                        <input
                          type="checkbox"
                          checked={p.enabled || Boolean(p.lockedByLaw)}
                          disabled={Boolean(p.lockedByLaw)}
                          onChange={() =>
                            setConfig((prev) => ({
                              ...prev,
                              pages: pagesList.map((x, i) =>
                                i === idx ? { ...x, enabled: !x.enabled } : x
                              ),
                            }))
                          }
                        />
                        {p.id}
                      </label>
                      {p.lockedByLaw && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                          <Lock className="w-2.5 h-2.5" /> Law
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={p.label}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          pages: pagesList.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tool === "sections" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-bold">Drag &amp; Drop Layout Blocks</h2>
                <p className="text-[11px] text-[#64748B]">
                  {(config.siteMode ?? "multi_page") === "multi_page"
                    ? "Pick any page and drag blocks to customize its full multi-section layout."
                    : "Drag blocks to set their exact position on your Single-Page site."}
                </p>
              </div>
              {(config.siteMode ?? "multi_page") === "multi_page" && (
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#475569]">Editing Page</label>
                  <select
                    value={previewPage}
                    onChange={(e) => setPreviewPage(e.target.value as StorefrontPageId)}
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-semibold"
                  >
                    {pagesList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} ({p.id === "home" ? "/" : `/${p.id}`})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="space-y-2">
                {sortedSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) reorderSections(dragIndex, idx);
                      setDragIndex(null);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs bg-white cursor-grab active:cursor-grabbing ${
                      dragIndex === idx ? "border-[#17191C] opacity-60" : "border-[#E5E7EB]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <input
                        type="checkbox"
                        checked={sec.visible}
                        onChange={() => toggleSection(sec.id)}
                        className="cursor-pointer"
                      />
                      <span className="font-medium">{SECTION_LABELS[sec.id]}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => reorderSections(idx, idx - 1)} className="p-1 hover:bg-[#F1F5F9] rounded cursor-pointer">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => reorderSections(idx, idx + 1)} className="p-1 hover:bg-[#F1F5F9] rounded cursor-pointer">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Per-Component Layout Variants */}
              <div className="border-t border-[#E5E7EB] pt-4 space-y-3 text-xs">
                <h3 className="font-bold text-xs">Component Style Options</h3>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Hero Style</label>
                  <select
                    value={config.heroVariant}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, heroVariant: e.target.value as HeroVariant }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  >
                    {HERO_VARIANTS.map((h) => (
                      <option key={h.id} value={h.id}>{h.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Licence Block Style</label>
                  <select
                    value={variants.licenceLayout}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        componentVariants: { ...variants, licenceLayout: e.target.value as typeof variants.licenceLayout },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  >
                    <option value="cards-2col">2-Column Full Cards</option>
                    <option value="compact-strip">Compact Summary Strip</option>
                    <option value="detailed-list">Stacked Detailed List</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Pharmacist Photo Card Style</label>
                  <select
                    value={variants.pharmacistLayout}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        componentVariants: { ...variants, pharmacistLayout: e.target.value as typeof variants.pharmacistLayout },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  >
                    <option value="portrait-cards">Portrait Photo Cards (3-Col)</option>
                    <option value="horizontal-row">Horizontal Split Cards (2-Col)</option>
                    <option value="compact-badge">Compact Badge Grid (4-Col)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Medicine Stock Layout</label>
                  <select
                    value={variants.stockLayout}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        componentVariants: { ...variants, stockLayout: e.target.value as typeof variants.stockLayout },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  >
                    <option value="full-table">Full Compliance Table</option>
                    <option value="card-grid">Visual Card Grid</option>
                    <option value="compact-list">Compact List</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Services &amp; FAQ Style</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={variants.servicesLayout}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          componentVariants: { ...variants, servicesLayout: e.target.value as typeof variants.servicesLayout },
                        }))
                      }
                      className="rounded-xl border border-[#E5E7EB] px-2.5 py-2"
                    >
                      <option value="3-col-cards">Services: 3-Col</option>
                      <option value="bordered-grid">Services: Accent</option>
                      <option value="icon-list">Services: List</option>
                    </select>
                    <select
                      value={variants.faqLayout}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          componentVariants: { ...variants, faqLayout: e.target.value as typeof variants.faqLayout },
                        }))
                      }
                      className="rounded-xl border border-[#E5E7EB] px-2.5 py-2"
                    >
                      <option value="accordion">FAQ: Accordion</option>
                      <option value="2-col-grid">FAQ: 2-Col Grid</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tool === "content" && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Text &amp; 3-Language Copy</h2>
                <button
                  type="button"
                  onClick={handleAutoTranslate}
                  disabled={translating}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-3 py-1 text-[11px] font-semibold cursor-pointer hover:bg-[#E2E8F0]"
                >
                  <Languages className="w-3.5 h-3.5" />
                  {translating ? "Translating..." : "Auto-Translate"}
                </button>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#475569]">Hero Headline (EN)</label>
                <input
                  type="text"
                  value={enCopy.heroTitle || ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      customCopy: {
                        ...prev.customCopy,
                        en: { ...prev.customCopy.en, heroTitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#475569]">Hero Subtitle (EN)</label>
                <textarea
                  rows={2}
                  value={enCopy.heroSubtitle || ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      customCopy: {
                        ...prev.customCopy,
                        en: { ...prev.customCopy.en, heroSubtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#475569]">Primary CTA Button</label>
                <input
                  type="text"
                  value={enCopy.ctaLabel || ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      customCopy: {
                        ...prev.customCopy,
                        en: { ...prev.customCopy.en, ctaLabel: e.target.value },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#475569]">Announcement Banner</label>
                <input
                  type="text"
                  value={enCopy.announcement || ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      customCopy: {
                        ...prev.customCopy,
                        en: { ...prev.customCopy.en, announcement: e.target.value },
                      },
                    }))
                  }
                  placeholder="e.g. Open 24x7 · Free Home Delivery within 3km"
                  className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#475569]">About Pharmacy</label>
                <textarea
                  rows={3}
                  value={enCopy.about || ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      customCopy: {
                        ...prev.customCopy,
                        en: { ...prev.customCopy.en, about: e.target.value },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                />
              </div>

              <div className="border-t border-[#E5E7EB] pt-3 space-y-2.5">
                <div className="font-bold text-[#17191C]">Sub-Page &amp; Footer Copy</div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Pharmacist Counseling Title</label>
                  <input
                    type="text"
                    value={enCopy.counselingTitle || ""}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: { ...prev.customCopy.en, counselingTitle: e.target.value },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Pharmacist Counseling Subtitle</label>
                  <textarea
                    rows={2}
                    value={enCopy.counselingSubtitle || ""}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: { ...prev.customCopy.en, counselingSubtitle: e.target.value },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Stock Freshness Banner Note</label>
                  <input
                    type="text"
                    value={enCopy.stockBannerNote || ""}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: { ...prev.customCopy.en, stockBannerNote: e.target.value },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Custom Footer Note</label>
                  <input
                    type="text"
                    value={enCopy.footerNote || ""}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: { ...prev.customCopy.en, footerNote: e.target.value },
                        },
                      }))
                    }
                    placeholder="e.g. Free home delivery within 3km"
                    className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2"
                  />
                </div>
              </div>

              {/* Editable Services List */}
              <div className="border-t border-[#E5E7EB] pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#17191C]">Services ({(enCopy.services ?? []).length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: {
                            ...prev.customCopy.en,
                            services: [
                              ...(prev.customCopy.en?.services ?? []),
                              { title: "New Service", description: "Describe your pharmacy service." },
                            ],
                          },
                        },
                      }))
                    }
                    className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
                {(enCopy.services ?? []).map((srv, i) => (
                  <div key={`srv-edit-${i}`} className="rounded-xl border border-[#E5E7EB] p-2.5 space-y-1.5 bg-[#F9FAFB]">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => {
                          const next = [...(enCopy.services ?? [])];
                          next[i] = { ...next[i], title: e.target.value };
                          setConfig((prev) => ({
                            ...prev,
                            customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, services: next } },
                          }));
                        }}
                        className="flex-1 rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (enCopy.services ?? []).filter((_, idx) => idx !== i);
                          setConfig((prev) => ({
                            ...prev,
                            customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, services: next } },
                          }));
                        }}
                        className="text-[11px] text-rose-600 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => {
                        const next = [...(enCopy.services ?? [])];
                        next[i] = { ...next[i], description: e.target.value };
                        setConfig((prev) => ({
                          ...prev,
                          customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, services: next } },
                        }));
                      }}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1"
                    />
                  </div>
                ))}
              </div>

              {/* Editable FAQs List */}
              <div className="border-t border-[#E5E7EB] pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#17191C]">FAQs ({(enCopy.faqItems ?? []).length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        customCopy: {
                          ...prev.customCopy,
                          en: {
                            ...prev.customCopy.en,
                            faqItems: [
                              ...(prev.customCopy.en?.faqItems ?? []),
                              { question: "New Question?", answer: "Write your answer here." },
                            ],
                          },
                        },
                      }))
                    }
                    className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
                {(enCopy.faqItems ?? []).map((fq, i) => (
                  <div key={`faq-edit-${i}`} className="rounded-xl border border-[#E5E7EB] p-2.5 space-y-1.5 bg-[#F9FAFB]">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={fq.question}
                        onChange={(e) => {
                          const next = [...(enCopy.faqItems ?? [])];
                          next[i] = { ...next[i], question: e.target.value };
                          setConfig((prev) => ({
                            ...prev,
                            customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, faqItems: next } },
                          }));
                        }}
                        className="flex-1 rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (enCopy.faqItems ?? []).filter((_, idx) => idx !== i);
                          setConfig((prev) => ({
                            ...prev,
                            customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, faqItems: next } },
                          }));
                        }}
                        className="text-[11px] text-rose-600 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={fq.answer}
                      onChange={(e) => {
                        const next = [...(enCopy.faqItems ?? [])];
                        next[i] = { ...next[i], answer: e.target.value };
                        setConfig((prev) => ({
                          ...prev,
                          customCopy: { ...prev.customCopy, en: { ...prev.customCopy.en, faqItems: next } },
                        }));
                      }}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tool === "design" && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold">Brand Logo, Colors &amp; Fields</h2>

              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] p-3 cursor-pointer hover:bg-[#F8FAFC] font-semibold">
                <Upload className="w-4 h-4" />
                {uploadingLogo ? "Uploading Logo..." : "Upload Shop Logo (PNG/SVG)"}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              <p className="text-[11px] text-[#64748B]">
                Upload only logos or images you own or hold a valid commercial licence for.
              </p>

              <div className="grid grid-cols-3 gap-2">
                {(["primary", "secondary", "accent"] as const).map((key) => (
                  <label key={key} className="space-y-1 block">
                    <span className="capitalize font-semibold text-[#475569]">{key}</span>
                    <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] p-1">
                      <input
                        type="color"
                        value={config.palette[key]}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            palette: { ...prev.palette, [key]: e.target.value },
                          }))
                        }
                        className="h-6 w-6 border-0 bg-transparent cursor-pointer"
                      />
                      <span className="font-mono text-[10px]">{config.palette[key]}</span>
                    </div>
                  </label>
                ))}
              </div>

              {(() => {
                const ratio = getContrastRatio(
                  config.palette.primary,
                  getContrastForeground(config.palette.primary)
                );
                const pass = ratio >= 4.5;
                return (
                  <div
                    className={`rounded-xl px-3 py-2 text-[11px] flex items-center justify-between border ${
                      pass
                        ? "bg-[#DCFCE7]/60 border-[#15803D]/20 text-[#15803D]"
                        : "bg-[#FEF3C7] border-[#B45309]/30 text-[#B45309]"
                    }`}
                  >
                    <span className="font-semibold">
                      WCAG 2.1 AA Contrast: {ratio}:1 ({pass ? "Pass" : "Low contrast"})
                    </span>
                    {!pass && <span>Pick darker/lighter shade</span>}
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-2 border-t border-[#E5E7EB] pt-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Heading Font</label>
                  <select
                    value={config.typography.headingFont}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        typography: { ...prev.typography, headingFont: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-2.5 py-1.5"
                  >
                    <option value="Source Serif 4">Source Serif 4</option>
                    <option value="Inter">Inter</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    <option value="Merriweather">Merriweather</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#475569]">Corner Style</label>
                  <select
                    value={config.radii?.card ?? "20px"}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        radii: { card: e.target.value, button: e.target.value === "8px" ? "8px" : "9999px" },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5E7EB] px-2.5 py-1.5"
                  >
                    <option value="20px">Soft Rounded</option>
                    <option value="12px">Crisp Modern</option>
                    <option value="8px">Sharp Clinical</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#E5E7EB] pt-3">
                <div className="font-semibold text-[#475569]">Field Visibility</div>
                {(
                  [
                    { key: "showPhoneInHeader", label: "Show phone in top header" },
                    { key: "showEmailInContact", label: "Show email in contact" },
                    { key: "showWhatsappCta", label: "Show WhatsApp Ask button on stock" },
                    { key: "showStockQuantity", label: "Show exact stock quantity" },
                    { key: "showMrpInRetail", label: "Show MRP column (Retail mode)" },
                    { key: "showOperatingHours", label: "Show operating hours" },
                    { key: "showGoogleMapsLink", label: "Show Google Maps directions" },
                    { key: "showShiftSchedule", label: "Show shift timing on pharmacist cards" },
                    { key: "showFooterDisclaimer", label: "Show regulatory footer disclaimer" },
                  ] as const
                ).map((f) => (
                  <label key={f.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.fieldVisibility[f.key] ?? true}
                      onChange={() =>
                        setConfig((prev) => ({
                          ...prev,
                          fieldVisibility: {
                            ...prev.fieldVisibility,
                            [f.key]: !(prev.fieldVisibility[f.key] ?? true),
                          },
                        }))
                      }
                    />
                    {f.label}
                  </label>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Live Rendered Website Preview Pane */}
        <main className={`flex-1 overflow-y-auto p-3 sm:p-6 bg-[#E5E7EB]/60 ${mobilePane === "preview" ? "block" : "hidden lg:block"}`}>
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-[#64748B]">
              Loading your live pharmacy studio…
            </div>
          ) : !storefront ? (
            <div className="max-w-md mx-auto mt-16 rounded-2xl bg-white p-8 text-center space-y-3 border border-[#E5E7EB]">
              <h2 className="text-lg font-bold">Complete Pharmacy Onboarding First</h2>
              <p className="text-xs text-[#64748B]">
                Register your Drug Licence and Pharmacist details so your real website preview loads here (zero fake data).
              </p>
              <Link href="/onboarding" className="btn-primary inline-flex px-5 py-2 text-xs">
                Go to Onboarding
              </Link>
            </div>
          ) : (
            <div
              className={`mx-auto rounded-2xl overflow-hidden shadow-xl border border-[#CBD5E1] transition-all bg-white ${
                previewDevice === "mobile"
                  ? "max-w-[390px]"
                  : previewDevice === "tablet"
                  ? "max-w-[768px]"
                  : "max-w-full"
              }`}
            >
              <StorefrontRenderer
                data={storefront}
                siteConfigOverride={config}
                activePage={previewPage}
                onNavigatePage={setPreviewPage}
                localeOverride={previewLocale}
                onLocaleChange={setPreviewLocale}
                isPreview
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
