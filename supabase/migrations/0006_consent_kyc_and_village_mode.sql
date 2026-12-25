-- Migration 0006: Immutable Digital Consent Ledger, Private KYC Documents & Village Register Photos

ALTER TABLE tenants
  ADD COLUMN IF NOT EXISTS kyc_status TEXT NOT NULL DEFAULT 'pending'
  CHECK (kyc_status IN ('pending', 'verified', 'rejected'));

-- ============================================================================
-- 1. IMMUTABLE CONSENT & DIGITAL SIGNATURE LEDGER (Append-Only)
-- ============================================================================
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  signatory_name TEXT NOT NULL,
  declaration_text TEXT NOT NULL,
  signature_data_url TEXT NOT NULL,
  signature_sha256 TEXT NOT NULL,
  ip_address TEXT NOT NULL DEFAULT 'unknown',
  user_agent TEXT NOT NULL DEFAULT 'unknown',
  consent_version TEXT NOT NULL DEFAULT 'v2026.12-dpdp-itact',
  signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consent_records_tenant ON consent_records(tenant_id, signed_at DESC);

ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS consent_select ON consent_records;
CREATE POLICY consent_select ON consent_records FOR SELECT TO authenticated
  USING (is_super_admin() OR tenant_id = current_user_tenant_id());

DROP POLICY IF EXISTS consent_insert ON consent_records;
CREATE POLICY consent_insert ON consent_records FOR INSERT TO authenticated
  WITH CHECK (tenant_id = current_user_tenant_id());
-- Intentionally NO UPDATE or DELETE policies: append-only legal audit trail.

-- ============================================================================
-- 2. PRIVATE KYC & PAPER REGISTER DOCUMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS kyc_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL CHECK (doc_type IN ('form_20', 'form_21', 'pharmacist_cert', 'shop_photo', 'register_photo')),
  storage_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  rejection_reason TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_kyc_documents_tenant ON kyc_documents(tenant_id, uploaded_at DESC);

ALTER TABLE kyc_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_documents FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS kyc_select ON kyc_documents;
CREATE POLICY kyc_select ON kyc_documents FOR SELECT TO authenticated
  USING (is_super_admin() OR tenant_id = current_user_tenant_id());

DROP POLICY IF EXISTS kyc_insert ON kyc_documents;
CREATE POLICY kyc_insert ON kyc_documents FOR INSERT TO authenticated
  WITH CHECK (tenant_id = current_user_tenant_id());

DROP POLICY IF EXISTS kyc_admin_update ON kyc_documents;
CREATE POLICY kyc_admin_update ON kyc_documents FOR UPDATE TO authenticated
  USING (is_super_admin());
