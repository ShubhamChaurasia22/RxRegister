-- Pan-India Pharmacy Website Builder, 3-Language State Profiles & Custom Domain Requests
-- Migration 0004

-- ============================================================================
-- 1. STATE REGULATORY PROFILES (All Indian States & Union Territories)
-- ============================================================================
CREATE TABLE IF NOT EXISTS state_regulatory_profiles (
  state_code VARCHAR(4) PRIMARY KEY,
  state_name TEXT NOT NULL,
  native_language_code VARCHAR(8) NOT NULL,
  native_language_name TEXT NOT NULL,
  authority_name TEXT NOT NULL,
  pharmacy_council_name TEXT NOT NULL,
  circular_reference TEXT NOT NULL,
  districts JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO state_regulatory_profiles (
  state_code, state_name, native_language_code, native_language_name,
  authority_name, pharmacy_council_name, circular_reference, districts
) VALUES
  ('UP', 'Uttar Pradesh', 'hi', 'हिन्दी', 'Food Safety and Drug Administration (FSDA), Uttar Pradesh', 'Uttar Pradesh State Pharmacy Council (UPSPC)', 'FSDA/OC/2026-27/3208', '["Lucknow","Kanpur Nagar","Gautam Buddha Nagar (Noida)","Ghaziabad","Varanasi","Prayagraj","Agra","Meerut","Gorakhpur","Deoria","Bareilly","Aligarh"]'::jsonb),
  ('MH', 'Maharashtra', 'mr', 'मराठी', 'Food and Drug Administration (FDA), Maharashtra', 'Maharashtra State Pharmacy Council (MSPC)', 'FDA-MH/PHARMA/2026', '["Mumbai City","Mumbai Suburban","Pune","Nagpur","Thane","Nashik","Chhatrapati Sambhajinagar","Kolhapur","Solapur","Satara"]'::jsonb),
  ('DL', 'Delhi', 'hi', 'हिन्दी', 'Drugs Control Department, Govt. of NCT of Delhi', 'Delhi Pharmacy Council (DPC)', 'DCDC/DL/2026', '["Central Delhi","New Delhi","South Delhi","North Delhi","East Delhi","West Delhi","Dwarka","Rohini"]'::jsonb),
  ('KA', 'Karnataka', 'kn', 'ಕನ್ನಡ', 'Drugs Control Department, Karnataka', 'Karnataka State Pharmacy Council (KSPC)', 'DCD-KA/2026', '["Bengaluru Urban","Bengaluru Rural","Mysuru","Mangaluru (Dakshina Kannada)","Hubballi-Dharwad","Belagavi","Kalaburagi"]'::jsonb),
  ('TN', 'Tamil Nadu', 'ta', 'தமிழ்', 'Directorate of Drugs Control, Tamil Nadu', 'Tamil Nadu Pharmacy Council (TNPC)', 'DDC-TN/2026', '["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Vellore"]'::jsonb),
  ('GJ', 'Gujarat', 'gu', 'ગુજરાતી', 'Food and Drugs Control Administration (FDCA), Gujarat', 'Gujarat State Pharmacy Council (GSPC)', 'FDCA-GJ/2026', '["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Bhavnagar","Jamnagar"]'::jsonb),
  ('WB', 'West Bengal', 'bn', 'বাংলা', 'Directorate of Drugs Control, West Bengal', 'West Bengal Pharmacy Council (WBPC)', 'DDC-WB/2026', '["Kolkata","Howrah","North 24 Parganas","South 24 Parganas","Darjeeling","Siliguri","Paschim Bardhaman"]'::jsonb),
  ('TG', 'Telangana', 'te', 'తెలుగు', 'Drugs Control Administration (DCA), Telangana', 'Telangana State Pharmacy Council (TSPC)', 'DCA-TG/2026', '["Hyderabad","Rangareddy","Medchal-Malkajgiri","Warangal","Nizamabad","Karimnagar"]'::jsonb),
  ('AP', 'Andhra Pradesh', 'te', 'తెలుగు', 'Drugs Control Administration (DCA), Andhra Pradesh', 'Andhra Pradesh Pharmacy Council (APPC)', 'DCA-AP/2026', '["Visakhapatnam","Vijayawada (NTR)","Guntur","Tirupati","Kurnool","Nellore"]'::jsonb),
  ('KL', 'Kerala', 'ml', 'മലയാളം', 'Drugs Control Department, Kerala', 'Kerala State Pharmacy Council (KSPC)', 'DCD-KL/2026', '["Thiruvananthapuram","Ernakulam (Kochi)","Kozhikode","Thrissur","Kollam","Kannur"]'::jsonb),
  ('PB', 'Punjab', 'pa', 'ਪੰਜਾਬੀ', 'Food and Drug Administration (FDA), Punjab', 'Punjab State Pharmacy Council (PSPC)', 'FDA-PB/2026', '["Ludhiana","Amritsar","Jalandhar","Patiala","SAS Nagar (Mohali)","Bathinda"]'::jsonb),
  ('OR', 'Odisha', 'or', 'ଓଡ଼ିଆ', 'Directorate of Drugs Control, Odisha', 'Odisha State Pharmacy Council (OSPC)', 'DDC-OR/2026', '["Khordha (Bhubaneswar)","Cuttack","Sundargarh (Rourkela)","Ganjam","Puri","Sambalpur"]'::jsonb),
  ('RJ', 'Rajasthan', 'hi', 'हिन्दी', 'Drug Control Organization, Rajasthan', 'Rajasthan Pharmacy Council (RPC)', 'DCO-RJ/2026', '["Jaipur","Jodhpur","Udaipur","Kota","Ajmer","Bikaner","Alwar"]'::jsonb),
  ('MP', 'Madhya Pradesh', 'hi', 'हिन्दी', 'Food and Drug Administration (FDA), Madhya Pradesh', 'Madhya Pradesh State Pharmacy Council', 'FDA-MP/2026', '["Indore","Bhopal","Gwalior","Jabalpur","Ujjain","Rewa","Sagar"]'::jsonb),
  ('BR', 'Bihar', 'hi', 'हिन्दी', 'State Drug Control Directorate, Bihar', 'Bihar State Pharmacy Council', 'SDCD-BR/2026', '["Patna","Gaya","Muzaffarpur","Bhagalpur","Darbhanga","Purnia"]'::jsonb),
  ('HR', 'Haryana', 'hi', 'हिन्दी', 'Food and Drugs Administration (FDA), Haryana', 'Haryana State Pharmacy Council', 'FDA-HR/2026', '["Gurugram","Faridabad","Panipat","Ambala","Hisar","Rohtak","Karnal"]'::jsonb)
ON CONFLICT (state_code) DO UPDATE SET
  state_name = EXCLUDED.state_name,
  native_language_code = EXCLUDED.native_language_code,
  native_language_name = EXCLUDED.native_language_name,
  authority_name = EXCLUDED.authority_name,
  pharmacy_council_name = EXCLUDED.pharmacy_council_name,
  circular_reference = EXCLUDED.circular_reference,
  districts = EXCLUDED.districts;

ALTER TABLE state_regulatory_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS state_profiles_public_read ON state_regulatory_profiles;
CREATE POLICY state_profiles_public_read ON state_regulatory_profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS state_profiles_super_admin_write ON state_regulatory_profiles;
CREATE POLICY state_profiles_super_admin_write ON state_regulatory_profiles FOR ALL USING (is_super_admin());

-- ============================================================================
-- 2. TENANTS EXTENSIONS (Pan-India, Site Config Builder, Domains)
-- ============================================================================
ALTER TABLE tenants
  ADD COLUMN IF NOT EXISTS state_code VARCHAR(4) NOT NULL DEFAULT 'UP' REFERENCES state_regulatory_profiles(state_code),
  ADD COLUMN IF NOT EXISTS contact_email TEXT,
  ADD COLUMN IF NOT EXISTS custom_domain TEXT,
  ADD COLUMN IF NOT EXISTS domain_status TEXT NOT NULL DEFAULT 'shared' CHECK (domain_status IN ('shared', 'requested', 'connected')),
  ADD COLUMN IF NOT EXISTS site_config JSONB NOT NULL DEFAULT '{
    "themeId": "clinical-trust-green",
    "heroVariant": "split-summary",
    "colorMode": "light",
    "palette": {
      "primary": "#0B7A4B",
      "secondary": "#E6F4EE",
      "accent": "#059669"
    },
    "typography": {
      "headingFont": "Baloo 2",
      "bodyFont": "Mukta"
    },
    "sections": [
      {"id": "hero", "visible": true, "order": 1},
      {"id": "license_summary", "visible": true, "order": 2},
      {"id": "pharmacists_grid", "visible": true, "order": 3},
      {"id": "featured_stock", "visible": true, "order": 4},
      {"id": "faq", "visible": true, "order": 5},
      {"id": "contact_map", "visible": true, "order": 6}
    ],
    "fieldVisibility": {
      "showPhoneInHeader": true,
      "showEmailInContact": true,
      "showWhatsappCta": true,
      "showStockQuantity": true,
      "showMrpInRetail": true
    },
    "customCopy": {
      "en": {},
      "hi": {},
      "native": {}
    }
  }'::jsonb;

