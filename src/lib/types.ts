export type PharmacyType = "retail" | "hospital";
export type ProductCategory =
  | "medicine"
  | "medical_device"
  | "surgical_consumable"
  | "nutraceutical";
export type ComplianceState =
  | "COMPLIANT_GREEN"
  | "WARNING_AMBER"
  | "NON_COMPLIANT_RED";
export type UserRole = "owner" | "counter_staff" | "super_admin";
export type Locale =
  | "en"
  | "hi"
  | "mr"
  | "kn"
  | "ta"
  | "gu"
  | "bn"
  | "te"
  | "ml"
  | "pa"
  | "or";

export type HeroVariant =
  | "split-summary"
  | "centered-search"
  | "hospital-banner"
  | "compact-mobile";

export type SectionId =
  | "hero"
  | "announcement_bar"
  | "license_summary"
  | "pharmacists_grid"
  | "featured_stock"
  | "services_highlights"
  | "about_section"
  | "faq"
  | "contact_map"
  | "regulatory_authority_card"
  | "compliance_standards_grid"
  | "shift_roster_table"
  | "pharmacist_counseling_banner"
  | "category_showcase"
  | "stock_freshness_banner"
  | "pharmacy_stats_bar"
  | "quality_assurance_steps"
  | "operating_hours_card"
  | "inquiry_channels_grid";

export type StorefrontPageId =
  | "home"
  | "license-details"
  | "registered-pharmacists"
  | "medicines"
  | "about"
  | "contact";

export interface SitePageConfig {
  id: StorefrontPageId;
  label: string;
  enabled: boolean;
  lockedByLaw?: boolean;
  sections?: SiteSectionConfig[];
}

export interface SiteSectionConfig {
  id: SectionId;
  visible: boolean;
  order: number;
}

export interface SiteServiceItem {
  title: string;
  description: string;
}

export interface SiteFaqItem {
  question: string;
  answer: string;
}

export interface SiteCustomCopy {
  tagline?: string;
  about?: string;
  announcement?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  ctaLabel?: string;
  counselingTitle?: string;
  counselingSubtitle?: string;
  stockBannerNote?: string;
  footerNote?: string;
  services?: SiteServiceItem[];
  faqItems?: SiteFaqItem[];
  qualitySteps?: SiteServiceItem[];
}

export interface SiteConfig {
  themeId: string;
  siteMode?: "single_page" | "multi_page";
  heroVariant: HeroVariant;
  colorMode: "light" | "dark";
  palette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  radii?: {
    card: string;
    button: string;
  };
  componentVariants?: {
    licenceLayout: "cards-2col" | "compact-strip" | "detailed-list";
    pharmacistLayout: "portrait-cards" | "horizontal-row" | "compact-badge";
    stockLayout: "full-table" | "card-grid" | "compact-list";
    servicesLayout: "3-col-cards" | "icon-list" | "bordered-grid";
    faqLayout: "accordion" | "2-col-grid";
  };
  pages?: SitePageConfig[];
  sections: SiteSectionConfig[];
  fieldVisibility: {
    showPhoneInHeader: boolean;
    showEmailInContact: boolean;
    showWhatsappCta: boolean;
    showStockQuantity: boolean;
    showMrpInRetail: boolean;
    showOperatingHours?: boolean;
    showGoogleMapsLink?: boolean;
    showShiftSchedule?: boolean;
    showFooterDisclaimer?: boolean;
  };
  customCopy: {
    en?: SiteCustomCopy;
    hi?: SiteCustomCopy;
    native?: SiteCustomCopy;
  };
}

export interface StateRegulatoryProfile {
  state_code: string;
  state_name: string;
  native_language_code: Locale;
  native_language_name: string;
  authority_name: string;
  pharmacy_council_name: string;
  circular_reference: string;
  districts?: string[];
}

export interface CustomDomainRequest {
  id: string;
  tenant_id: string;
  requested_domain: string | null;
  contact_phone: string;
  requirements_note: string;
  status: "new" | "in_progress" | "completed" | "declined";
  admin_notes: string | null;
  created_at: string;
}

export interface PublicLicence {
  form_type: "form_20" | "form_21" | "form_20b" | "form_21b";
  licence_number: string;
  licence_holder_name: string;
  issue_date: string;
  expiry_date: string;
  verification_status: "pending" | "verified" | "rejected" | "expired";
}

export interface PublicPharmacist {
  full_name: string;
  qualification: string;
  upspc_reg_no: string;
  upspc_valid_upto: string;
  photo_url: string | null;
  is_on_duty: boolean;
  otp_verified: boolean;
  shift_label?: string | null;
  shift_timing?: string | null;
}

export interface HospitalBatchDetail {
  batch_no: string;
  expiry_date: string;
  invoice_ptr: number;
  gst_slab: number;
  trade_discount_pct: number;
  scheme_paid_qty: number;
  scheme_free_qty: number;
  gst_inclusive_ptr: number;
  net_effective_ptr: number;
  ptc_price: number;
  mrp: number;
  stock_status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}

export interface PublicCatalogItem {
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  dosage_form: string | null;
  pack_size: string;
  manufacturer_name: string;
  marketer_name?: string | null;
  quantity_available?: number | null;
  stock_status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  // Present ONLY when pharmacy_type === "hospital" (stripped at DB RPC layer for retail)
  net_effective_ptr?: number;
  ptc_price?: number;
  mrp?: number;
  gst_slab?: number;
  spread_amount?: number;
  spread_pct?: number;
  active_batch_count?: number;
  batches?: HospitalBatchDetail[];
}

export interface PublicStorefrontPayload {
  version: number;
  tenant: {
    firm_legal_name: string;
    display_name_en: string;
    display_name_hi: string | null;
    pharmacy_type: PharmacyType;
    slug: string;
    premises_address: string;
    district_code: string;
    district_name_en: string;
    district_name_hi: string;
    state_code?: string;
    pincode: string;
    operating_hours: string;
    logo_url: string | null;
    contact_email?: string | null;
    last_stock_updated_at: string;
    compliance_state: ComplianceState;
    whatsapp_number: string | null;
    enable_whatsapp_inquiry: boolean;
    custom_domain?: string | null;
    domain_status?: "shared" | "requested" | "connected";
  };
  state_profile?: StateRegulatoryProfile | null;
  site_config?: SiteConfig | null;
  licences: PublicLicence[];
  on_duty_pharmacist: PublicPharmacist | null;
  pharmacists?: PublicPharmacist[];
  catalog: PublicCatalogItem[];
}

export interface InventoryBatchRow {
  id: string;
  tenant_id: string;
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  dosage_form: string | null;
  pack_size: string;
  manufacturer_name: string;
  marketer_name: string | null;
  hsn_code: string;
  drug_schedule: "otc" | "h" | "h1" | "x" | "c_c1";
  batch_no: string;
  expiry_date: string;
  invoice_ptr: number;
  gst_slab: number;
  trade_discount_pct: number;
  scheme_paid_qty: number;
  scheme_free_qty: number;
  gst_inclusive_ptr: number;
  net_effective_ptr: number;
  ptc_price: number;
  mrp: number;
  quantity_available: number;
  low_stock_threshold: number;
  rack_location: string | null;
  supplier_invoice_ref: string | null;
  is_expired_quarantined: boolean;
  updated_at: string;
}

export interface MasterMedicineRef {
  id: string;
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  dosage_form: string | null;
  pack_size: string;
  manufacturer_name: string;
  marketer_name: string | null;
  hsn_code: string;
  gst_slab: number;
  drug_schedule: "otc" | "h" | "h1" | "x" | "c_c1";
}
