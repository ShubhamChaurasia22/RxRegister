-- Migration 0007: Allow Pan-India districts (drop UP-only FK and widen district_code to TEXT)

ALTER TABLE tenants DROP CONSTRAINT IF EXISTS tenants_district_code_fkey;
ALTER TABLE tenants ALTER COLUMN district_code TYPE TEXT;