-- ============================================================================
-- 3. CUSTOM DOMAIN & BESPOKE WEBSITE REQUESTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS custom_domain_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  requested_domain TEXT,
  contact_phone TEXT NOT NULL,
  requirements_note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'completed', 'declined')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_domain_requests_tenant ON custom_domain_requests(tenant_id, created_at DESC);

ALTER TABLE custom_domain_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_domain_requests FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS domain_requests_select ON custom_domain_requests;
CREATE POLICY domain_requests_select ON custom_domain_requests FOR SELECT
  USING (is_super_admin() OR tenant_id = current_user_tenant_id());

DROP POLICY IF EXISTS domain_requests_insert ON custom_domain_requests;
CREATE POLICY domain_requests_insert ON custom_domain_requests FOR INSERT
  WITH CHECK (tenant_id = current_user_tenant_id());

DROP POLICY IF EXISTS domain_requests_admin_update ON custom_domain_requests;
CREATE POLICY domain_requests_admin_update ON custom_domain_requests FOR UPDATE
  USING (is_super_admin());

-- ============================================================================
-- 4. UPDATED PUBLIC STOREFRONT RPC (Pan-India, 3-Lang, Site Config, Full Pharmacists)
-- ============================================================================
CREATE OR REPLACE FUNCTION get_public_storefront(p_slug TEXT)
RETURNS JSONB AS $$
DECLARE
  v_tenant RECORD;
  v_district RECORD;
  v_state RECORD;
  v_licences JSONB;
  v_on_duty JSONB;
  v_pharmacists JSONB;
  v_catalog JSONB;
  v_version BIGINT;
  v_show_qty BOOLEAN;
