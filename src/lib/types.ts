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
export type Locale = "en" | "hi";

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
    pincode: string;
    operating_hours: string;
    logo_url: string | null;
    last_stock_updated_at: string;
    compliance_state: ComplianceState;
    whatsapp_number: string | null;
    enable_whatsapp_inquiry: boolean;
  };
  licences: PublicLicence[];
  on_duty_pharmacist: PublicPharmacist | null;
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
