-- UP FSDA Pharmacy Compliance SaaS
-- Migration 0001: Hardened Multi-Tenant Schema, Strict RLS & Public Storefront RPC
-- Architecture: Supabase PostgreSQL Single Source of Truth (Zero MedusaJS)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- ENUMS
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE pharmacy_type_enum AS ENUM ('retail', 'hospital');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_role_enum AS ENUM ('owner', 'counter_staff', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE licence_form_enum AS ENUM ('form_20', 'form_21', 'form_20b', 'form_21b');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE verification_status_enum AS ENUM ('pending', 'verified', 'rejected', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE product_category_enum AS ENUM ('medicine', 'medical_device', 'surgical_consumable', 'nutraceutical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE drug_schedule_enum AS ENUM ('otc', 'h', 'h1', 'x', 'c_c1');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE compliance_state_enum AS ENUM ('COMPLIANT_GREEN', 'WARNING_AMBER', 'NON_COMPLIANT_RED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE import_status_enum AS ENUM ('uploaded', 'quarantine_review', 'completed', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 1. UP DISTRICTS MASTER (All 75 Districts of Uttar Pradesh)
-- ============================================================================
CREATE TABLE IF NOT EXISTS up_districts (
  code VARCHAR(10) PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  division TEXT NOT NULL
);

INSERT INTO up_districts (code, name_en, name_hi, division) VALUES
  ('UP-AG', 'Agra', 'आगरा', 'Agra'),
  ('UP-AL', 'Aligarh', 'अलीगढ़', 'Aligarh'),
  ('UP-AN', 'Ambedkar Nagar', 'अम्बेडकर नगर', 'Ayodhya'),
  ('UP-AM', 'Amethi', 'अमेठी', 'Ayodhya'),
  ('UP-JP', 'Amroha', 'अमरोहा', 'Moradabad'),
  ('UP-AU', 'Auraiya', 'औरैया', 'Kanpur'),
  ('UP-AY', 'Ayodhya', 'अयोध्या', 'Ayodhya'),
  ('UP-AZ', 'Azamgarh', 'आजमगढ़', 'Azamgarh'),
  ('UP-BG', 'Baghpat', 'बागपत', 'Meerut'),
  ('UP-BH', 'Bahraich', 'बहराइच', 'Devipatan'),
  ('UP-BL', 'Ballia', 'बलिया', 'Azamgarh'),
  ('UP-BP', 'Balrampur', 'बलरामपुर', 'Devipatan'),
  ('UP-BN', 'Banda', 'बांदा', 'Chitrakoot'),
  ('UP-BB', 'Barabanki', 'बाराबंकी', 'Ayodhya'),
  ('UP-BR', 'Bareilly', 'बरेली', 'Bareilly'),
  ('UP-BS', 'Basti', 'बस्ती', 'Basti'),
  ('UP-SR', 'Bhadohi', 'भदोही', 'Mirzapur'),
  ('UP-BI', 'Bijnor', 'बिजनौर', 'Moradabad'),
  ('UP-BD', 'Budaun', 'बदायूं', 'Bareilly'),
  ('UP-BU', 'Bulandshahr', 'बुलंदशहर', 'Meerut'),
  ('UP-CD', 'Chandauli', 'चंदौली', 'Varanasi'),
  ('UP-CT', 'Chitrakoot', 'चित्रकूट', 'Chitrakoot'),
  ('UP-DE', 'Deoria', 'देवरिया', 'Gorakhpur'),
  ('UP-ET', 'Etah', 'एटा', 'Aligarh'),
  ('UP-EW', 'Etawah', 'इटावा', 'Kanpur'),
  ('UP-FR', 'Farrukhabad', 'फर्रुखाबाद', 'Kanpur'),
  ('UP-FT', 'Fatehpur', 'फतेहपुर', 'Prayagraj'),
  ('UP-FI', 'Firozabad', 'फिरोजाबाद', 'Agra'),
  ('UP-GB', 'Gautam Buddha Nagar (Noida)', 'गौतम बुद्ध नगर (नोएडा)', 'Meerut'),
  ('UP-GZ', 'Ghaziabad', 'गाजियाबाद', 'Meerut'),
  ('UP-GP', 'Ghazipur', 'गाजीपुर', 'Varanasi'),
  ('UP-GN', 'Gonda', 'गोंडा', 'Devipatan'),
  ('UP-GR', 'Gorakhpur', 'गोरखपुर', 'Gorakhpur'),
  ('UP-HM', 'Hamirpur', 'हमीरपुर', 'Chitrakoot'),
  ('UP-HA', 'Hapur', 'हापुड़', 'Meerut'),
  ('UP-HR', 'Hardoi', 'हरदोई', 'Lucknow'),
  ('UP-HT', 'Hathras', 'हाथरस', 'Aligarh'),
  ('UP-JL', 'Jalaun', 'जालौन', 'Jhansi'),
  ('UP-JU', 'Jaunpur', 'जौनपुर', 'Varanasi'),
  ('UP-JH', 'Jhansi', 'झांसी', 'Jhansi'),
  ('UP-KJ', 'Kannauj', 'कन्नौज', 'Kanpur'),
  ('UP-KD', 'Kanpur Dehat', 'कानपुर देहात', 'Kanpur'),
  ('UP-KN', 'Kanpur Nagar', 'कानपुर नगर', 'Kanpur'),
  ('UP-KR', 'Kasganj', 'कासगंज', 'Aligarh'),
  ('UP-KS', 'Kaushambi', 'कौशाम्बी', 'Prayagraj'),
  ('UP-KU', 'Kushinagar', 'कुशीनगर', 'Gorakhpur'),
  ('UP-LK', 'Lakhimpur Kheri', 'लखीमपुर खीरी', 'Lucknow'),
  ('UP-LA', 'Lalitpur', 'ललितपुर', 'Jhansi'),
  ('UP-LU', 'Lucknow', 'लखनऊ', 'Lucknow'),
  ('UP-MG', 'Maharajganj', 'महराजगंज', 'Gorakhpur'),
  ('UP-MH', 'Mahoba', 'महोबा', 'Chitrakoot'),
  ('UP-MP', 'Mainpuri', 'मैनपुरी', 'Agra'),
  ('UP-MT', 'Mathura', 'मथुरा', 'Agra'),
  ('UP-MB', 'Mau', 'मऊ', 'Azamgarh'),
  ('UP-ME', 'Meerut', 'मेरठ', 'Meerut'),
  ('UP-MI', 'Mirzapur', 'मिर्जापुर', 'Mirzapur'),
  ('UP-MO', 'Moradabad', 'मुरादाबाद', 'Moradabad'),
  ('UP-MU', 'Muzaffarnagar', 'मुजफ्फरनगर', 'Saharanpur'),
  ('UP-PI', 'Pilibhit', 'पीलीभीत', 'Bareilly'),
  ('UP-PR', 'Pratapgarh', 'प्रतापगढ़', 'Prayagraj'),
  ('UP-PY', 'Prayagraj', 'प्रयागराज', 'Prayagraj'),
  ('UP-RB', 'Rae Bareli', 'रायबरेली', 'Lucknow'),
  ('UP-RA', 'Rampur', 'रामपुर', 'Moradabad'),
  ('UP-SA', 'Saharanpur', 'सहारनपुर', 'Saharanpur'),
  ('UP-SM', 'Sambhal', 'संभल', 'Moradabad'),
  ('UP-SK', 'Sant Kabir Nagar', 'संत कबीर नगर', 'Basti'),
  ('UP-SJ', 'Shahjahanpur', 'शाहजहांपुर', 'Bareilly'),
  ('UP-SH', 'Shamli', 'शामली', 'Saharanpur'),
  ('UP-SV', 'Shravasti', 'श्रावस्ती', 'Devipatan'),
  ('UP-SN', 'Siddharthnagar', 'सिद्धार्थनगर', 'Basti'),
  ('UP-SI', 'Sitapur', 'सीतापुर', 'Lucknow'),
  ('UP-SO', 'Sonbhadra', 'सोनभद्र', 'Mirzapur'),
  ('UP-SU', 'Sultanpur', 'सुल्तानपुर', 'Ayodhya'),
  ('UP-UN', 'Unnao', 'उन्नाव', 'Lucknow'),
  ('UP-VA', 'Varanasi', 'वाराणसी', 'Varanasi')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 2. ORGANIZATIONS & TENANTS (1 Tenant = 1 Licensed Premises & 1 QR Path)
-- ============================================================================
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name TEXT NOT NULL,
  gstin VARCHAR(15),
  owner_user_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  firm_legal_name TEXT NOT NULL,
  display_name_en TEXT NOT NULL,
  display_name_hi TEXT,
  pharmacy_type pharmacy_type_enum NOT NULL DEFAULT 'retail',
  slug VARCHAR(64) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  premises_address TEXT NOT NULL,
  district_code VARCHAR(10) NOT NULL REFERENCES up_districts(code),
  pincode VARCHAR(6) NOT NULL CHECK (pincode ~ '^[0-9]{6}$'),
  geo_lat NUMERIC(9,6),
  geo_lng NUMERIC(9,6),
  contact_phone VARCHAR(15) NOT NULL,
  whatsapp_number VARCHAR(15),
  enable_whatsapp_inquiry BOOLEAN NOT NULL DEFAULT true,
  operating_hours TEXT NOT NULL DEFAULT 'Mon-Sat: 09:00-22:00, Sun: 10:00-20:00',
  logo_url TEXT,
  plan_tier VARCHAR(24) NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'retail_pro', 'hospital')),
  last_stock_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  compliance_state compliance_state_enum NOT NULL DEFAULT 'COMPLIANT_GREEN',
  is_public_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_district ON tenants(district_code, compliance_state);
CREATE INDEX IF NOT EXISTS idx_tenants_stale ON tenants(last_stock_updated_at) WHERE is_public_active = true;

-- Lightweight non-PII Realtime ping table for instant public QR refreshes
-- Zero pricing, zero batch numbers, zero phone numbers live in this table.
CREATE TABLE IF NOT EXISTS public_storefront_versions (
  slug VARCHAR(64) PRIMARY KEY REFERENCES tenants(slug) ON DELETE CASCADE,
  pharmacy_type pharmacy_type_enum NOT NULL,
  version BIGINT NOT NULL DEFAULT 1,
  last_event VARCHAR(40) NOT NULL DEFAULT 'init',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. USER PROFILES (Links Supabase Auth users to Tenant & Role)
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
  role user_role_enum NOT NULL DEFAULT 'owner',
  full_name TEXT NOT NULL,
  phone VARCHAR(15),
  preferred_locale VARCHAR(4) NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'hi')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_profiles_tenant ON user_profiles(tenant_id);

-- ============================================================================
-- 4. DRUG LICENCES (Form 20 / Form 21 / 20B / 21B)
-- ============================================================================
CREATE TABLE IF NOT EXISTS drug_licences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  form_type licence_form_enum NOT NULL,
  licence_number VARCHAR(64) NOT NULL,
  licence_holder_name TEXT NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL CHECK (expiry_date > issue_date),
  document_storage_path TEXT,
  verification_status verification_status_enum NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, form_type, licence_number)
);
CREATE INDEX IF NOT EXISTS idx_drug_licences_tenant ON drug_licences(tenant_id, expiry_date);
CREATE INDEX IF NOT EXISTS idx_drug_licences_global_no ON drug_licences(UPPER(TRIM(licence_number)));

