-- ============================================================================
-- 0008_pharmacist_shifts.sql
-- Multi-shift pharmacist scheduling (shift_label, shift_timing) + RPC update
-- ============================================================================

ALTER TABLE pharmacists
  ADD COLUMN IF NOT EXISTS shift_label TEXT NOT NULL DEFAULT 'General Shift',
  ADD COLUMN IF NOT EXISTS shift_timing TEXT NOT NULL DEFAULT '09:00 AM - 09:00 PM';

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
    'otp_verified', (p.otp_consent_verified_at IS NOT NULL),
    'shift_label', COALESCE(p.shift_label, 'General Shift'),
    'shift_timing', COALESCE(p.shift_timing, '09:00 AM - 09:00 PM')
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
