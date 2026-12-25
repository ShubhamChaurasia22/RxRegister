-- Migration 0003: Support WorkOS AuthKit text user IDs (e.g. 'user_01...') alongside Supabase UUIDs.
-- Safe to run on top of 0001_initial_schema.sql.
-- NOTE: Does NOT weaken RLS. All helper functions and policies continue to isolate tenants via JWT `sub`.

BEGIN;

-- 1. Drop RLS policies that reference UUID user_id / owner_user_id before changing column types
DROP POLICY IF EXISTS profiles_self_read ON user_profiles;
DROP POLICY IF EXISTS profiles_self_update ON user_profiles;
DROP POLICY IF EXISTS orgs_owner_access ON organizations;

-- 2. Drop FK constraints pointing to auth.users(id) (WorkOS users live in WorkOS, not auth.users)
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_owner_user_id_fkey;
ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_user_id_fkey;
ALTER TABLE drug_licences DROP CONSTRAINT IF EXISTS drug_licences_verified_by_fkey;
ALTER TABLE excel_import_jobs DROP CONSTRAINT IF EXISTS excel_import_jobs_uploaded_by_fkey;
ALTER TABLE compliance_audit_logs DROP CONSTRAINT IF EXISTS compliance_audit_logs_actor_user_id_fkey;

-- 3. Convert user ID columns from UUID to TEXT (lossless for existing UUID values)
ALTER TABLE organizations ALTER COLUMN owner_user_id TYPE TEXT USING owner_user_id::TEXT;
ALTER TABLE user_profiles ALTER COLUMN user_id TYPE TEXT USING user_id::TEXT;
ALTER TABLE drug_licences ALTER COLUMN verified_by TYPE TEXT USING verified_by::TEXT;
ALTER TABLE excel_import_jobs ALTER COLUMN uploaded_by TYPE TEXT USING uploaded_by::TEXT;
ALTER TABLE compliance_audit_logs ALTER COLUMN actor_user_id TYPE TEXT USING actor_user_id::TEXT;

-- 4. Helper function returning JWT `sub` as TEXT (works for both WorkOS and Supabase Auth)
CREATE OR REPLACE FUNCTION current_auth_subject()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(NULLIF(auth.jwt() ->> 'sub', ''), auth.uid()::TEXT);
$$;

-- 5. Update tenant/role helper functions to match TEXT user_id
CREATE OR REPLACE FUNCTION current_user_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT tenant_id FROM user_profiles WHERE user_id = current_auth_subject();
$$;

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS user_role_enum LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM user_profiles WHERE user_id = current_auth_subject();
$$;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT role = 'super_admin' FROM user_profiles WHERE user_id = current_auth_subject()), false);
$$;

-- 6. Recreate RLS policies using current_auth_subject() (strict tenant/owner isolation preserved)
CREATE POLICY profiles_self_read ON user_profiles FOR SELECT TO authenticated
  USING (user_id = current_auth_subject() OR is_super_admin());

CREATE POLICY profiles_self_update ON user_profiles FOR UPDATE TO authenticated
  USING (user_id = current_auth_subject())
  WITH CHECK (
    user_id = current_auth_subject()
    AND role = (SELECT p.role FROM user_profiles p WHERE p.user_id = current_auth_subject())
  );

CREATE POLICY orgs_owner_access ON organizations FOR ALL TO authenticated
  USING (owner_user_id = current_auth_subject() OR is_super_admin())
  WITH CHECK (owner_user_id = current_auth_subject() OR is_super_admin());

COMMIT;