-- ============================================================================
-- 5. PHARMACISTS & SHIFT LOGS (Dynamic On-Duty + Anti-Rented Licence Check)
-- ============================================================================
CREATE TABLE IF NOT EXISTS pharmacists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  qualification VARCHAR(32) NOT NULL,
  upspc_reg_no VARCHAR(50) NOT NULL,
  upspc_valid_upto DATE NOT NULL,
  mobile_number VARCHAR(15) NOT NULL,
  photo_url TEXT,
  certificate_storage_path TEXT,
  otp_consent_verified_at TIMESTAMPTZ,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_on_duty BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, upspc_reg_no)
);
CREATE INDEX IF NOT EXISTS idx_pharmacists_upspc_global ON pharmacists(UPPER(TRIM(upspc_reg_no))) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_pharmacists_tenant_duty ON pharmacists(tenant_id, is_on_duty) WHERE is_active = true;

CREATE TABLE IF NOT EXISTS pharmacist_shift_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  pharmacist_id UUID NOT NULL REFERENCES pharmacists(id) ON DELETE CASCADE,
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  checked_out_at TIMESTAMPTZ,
  verification_method VARCHAR(20) NOT NULL DEFAULT 'dashboard'
);
CREATE INDEX IF NOT EXISTS idx_shift_logs_tenant ON pharmacist_shift_logs(tenant_id, checked_in_at DESC);