BEGIN
  SELECT
    t.id, t.firm_legal_name, t.display_name_en, t.display_name_hi,
    t.pharmacy_type, t.slug, t.premises_address, t.district_code,
    t.state_code, t.pincode, t.operating_hours, t.logo_url,
    t.last_stock_updated_at, t.compliance_state, t.contact_email,
    t.site_config, t.custom_domain, t.domain_status,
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
  SELECT * INTO v_state FROM state_regulatory_profiles WHERE state_code = v_tenant.state_code;
  SELECT version INTO v_version FROM public_storefront_versions WHERE slug = v_tenant.slug;

  v_show_qty := COALESCE((v_tenant.site_config->'fieldVisibility'->>'showStockQuantity')::boolean, true);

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

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'full_name', p.full_name,
    'qualification', p.qualification,
    'upspc_reg_no', p.upspc_reg_no,
    'upspc_valid_upto', p.upspc_valid_upto,
    'photo_url', p.photo_url,
    'is_on_duty', p.is_on_duty,
    'otp_verified', (p.otp_consent_verified_at IS NOT NULL)
  ) ORDER BY p.is_on_duty DESC, p.is_primary DESC, p.created_at ASC), '[]'::jsonb)
  INTO v_pharmacists
  FROM pharmacists p
  WHERE p.tenant_id = v_tenant.id AND p.is_active = true;

  v_on_duty := COALESCE(v_pharmacists->0, NULL);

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
        'quantity_available', CASE WHEN v_show_qty THEN SUM(b.quantity_available) ELSE NULL END,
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
    -- STRICT RETAIL MODE: PTR & PTC completely stripped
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
        'quantity_available', CASE WHEN v_show_qty THEN SUM(b.quantity_available) ELSE NULL END,
        'mrp', CASE WHEN COALESCE((v_tenant.site_config->'fieldVisibility'->>'showMrpInRetail')::boolean, true) THEN (ARRAY_AGG(b.mrp ORDER BY b.expiry_date ASC))[1] ELSE NULL END,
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
      'state_code', v_tenant.state_code,
      'pincode', v_tenant.pincode,
      'operating_hours', v_tenant.operating_hours,
      'logo_url', v_tenant.logo_url,
      'contact_email', v_tenant.contact_email,
      'last_stock_updated_at', v_tenant.last_stock_updated_at,
      'compliance_state', v_tenant.compliance_state,
      'whatsapp_number', v_tenant.whatsapp_number,
      'enable_whatsapp_inquiry', v_tenant.enable_whatsapp_inquiry,
      'custom_domain', v_tenant.custom_domain,
      'domain_status', v_tenant.domain_status
    ),
    'state_profile', CASE WHEN v_state.state_code IS NOT NULL THEN jsonb_build_object(
      'state_code', v_state.state_code,
      'state_name', v_state.state_name,
      'native_language_code', v_state.native_language_code,
      'native_language_name', v_state.native_language_name,
      'authority_name', v_state.authority_name,
      'pharmacy_council_name', v_state.pharmacy_council_name,
      'circular_reference', v_state.circular_reference
    ) ELSE NULL END,
    'site_config', v_tenant.site_config,
    'licences', v_licences,
    'on_duty_pharmacist', v_on_duty,
    'pharmacists', v_pharmacists,
    'catalog', v_catalog
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;
