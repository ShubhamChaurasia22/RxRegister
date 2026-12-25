import type { SiteConfig } from "./types";

export interface ThemePresetDefinition {
  id: string;
  name: string;
  subtitle: string;
  source: string;
  colorMode: "light" | "dark";
  palette: {
    primary: string;
    onPrimary: string;
    secondary: string;
    onSecondary: string;
    accent: string;
    canvas: string;
    card: string;
    ink: string;
    muted: string;
    border: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  radii: {
    card: string;
    button: string;
  };
  defaultHeroVariant: SiteConfig["heroVariant"];
}

export const THEME_PRESETS: ThemePresetDefinition[] = [
  {
    id: "clinical-trust-green",
    name: "Clinical Trust Green",
    subtitle: "Classic pharmacy green & crisp white cards (Balaji Pharmacy style)",
    source: "Clinical Baseline",
    colorMode: "light",
    palette: {
      primary: "#0B7A4B",
      onPrimary: "#FFFFFF",
      secondary: "#E6F4EE",
      onSecondary: "#064E3B",
      accent: "#10B981",
      canvas: "#F7FAF8",
      card: "#FFFFFF",
      ink: "#0F172A",
      muted: "#475569",
      border: "#D1E7DD",
    },
    typography: { headingFont: "Baloo 2", bodyFont: "Mukta" },
    radii: { card: "16px", button: "10px" },
    defaultHeroVariant: "split-summary",
  },
  {
    id: "refero-seed-botanical",
    name: "Botanical Pharmacy (Seed)",
    subtitle: "Deep botanical green ink on warm ivory & organic cream surfaces",
    source: "Refero theme-2.md",
    colorMode: "light",
    palette: {
      primary: "#1C3A13",
      onPrimary: "#FFFFFF",
      secondary: "#F6F7EF",
      onSecondary: "#1C3A13",
      accent: "#2E6F40",
      canvas: "#FCFCF7",
      card: "#FFFFFF",
      ink: "#1C3A13",
      muted: "#4A5D44",
      border: "#E2E5D5",
    },
    typography: { headingFont: "Plus Jakarta Sans", bodyFont: "Inter" },
    radii: { card: "16px", button: "9999px" },
    defaultHeroVariant: "centered-search",
  },
  {
    id: "refero-gentler-coral",
    name: "Bold Coral & Rose (Gentler)",
    subtitle: "High-contrast dark editorial canvas with vibrant coral & rose accents",
    source: "Refero theme-1.md",
    colorMode: "dark",
    palette: {
      primary: "#FD6217",
      onPrimary: "#FFFFFF",
      secondary: "#27272A",
      onSecondary: "#FFFFFF",
      accent: "#E93F70",
      canvas: "#09090B",
      card: "#18181B",
      ink: "#FFFFFF",
      muted: "#A1A1AA",
      border: "#27272A",
    },
    typography: { headingFont: "Inter", bodyFont: "Inter" },
    radii: { card: "16px", button: "100px" },
    defaultHeroVariant: "split-summary",
  },
  {
    id: "refero-superlist-indigo",
    name: "Superlist Ivory & Indigo",
    subtitle: "Warm ivory cards paired with deep midnight indigo surfaces",
    source: "Refero theme-3.md",
    colorMode: "dark",
    palette: {
      primary: "#FFFDF9",
      onPrimary: "#181825",
      secondary: "#26253B",
      onSecondary: "#FFFFFF",
      accent: "#F84F39",
      canvas: "#181824",
      card: "#26253B",
      ink: "#FFFFFF",
      muted: "#8E8DA0",
      border: "#363452",
    },
    typography: { headingFont: "Plus Jakarta Sans", bodyFont: "Inter" },
    radii: { card: "10px", button: "999px" },
    defaultHeroVariant: "centered-search",
  },
  {
    id: "editorial-paper-ledger",
    name: "Editorial Paper Ledger",
    subtitle: "Steep serif analytics on crisp paper white with blush peach highlight",
    source: "DESIGN.md",
    colorMode: "light",
    palette: {
      primary: "#17191C",
      onPrimary: "#FFFFFF",
      secondary: "#F2F2F3",
      onSecondary: "#17191C",
      accent: "#5D2A1A",
      canvas: "#FFFFFF",
      card: "#F2F2F3",
      ink: "#17191C",
      muted: "#777B86",
      border: "#E5E7EB",
    },
    typography: { headingFont: "Source Serif 4", bodyFont: "Inter" },
    radii: { card: "24px", button: "9999px" },
    defaultHeroVariant: "centered-search",
  },
  {
    id: "modern-telehealth-cyan",
    name: "Modern Telehealth Cyan",
    subtitle: "Airy cyan & emerald palette built for 24x7 urban pharmacies",
    source: "UI/UX Pro Max",
    colorMode: "light",
    palette: {
      primary: "#0891B2",
      onPrimary: "#FFFFFF",
      secondary: "#ECFEFF",
      onSecondary: "#164E63",
      accent: "#059669",
      canvas: "#F0FDFA",
      card: "#FFFFFF",
      ink: "#0F172A",
      muted: "#475569",
      border: "#CFFAFE",
    },
    typography: { headingFont: "Plus Jakarta Sans", bodyFont: "Inter" },
    radii: { card: "20px", button: "9999px" },
    defaultHeroVariant: "split-summary",
  },
  {
    id: "hospital-clinical-blue",
    name: "Hospital Clinical Blue",
    subtitle: "Institutional royal blue optimized for 4-category PTR/PTC tables",
    source: "Hospital Standard",
    colorMode: "light",
    palette: {
      primary: "#1D4ED8",
      onPrimary: "#FFFFFF",
      secondary: "#EFF6FF",
      onSecondary: "#1E3A8A",
      accent: "#0F766E",
      canvas: "#F8FAFC",
      card: "#FFFFFF",
      ink: "#0F172A",
      muted: "#475569",
      border: "#DBEAFE",
    },
    typography: { headingFont: "Inter", bodyFont: "Inter" },
    radii: { card: "12px", button: "8px" },
    defaultHeroVariant: "hospital-banner",
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  themeId: "editorial-paper-ledger",
  siteMode: "multi_page",
  heroVariant: "centered-search",
  colorMode: "light",
  palette: {
    primary: "#17191C",
    secondary: "#F2F2F3",
    accent: "#5D2A1A",
  },
  typography: {
    headingFont: "Source Serif 4",
    bodyFont: "Inter",
  },
  radii: {
    card: "20px",
    button: "9999px",
  },
  componentVariants: {
    licenceLayout: "cards-2col",
    pharmacistLayout: "portrait-cards",
    stockLayout: "full-table",
    servicesLayout: "3-col-cards",
    faqLayout: "accordion",
  },
  pages: [
    {
      id: "home",
      label: "Home",
      enabled: true,
      lockedByLaw: true,
    },
    {
      id: "license-details",
      label: "License Details",
      enabled: true,
      lockedByLaw: true,
      sections: [
        { id: "license_summary", visible: true, order: 0 },
        { id: "regulatory_authority_card", visible: true, order: 1 },
        { id: "compliance_standards_grid", visible: true, order: 2 },
        { id: "faq", visible: true, order: 3 },
      ],
    },
    {
      id: "registered-pharmacists",
      label: "Registered Pharmacists",
      enabled: true,
      lockedByLaw: true,
      sections: [
        { id: "pharmacists_grid", visible: true, order: 0 },
        { id: "shift_roster_table", visible: true, order: 1 },
        { id: "pharmacist_counseling_banner", visible: true, order: 2 },
      ],
    },
    {
      id: "medicines",
      label: "Medicines",
      enabled: true,
      lockedByLaw: true,
      sections: [
        { id: "category_showcase", visible: true, order: 0 },
        { id: "featured_stock", visible: true, order: 1 },
        { id: "stock_freshness_banner", visible: true, order: 2 },
      ],
    },
    {
      id: "about",
      label: "About Pharmacy",
      enabled: true,
      lockedByLaw: false,
      sections: [
        { id: "about_section", visible: true, order: 0 },
        { id: "pharmacy_stats_bar", visible: true, order: 1 },
        { id: "quality_assurance_steps", visible: true, order: 2 },
        { id: "services_highlights", visible: true, order: 3 },
      ],
    },
    {
      id: "contact",
      label: "Contact",
      enabled: true,
      lockedByLaw: false,
      sections: [
        { id: "contact_map", visible: true, order: 0 },
        { id: "operating_hours_card", visible: true, order: 1 },
        { id: "inquiry_channels_grid", visible: true, order: 2 },
      ],
    },
  ],
  sections: [
    { id: "announcement_bar", visible: false, order: 0 },
    { id: "hero", visible: true, order: 1 },
    { id: "license_summary", visible: true, order: 2 },
    { id: "pharmacists_grid", visible: true, order: 3 },
    { id: "featured_stock", visible: true, order: 4 },
    { id: "services_highlights", visible: true, order: 5 },
    { id: "about_section", visible: false, order: 6 },
    { id: "faq", visible: true, order: 7 },
    { id: "contact_map", visible: true, order: 8 },
  ],
  fieldVisibility: {
    showPhoneInHeader: true,
    showEmailInContact: true,
    showWhatsappCta: true,
    showStockQuantity: true,
    showMrpInRetail: true,
    showOperatingHours: true,
    showGoogleMapsLink: true,
    showShiftSchedule: true,
    showFooterDisclaimer: true,
  },
  customCopy: {
    en: {
      heroTitle: "Licensed Pharmacy & Live Medicine Stock",
      heroSubtitle: "Verify our Form 20/21 Drug Licences, appointed registered pharmacists, and real-time medicine availability.",
      ctaLabel: "Check Medicine Stock",
      about: "We are a licensed pharmacy committed to dispensing authentic medicines under the personal supervision of qualified registered pharmacists.",
      counselingTitle: "Need Dosage Guidance or Generic Substitution Advice?",
      counselingSubtitle: "Speak directly with our on-duty registered pharmacist for prescription clarification, drug-interaction checks, and storage instructions.",
      stockBannerNote: "Expired batches are automatically quarantined and hidden from our public catalog.",
      qualitySteps: [
        { title: "Authorized Sourcing", description: "Procured exclusively from licensed pharmaceutical stockists and manufacturers." },
        { title: "Batch & Expiry Check", description: "Every inward batch is logged with GST invoice, batch number, and expiry date." },
        { title: "Cold-Chain Storage", description: "Temperature-sensitive insulins, vaccines, and biologics stored at 2°C–8°C." },
        { title: "Pharmacist Sign-Off", description: "Verified and dispensed under a state-registered pharmacist on duty." },
      ],
      services: [
        { title: "100% Genuine Medicines", description: "Sourced directly from authorized pharmaceutical distributors with batch & expiry tracking." },
        { title: "Registered Pharmacist Supervision", description: "Every prescription is verified and dispensed under an appointed state-registered pharmacist." },
        { title: "Live Stock Transparency", description: "Real-time availability updated directly from our pharmacy register." },
      ],
      faqItems: [
        { question: "How can I verify your pharmacy drug licence?", answer: "Our Form 20 and Form 21 licence numbers, issuing authority, and validity dates are published openly on the License Details page." },
        { question: "Is a registered pharmacist available at the counter?", answer: "Yes, our appointed registered pharmacist's name, photograph, and State Pharmacy Council registration number are displayed in real time." },
        { question: "How often is medicine stock updated?", answer: "Our stock availability is synced continuously and attested at least every 7 days in compliance with regulatory guidelines." },
      ],
    },
    hi: {},
    native: {},
  },
};

export function getThemePreset(themeId?: string | null): ThemePresetDefinition {
  return (
    THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0]
  );
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2.1 contrast ratio between two hex colors (1.0 to 21.0) */
export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/** Pick #FFFFFF or #0F172A for readable foreground contrast on any hex background */
export function getContrastForeground(hex: string): "#FFFFFF" | "#0F172A" {
  const L = relativeLuminance(hex);
  return L > 0.35 ? "#0F172A" : "#FFFFFF";
}

export function resolveStorefrontCssVars(siteConfig?: SiteConfig | null) {
  const preset = getThemePreset(siteConfig?.themeId);
  const primary = siteConfig?.palette?.primary || preset.palette.primary;
  const secondary = siteConfig?.palette?.secondary || preset.palette.secondary;
  const accent = siteConfig?.palette?.accent || preset.palette.accent;
  const isDark = (siteConfig?.colorMode ?? preset.colorMode) === "dark";

  return {
    "--brand-primary": primary,
    "--brand-on-primary": getContrastForeground(primary),
    "--brand-secondary": secondary,
    "--brand-on-secondary": getContrastForeground(secondary),
    "--brand-accent": accent,
    "--surface-canvas": isDark && preset.colorMode === "dark" ? preset.palette.canvas : isDark ? "#0F172A" : preset.palette.canvas,
    "--surface-card": isDark && preset.colorMode === "dark" ? preset.palette.card : isDark ? "#18181B" : preset.palette.card,
    "--ink-primary": isDark ? "#F8FAFC" : preset.palette.ink,
    "--ink-muted": isDark ? "#A1A1AA" : preset.palette.muted,
    "--border-subtle": isDark ? "#27272A" : preset.palette.border,
    "--radius-card": siteConfig?.radii?.card || preset.radii.card,
    "--radius-button": siteConfig?.radii?.button || preset.radii.button,
  } as React.CSSProperties;
}