-- ============================================================================
-- 6. GLOBAL MASTER MEDICINES & CONSUMABLES (Read-Only Reference for Enrichment)
-- ============================================================================
CREATE TABLE IF NOT EXISTS master_medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category product_category_enum NOT NULL DEFAULT 'medicine',
  brand_name TEXT NOT NULL,
  generic_salt TEXT NOT NULL,
  dosage_form VARCHAR(64),
  pack_size VARCHAR(64) NOT NULL,
  manufacturer_name TEXT NOT NULL,
  marketer_name TEXT,
  hsn_code VARCHAR(12) NOT NULL DEFAULT '3004',
  gst_slab NUMERIC(4,2) NOT NULL DEFAULT 12.00 CHECK (gst_slab IN (0, 5, 12, 18, 28)),
  drug_schedule drug_schedule_enum NOT NULL DEFAULT 'h',
  barcode_ean VARCHAR(32),
  is_verified_master BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (brand_name, pack_size)
);
CREATE INDEX IF NOT EXISTS idx_master_brand_trgm ON master_medicines USING gin (brand_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_master_salt_trgm ON master_medicines USING gin (generic_salt gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_master_category ON master_medicines(category);

-- ============================================================================
-- 7. ISOLATED PER-TENANT INVENTORY BATCHES
-- Stores all three PTR tiers internally per user decision:
--   invoice_ptr, gst_inclusive_ptr, net_effective_ptr
-- Public Hospital table displays net_effective_ptr explicitly tagged "Incl. GST".
-- Retail public QR hides ALL PTR, PTC, and MRP fields.
-- ============================================================================
CREATE TABLE IF NOT EXISTS inventory_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES master_medicines(id),
  -- Denormalized tenant-private item attributes so tenants can add custom SKUs cleanly
  category product_category_enum NOT NULL DEFAULT 'medicine',
  brand_name TEXT NOT NULL,
  generic_salt TEXT NOT NULL,
  dosage_form VARCHAR(64),
  pack_size VARCHAR(64) NOT NULL DEFAULT 'Pack of 1',
  manufacturer_name TEXT NOT NULL,
  marketer_name TEXT,
  hsn_code VARCHAR(12) NOT NULL DEFAULT '3004',
  drug_schedule drug_schedule_enum NOT NULL DEFAULT 'h',
  -- Batch & Pricing (all 3 PTR values stored)
  batch_no VARCHAR(64) NOT NULL,
  expiry_date DATE NOT NULL,
  invoice_ptr NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (invoice_ptr >= 0),
  gst_slab NUMERIC(4,2) NOT NULL DEFAULT 12.00 CHECK (gst_slab IN (0, 5, 12, 18, 28)),
  trade_discount_pct NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (trade_discount_pct >= 0 AND trade_discount_pct <= 100),
  scheme_paid_qty NUMERIC(10,2) NOT NULL DEFAULT 1 CHECK (scheme_paid_qty > 0),
  scheme_free_qty NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (scheme_free_qty >= 0),
  gst_inclusive_ptr NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (gst_inclusive_ptr >= 0),
  net_effective_ptr NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (net_effective_ptr >= 0),
  ptc_price NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (ptc_price >= 0),
  mrp NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (mrp >= 0 AND ptc_price <= mrp),
  -- Stock
  quantity_available INTEGER NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  rack_location VARCHAR(32),
  supplier_invoice_ref VARCHAR(64),
  is_expired_quarantined BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, brand_name, pack_size, batch_no)
);
CREATE INDEX IF NOT EXISTS idx_inv_tenant_fefo ON inventory_batches(tenant_id, category, expiry_date ASC)
  WHERE is_expired_quarantined = false;
CREATE INDEX IF NOT EXISTS idx_inv_expiry_cron ON inventory_batches(expiry_date)
  WHERE is_expired_quarantined = false;

-- Server-side trigger ensures gst_inclusive_ptr and net_effective_ptr stay mathematically exact
CREATE OR REPLACE FUNCTION compute_batch_ptr_fields()
RETURNS TRIGGER AS $$
DECLARE
  v_after_td NUMERIC(12,4);
  v_scheme_factor NUMERIC(12,6);
BEGIN
  v_after_td := NEW.invoice_ptr * (1 - (NEW.trade_discount_pct / 100.0));
  NEW.gst_inclusive_ptr := ROUND(NEW.invoice_ptr * (1 + (NEW.gst_slab / 100.0)), 2);
  v_scheme_factor := NEW.scheme_paid_qty / (NEW.scheme_paid_qty + NEW.scheme_free_qty);
  NEW.net_effective_ptr := ROUND(v_after_td * v_scheme_factor * (1 + (NEW.gst_slab / 100.0)), 2);
  NEW.updated_at := now();
  IF NEW.expiry_date < CURRENT_DATE THEN
    NEW.is_expired_quarantined := true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_compute_batch_ptr ON inventory_batches;
CREATE TRIGGER trg_compute_batch_ptr
  BEFORE INSERT OR UPDATE ON inventory_batches
  FOR EACH ROW EXECUTE FUNCTION compute_batch_ptr_fields();

-- ============================================================================
-- 8. EXCEL IMPORT JOBS & APPEND-ONLY COMPLIANCE AUDIT LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS excel_import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES auth.users(id),
  filename TEXT NOT NULL,
  erp_preset VARCHAR(32) NOT NULL DEFAULT 'custom',
  mapping_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  status import_status_enum NOT NULL DEFAULT 'completed',
  total_rows INTEGER NOT NULL DEFAULT 0,
  committed_rows INTEGER NOT NULL DEFAULT 0,
  quarantined_rows INTEGER NOT NULL DEFAULT 0,
  enriched_rows INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_excel_jobs_tenant ON excel_import_jobs(tenant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS compliance_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_type VARCHAR(48) NOT NULL,
  actor_user_id UUID REFERENCES auth.users(id),
  sku_count_published INTEGER,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_tenant_time ON compliance_audit_logs(tenant_id, created_at DESC);

-- Make compliance_audit_logs genuinely append-only (tamper-evident)
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'compliance_audit_logs is append-only; % is not allowed', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_immutable ON compliance_audit_logs;
CREATE TRIGGER trg_audit_immutable
  BEFORE UPDATE OR DELETE ON compliance_audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();

-- ============================================================================
-- 9. SECURITY HELPER FUNCTIONS (Read role & tenant directly from DB profile)
-- Works on Supabase Free Tier with zero external JWT hook configuration needed!
-- ============================================================================
CREATE OR REPLACE FUNCTION current_user_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM user_profiles WHERE user_id::text = auth.uid()::text;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS user_role_enum AS $$
  SELECT role FROM user_profiles WHERE user_id::text = auth.uid()::text;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE((SELECT role = 'super_admin' FROM user_profiles WHERE user_id::text = auth.uid()::text), false);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Helper to bump Realtime storefront version cleanly after any tenant mutation
CREATE OR REPLACE FUNCTION bump_storefront_version(p_tenant_id UUID, p_event TEXT)
RETURNS VOID AS $$
DECLARE
  v_slug VARCHAR(64);
  v_type pharmacy_type_enum;
BEGIN
  SELECT slug, pharmacy_type INTO v_slug, v_type FROM tenants WHERE id = p_tenant_id;
  IF v_slug IS NULL THEN RETURN; END IF;
  INSERT INTO public_storefront_versions (slug, pharmacy_type, version, last_event, updated_at)
  VALUES (v_slug, v_type, 1, p_event, now())
  ON CONFLICT (slug) DO UPDATE SET
    pharmacy_type = EXCLUDED.pharmacy_type,
    version = public_storefront_versions.version + 1,
    last_event = EXCLUDED.last_event,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger: keep public_storefront_versions synced whenever tenants change
CREATE OR REPLACE FUNCTION trg_tenants_bump_version()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public_storefront_versions (slug, pharmacy_type, version, last_event, updated_at)
  VALUES (NEW.slug, NEW.pharmacy_type, 1, TG_OP, now())
  ON CONFLICT (slug) DO UPDATE SET
    pharmacy_type = EXCLUDED.pharmacy_type,
    version = public_storefront_versions.version + 1,
    last_event = TG_OP,
    updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_tenant_version ON tenants;
CREATE TRIGGER trg_tenant_version
  AFTER INSERT OR UPDATE OF pharmacy_type, firm_legal_name, display_name_en, display_name_hi, last_stock_updated_at, compliance_state, is_public_active
  ON tenants FOR EACH ROW EXECUTE FUNCTION trg_tenants_bump_version();

-- ============================================================================
-- 10. STRICT ROW-LEVEL SECURITY (ENABLE + FORCE ON EVERY TABLE)
-- ============================================================================
ALTER TABLE up_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE up_districts FORCE ROW LEVEL SECURITY;

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations FORCE ROW LEVEL SECURITY;

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;

ALTER TABLE public_storefront_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_storefront_versions FORCE ROW LEVEL SECURITY;

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE drug_licences ENABLE ROW LEVEL SECURITY;
ALTER TABLE drug_licences FORCE ROW LEVEL SECURITY;

ALTER TABLE pharmacists ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacists FORCE ROW LEVEL SECURITY;

ALTER TABLE pharmacist_shift_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacist_shift_logs FORCE ROW LEVEL SECURITY;

ALTER TABLE master_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_medicines FORCE ROW LEVEL SECURITY;

ALTER TABLE inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_batches FORCE ROW LEVEL SECURITY;

ALTER TABLE excel_import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE excel_import_jobs FORCE ROW LEVEL SECURITY;

ALTER TABLE compliance_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_audit_logs FORCE ROW LEVEL SECURITY;

-- Public read-only reference tables (districts, master medicines, version ping)
DROP POLICY IF EXISTS districts_public_read ON up_districts;
CREATE POLICY districts_public_read ON up_districts FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS storefront_versions_public_read ON public_storefront_versions;
CREATE POLICY storefront_versions_public_read ON public_storefront_versions FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS master_meds_auth_read ON master_medicines;
CREATE POLICY master_meds_auth_read ON master_medicines FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS master_meds_super_admin_write ON master_medicines;
CREATE POLICY master_meds_super_admin_write ON master_medicines FOR ALL TO authenticated
  USING (is_super_admin()) WITH CHECK (is_super_admin());

-- User Profiles
DROP POLICY IF EXISTS profiles_self_read ON user_profiles;
CREATE POLICY profiles_self_read ON user_profiles FOR SELECT TO authenticated
  USING (user_id::text = auth.uid()::text OR is_super_admin());
DROP POLICY IF EXISTS profiles_self_update ON user_profiles;
CREATE POLICY profiles_self_update ON user_profiles FOR UPDATE TO authenticated
  USING (user_id::text = auth.uid()::text) WITH CHECK (user_id::text = auth.uid()::text AND role = (SELECT p.role FROM user_profiles p WHERE p.user_id::text = auth.uid()::text));

-- Organizations (Strictly owner or super_admin)
DROP POLICY IF EXISTS orgs_owner_access ON organizations;
CREATE POLICY orgs_owner_access ON organizations FOR ALL TO authenticated
  USING (owner_user_id::text = auth.uid()::text OR is_super_admin())
  WITH CHECK (owner_user_id::text = auth.uid()::text OR is_super_admin());

-- Tenants (Zero anon SELECT! Public QR reads ONLY via get_public_storefront RPC)
DROP POLICY IF EXISTS tenants_member_read ON tenants;
CREATE POLICY tenants_member_read ON tenants FOR SELECT TO authenticated
  USING (id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS tenants_owner_update ON tenants;
CREATE POLICY tenants_owner_update ON tenants FOR UPDATE TO authenticated
  USING ((id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin())
  WITH CHECK ((id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin());

-- Drug Licences (Zero anon SELECT!)
DROP POLICY IF EXISTS licences_member_read ON drug_licences;
CREATE POLICY licences_member_read ON drug_licences FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS licences_owner_write ON drug_licences;
CREATE POLICY licences_owner_write ON drug_licences FOR INSERT TO authenticated
  WITH CHECK (tenant_id = current_user_tenant_id() AND current_user_role() = 'owner');
DROP POLICY IF EXISTS licences_super_admin_update ON drug_licences;
CREATE POLICY licences_super_admin_update ON drug_licences FOR UPDATE TO authenticated
  USING (is_super_admin()) WITH CHECK (is_super_admin());

-- Pharmacists (Zero anon SELECT!)
DROP POLICY IF EXISTS pharmacists_member_read ON pharmacists;
CREATE POLICY pharmacists_member_read ON pharmacists FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS pharmacists_owner_write ON pharmacists;
CREATE POLICY pharmacists_owner_write ON pharmacists FOR ALL TO authenticated
  USING ((tenant_id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin())
  WITH CHECK ((tenant_id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin());

-- Pharmacist Shift Logs
DROP POLICY IF EXISTS shift_logs_member_read ON pharmacist_shift_logs;
CREATE POLICY shift_logs_member_read ON pharmacist_shift_logs FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());

-- Inventory Batches (100% tenant-isolated! Counter staff READ only; mutations via owner or safe RPC)
DROP POLICY IF EXISTS inv_member_read ON inventory_batches;
CREATE POLICY inv_member_read ON inventory_batches FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS inv_owner_write ON inventory_batches;
CREATE POLICY inv_owner_write ON inventory_batches FOR ALL TO authenticated
  USING ((tenant_id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin())
  WITH CHECK ((tenant_id = current_user_tenant_id() AND current_user_role() = 'owner') OR is_super_admin());

-- Excel Import Jobs
DROP POLICY IF EXISTS excel_jobs_owner_read ON excel_import_jobs;
CREATE POLICY excel_jobs_owner_read ON excel_import_jobs FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS excel_jobs_owner_insert ON excel_import_jobs;
CREATE POLICY excel_jobs_owner_insert ON excel_import_jobs FOR INSERT TO authenticated
  WITH CHECK (tenant_id = current_user_tenant_id() AND current_user_role() = 'owner');

-- Compliance Audit Logs (Append-only read by tenant or super_admin)
DROP POLICY IF EXISTS audit_member_read ON compliance_audit_logs;
CREATE POLICY audit_member_read ON compliance_audit_logs FOR SELECT TO authenticated
  USING (tenant_id = current_user_tenant_id() OR is_super_admin());
DROP POLICY IF EXISTS audit_member_insert ON compliance_audit_logs;
CREATE POLICY audit_member_insert ON compliance_audit_logs FOR INSERT TO authenticated
  WITH CHECK (tenant_id = current_user_tenant_id() OR is_super_admin());

-- ============================================================================
-- 11. SLUG-SCOPED PUBLIC STOREFRONT RPC (Zero Table Enumeration / PTR Masking)
-- ============================================================================
CREATE OR REPLACE FUNCTION get_public_storefront(p_slug TEXT)
RETURNS JSONB AS $$
DECLARE
  v_tenant RECORD;
  v_district RECORD;
  v_licences JSONB;
  v_on_duty JSONB;
  v_catalog JSONB;
  v_version BIGINT;
BEGIN
  SELECT
    t.id, t.firm_legal_name, t.display_name_en, t.display_name_hi,
    t.pharmacy_type, t.slug, t.premises_address, t.district_code,
    t.pincode, t.operating_hours, t.logo_url,
    t.last_stock_updated_at, t.compliance_state,
    CASE WHEN t.enable_whatsapp_inquiry THEN t.whatsapp_number ELSE NULL END AS whatsapp_number,
    t.enable_whatsapp_inquiry
  INTO v_tenant
  FROM tenants t
  WHERE t.slug = lower(trim(p_slug))
    AND t.is_public_active = true;

  IF v_tenant.id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT name_en, name_hi INTO v_district FROM up_districts WHERE code = v_tenant.district_code;
  SELECT version INTO v_version FROM public_storefront_versions WHERE slug = v_tenant.slug;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'form_type', dl.form_type,
    'licence_number', dl.licence_number,
    'licence_holder_name', dl.licence_holder_name,
    'issue_date', dl.issue_date,
    'expiry_date', dl.expiry_date,
    'verification_status', CASE WHEN dl.expiry_date < CURRENT_DATE THEN 'expired' ELSE dl.verification_status END
  ) ORDER BY dl.form_type), '[]'::jsonb)
  INTO v_licences
  FROM drug_licences dl
  WHERE dl.tenant_id = v_tenant.id;

  -- Prefer currently checked-in pharmacist, fallback to primary active pharmacist
  SELECT jsonb_build_object(
    'full_name', p.full_name,
    'qualification', p.qualification,
    'upspc_reg_no', p.upspc_reg_no,
    'upspc_valid_upto', p.upspc_valid_upto,
    'photo_url', p.photo_url,
    'is_on_duty', p.is_on_duty,
    'otp_verified', (p.otp_consent_verified_at IS NOT NULL)
  )
  INTO v_on_duty
  FROM pharmacists p
  WHERE p.tenant_id = v_tenant.id AND p.is_active = true
  ORDER BY p.is_on_duty DESC, p.is_primary DESC, p.created_at ASC
  LIMIT 1;

  -- STRICT MODE SPLIT:
  -- Hospital returns 4-category catalog with Net Landed PTR (Incl. GST), PTC, MRP, Spread & batches.
  -- Retail STRIPS all PTR, PTC, MRP, GST, scheme, and batch cost fields completely.
  IF v_tenant.pharmacy_type = 'hospital' THEN
    SELECT COALESCE(jsonb_agg(item ORDER BY item->>'category', item->>'brand_name'), '[]'::jsonb)
    INTO v_catalog
    FROM (
      SELECT jsonb_build_object(
        'category', b.category,
        'brand_name', b.brand_name,
        'generic_salt', b.generic_salt,
        'dosage_form', b.dosage_form,
        'pack_size', b.pack_size,
        'manufacturer_name', b.manufacturer_name,
        'marketer_name', b.marketer_name,
        'stock_status', CASE
          WHEN SUM(b.quantity_available) = 0 THEN 'OUT_OF_STOCK'
          WHEN SUM(b.quantity_available) <= MAX(b.low_stock_threshold) THEN 'LOW_STOCK'
          ELSE 'IN_STOCK'
        END,
        'net_effective_ptr', (ARRAY_AGG(b.net_effective_ptr ORDER BY b.expiry_date ASC))[1],
        'ptc_price', (ARRAY_AGG(b.ptc_price ORDER BY b.expiry_date ASC))[1],
        'mrp', (ARRAY_AGG(b.mrp ORDER BY b.expiry_date ASC))[1],
        'gst_slab', (ARRAY_AGG(b.gst_slab ORDER BY b.expiry_date ASC))[1],
        'spread_amount', ROUND((ARRAY_AGG(b.ptc_price ORDER BY b.expiry_date ASC))[1] - (ARRAY_AGG(b.net_effective_ptr ORDER BY b.expiry_date ASC))[1], 2),
        'spread_pct', CASE
          WHEN (ARRAY_AGG(b.net_effective_ptr ORDER BY b.expiry_date ASC))[1] > 0
          THEN ROUND((((ARRAY_AGG(b.ptc_price ORDER BY b.expiry_date ASC))[1] - (ARRAY_AGG(b.net_effective_ptr ORDER BY b.expiry_date ASC))[1]) / (ARRAY_AGG(b.net_effective_ptr ORDER BY b.expiry_date ASC))[1]) * 100, 1)
          ELSE 0
        END,
        'active_batch_count', COUNT(*),
        'batches', jsonb_agg(jsonb_build_object(
          'batch_no', b.batch_no,
          'expiry_date', b.expiry_date,
          'invoice_ptr', b.invoice_ptr,
          'gst_slab', b.gst_slab,
          'trade_discount_pct', b.trade_discount_pct,
          'scheme_paid_qty', b.scheme_paid_qty,
          'scheme_free_qty', b.scheme_free_qty,
          'gst_inclusive_ptr', b.gst_inclusive_ptr,
          'net_effective_ptr', b.net_effective_ptr,
          'ptc_price', b.ptc_price,
          'mrp', b.mrp,
          'stock_status', CASE
            WHEN b.quantity_available = 0 THEN 'OUT_OF_STOCK'
            WHEN b.quantity_available <= b.low_stock_threshold THEN 'LOW_STOCK'
            ELSE 'IN_STOCK'
          END
        ) ORDER BY b.expiry_date ASC)
      ) AS item
      FROM inventory_batches b
      WHERE b.tenant_id = v_tenant.id
        AND b.is_expired_quarantined = false
        AND b.expiry_date >= CURRENT_DATE
      GROUP BY b.category, b.brand_name, b.generic_salt, b.dosage_form, b.pack_size, b.manufacturer_name, b.marketer_name
    ) sub;
  ELSE
    SELECT COALESCE(jsonb_agg(item ORDER BY item->>'brand_name'), '[]'::jsonb)
    INTO v_catalog
    FROM (
      SELECT jsonb_build_object(
        'category', b.category,
        'brand_name', b.brand_name,
        'generic_salt', b.generic_salt,
        'dosage_form', b.dosage_form,
        'pack_size', b.pack_size,
        'manufacturer_name', b.manufacturer_name,
        'stock_status', CASE
          WHEN SUM(b.quantity_available) = 0 THEN 'OUT_OF_STOCK'
          WHEN SUM(b.quantity_available) <= MAX(b.low_stock_threshold) THEN 'LOW_STOCK'
          ELSE 'IN_STOCK'
        END
      ) AS item
      FROM inventory_batches b
      WHERE b.tenant_id = v_tenant.id
        AND b.is_expired_quarantined = false
        AND b.expiry_date >= CURRENT_DATE
      GROUP BY b.category, b.brand_name, b.generic_salt, b.dosage_form, b.pack_size, b.manufacturer_name
    ) sub;
  END IF;

  RETURN jsonb_build_object(
    'version', COALESCE(v_version, 1),
    'tenant', jsonb_build_object(
      'firm_legal_name', v_tenant.firm_legal_name,
      'display_name_en', v_tenant.display_name_en,
      'display_name_hi', v_tenant.display_name_hi,
      'pharmacy_type', v_tenant.pharmacy_type,
      'slug', v_tenant.slug,
      'premises_address', v_tenant.premises_address,
      'district_code', v_tenant.district_code,
      'district_name_en', COALESCE(v_district.name_en, v_tenant.district_code),
      'district_name_hi', COALESCE(v_district.name_hi, v_tenant.district_code),
      'pincode', v_tenant.pincode,
      'operating_hours', v_tenant.operating_hours,
      'logo_url', v_tenant.logo_url,
      'last_stock_updated_at', v_tenant.last_stock_updated_at,
      'compliance_state', v_tenant.compliance_state,
      'whatsapp_number', v_tenant.whatsapp_number,
      'enable_whatsapp_inquiry', v_tenant.enable_whatsapp_inquiry
    ),
    'licences', v_licences,
    'on_duty_pharmacist', v_on_duty,
    'catalog', v_catalog
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

REVOKE ALL ON FUNCTION get_public_storefront(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_public_storefront(TEXT) TO anon, authenticated;

-- ============================================================================
-- 12. ATOMIC MUTATION RPCs (Shift Toggle, Batch Commit, Expiry Quarantine)
-- ============================================================================
CREATE OR REPLACE FUNCTION toggle_pharmacist_shift(p_pharmacist_id UUID, p_action TEXT)
RETURNS JSONB AS $$
DECLARE
  v_tenant_id UUID;
  v_target RECORD;
BEGIN
  v_tenant_id := current_user_tenant_id();
  IF v_tenant_id IS NULL AND NOT is_super_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_target FROM pharmacists WHERE id = p_pharmacist_id AND (tenant_id = v_tenant_id OR is_super_admin());
  IF v_target.id IS NULL THEN
    RAISE EXCEPTION 'Pharmacist not found in tenant scope';
  END IF;

  IF p_action = 'check_in' THEN
    -- Check out any currently active pharmacist in this branch atomically
    UPDATE pharmacist_shift_logs SET checked_out_at = now()
      WHERE tenant_id = v_target.tenant_id AND checked_out_at IS NULL;
    UPDATE pharmacists SET is_on_duty = false WHERE tenant_id = v_target.tenant_id AND is_on_duty = true;
    UPDATE pharmacists SET is_on_duty = true WHERE id = v_target.id;
    INSERT INTO pharmacist_shift_logs (tenant_id, pharmacist_id, checked_in_at, verification_method)
      VALUES (v_target.tenant_id, v_target.id, now(), 'dashboard');
  ELSIF p_action = 'check_out' THEN
    UPDATE pharmacists SET is_on_duty = false WHERE id = v_target.id;
    UPDATE pharmacist_shift_logs SET checked_out_at = now()
      WHERE tenant_id = v_target.tenant_id AND pharmacist_id = v_target.id AND checked_out_at IS NULL;
  ELSE
    RAISE EXCEPTION 'Invalid shift action: %', p_action;
  END IF;

  INSERT INTO compliance_audit_logs (tenant_id, event_type, actor_user_id, metadata)
  VALUES (v_target.tenant_id, 'PHARMACIST_SHIFT_SWAP', auth.uid(), jsonb_build_object(
    'pharmacist_id', v_target.id,
    'pharmacist_name', v_target.full_name,
    'upspc_reg_no', v_target.upspc_reg_no,
    'action', p_action
  ));

  PERFORM bump_storefront_version(v_target.tenant_id, 'shift_swap');

  RETURN jsonb_build_object('ok', true, 'pharmacist_id', v_target.id, 'action', p_action);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION toggle_pharmacist_shift(UUID, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION quarantine_expired_batches()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  WITH updated AS (
    UPDATE inventory_batches
    SET is_expired_quarantined = true, updated_at = now()
    WHERE is_expired_quarantined = false AND expiry_date < CURRENT_DATE
    RETURNING tenant_id
  )
  SELECT COUNT(*) INTO v_count FROM updated;

  -- Refresh compliance state for stale active tenants
  UPDATE tenants SET compliance_state = 'NON_COMPLIANT_RED'
    WHERE is_public_active = true AND last_stock_updated_at < now() - interval '168 hours';
  UPDATE tenants SET compliance_state = 'WARNING_AMBER'
    WHERE is_public_active = true AND last_stock_updated_at < now() - interval '120 hours'
      AND last_stock_updated_at >= now() - interval '168 hours';
  UPDATE tenants SET compliance_state = 'COMPLIANT_GREEN'
    WHERE is_public_active = true AND last_stock_updated_at >= now() - interval '120 hours';

  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Atomic bulk batch import RPC (used by Excel Bridge and manual bulk updates)
CREATE OR REPLACE FUNCTION commit_excel_batches(
  p_filename TEXT,
  p_erp_preset TEXT,
  p_mapping_config JSONB,
  p_rows JSONB,
  p_total_rows INTEGER,
  p_quarantined_rows INTEGER,
  p_enriched_rows INTEGER
)
RETURNS JSONB AS $$
DECLARE
  v_tenant_id UUID;
  v_role user_role_enum;
  v_row JSONB;
  v_committed INTEGER := 0;
BEGIN
  v_tenant_id := current_user_tenant_id();
  v_role := current_user_role();
  IF v_tenant_id IS NULL OR v_role NOT IN ('owner', 'super_admin') THEN
    RAISE EXCEPTION 'Only pharmacy owners can commit stock imports';
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
    INSERT INTO inventory_batches (
      tenant_id, category, brand_name, generic_salt, dosage_form, pack_size,
      manufacturer_name, marketer_name, hsn_code, drug_schedule,
      batch_no, expiry_date, invoice_ptr, gst_slab, trade_discount_pct,
      scheme_paid_qty, scheme_free_qty, ptc_price, mrp,
      quantity_available, low_stock_threshold, rack_location, supplier_invoice_ref
    ) VALUES (
      v_tenant_id,
      COALESCE((v_row->>'category')::product_category_enum, 'medicine'),
      TRIM(v_row->>'brand_name'),
      TRIM(v_row->>'generic_salt'),
      NULLIF(TRIM(v_row->>'dosage_form'), ''),
      COALESCE(NULLIF(TRIM(v_row->>'pack_size'), ''), 'Pack of 1'),
      COALESCE(NULLIF(TRIM(v_row->>'manufacturer_name'), ''), 'Unspecified'),
      NULLIF(TRIM(v_row->>'marketer_name'), ''),
      COALESCE(NULLIF(TRIM(v_row->>'hsn_code'), ''), '3004'),
      COALESCE((v_row->>'drug_schedule')::drug_schedule_enum, 'h'),
      TRIM(v_row->>'batch_no'),
      (v_row->>'expiry_date')::DATE,
      COALESCE((v_row->>'invoice_ptr')::NUMERIC, 0),
      COALESCE((v_row->>'gst_slab')::NUMERIC, 12),
      COALESCE((v_row->>'trade_discount_pct')::NUMERIC, 0),
      GREATEST(COALESCE((v_row->>'scheme_paid_qty')::NUMERIC, 1), 1),
      GREATEST(COALESCE((v_row->>'scheme_free_qty')::NUMERIC, 0), 0),
      COALESCE((v_row->>'ptc_price')::NUMERIC, 0),
      GREATEST(COALESCE((v_row->>'mrp')::NUMERIC, 0), COALESCE((v_row->>'ptc_price')::NUMERIC, 0)),
      GREATEST(COALESCE((v_row->>'quantity_available')::INTEGER, 0), 0),
      GREATEST(COALESCE((v_row->>'low_stock_threshold')::INTEGER, 10), 0),
      NULLIF(TRIM(v_row->>'rack_location'), ''),
      NULLIF(TRIM(v_row->>'supplier_invoice_ref'), '')
    )
    ON CONFLICT (tenant_id, brand_name, pack_size, batch_no) DO UPDATE SET
      category = EXCLUDED.category,
      generic_salt = EXCLUDED.generic_salt,
      manufacturer_name = EXCLUDED.manufacturer_name,
      expiry_date = EXCLUDED.expiry_date,
      invoice_ptr = EXCLUDED.invoice_ptr,
      gst_slab = EXCLUDED.gst_slab,
      trade_discount_pct = EXCLUDED.trade_discount_pct,
      scheme_paid_qty = EXCLUDED.scheme_paid_qty,
      scheme_free_qty = EXCLUDED.scheme_free_qty,
      ptc_price = EXCLUDED.ptc_price,
      mrp = EXCLUDED.mrp,
      quantity_available = EXCLUDED.quantity_available,
      low_stock_threshold = EXCLUDED.low_stock_threshold,
      rack_location = EXCLUDED.rack_location,
      supplier_invoice_ref = EXCLUDED.supplier_invoice_ref,
      is_expired_quarantined = (EXCLUDED.expiry_date < CURRENT_DATE);

    v_committed := v_committed + 1;
  END LOOP;

  UPDATE tenants
  SET last_stock_updated_at = now(), compliance_state = 'COMPLIANT_GREEN', updated_at = now()
  WHERE id = v_tenant_id;

  INSERT INTO excel_import_jobs (
    tenant_id, uploaded_by, filename, erp_preset, mapping_config,
    status, total_rows, committed_rows, quarantined_rows, enriched_rows
  ) VALUES (
    v_tenant_id, auth.uid(), p_filename, p_erp_preset, p_mapping_config,
    'completed', p_total_rows, v_committed, p_quarantined_rows, p_enriched_rows
  );

  INSERT INTO compliance_audit_logs (tenant_id, event_type, actor_user_id, sku_count_published, metadata)
  VALUES (v_tenant_id, 'STOCK_SYNC_EXCEL', auth.uid(), v_committed, jsonb_build_object(
    'filename', p_filename,
    'erp_preset', p_erp_preset,
    'quarantined_rows', p_quarantined_rows,
    'enriched_rows', p_enriched_rows
  ));

  PERFORM bump_storefront_version(v_tenant_id, 'excel_import');

  RETURN jsonb_build_object('committed', v_committed, 'quarantined', p_quarantined_rows);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION commit_excel_batches(TEXT, TEXT, JSONB, JSONB, INTEGER, INTEGER, INTEGER) TO authenticated;

-- Enable Realtime ONLY on public_storefront_versions (zero PII/pricing) and tenant-RLS-scoped tables
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public_storefront_versions;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE inventory_batches;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE pharmacists;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
