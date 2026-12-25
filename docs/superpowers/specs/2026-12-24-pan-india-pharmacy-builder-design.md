# Pan-India Multi-Tenant Pharmacy Website Builder & Real-Time Compliance SaaS — Design Spec

**Date:** 2026-12-24  
**Status:** Draft for User Review  
**Codebase:** `RxRegister` (Next.js 15 App Router + TypeScript + Tailwind CSS v4 + Supabase + MedusaJS v2)  
**Target Hosting:** Localhost (`Next.js` + `MedusaJS v2` + `Redis` + `Supabase/Postgres`) -> Production on **Oracle Cloud (OCI)** via Docker Compose + Caddy/Nginx

---

## 1. Product Goal & Scope

Build a pan-India multi-tenant SaaS platform where **any licensed retail chemist, hospital pharmacy, or pharmacy chain across any Indian State/UT** (starting with Uttar Pradesh, Maharashtra, and extensible to all 36 States/UTs) can:

1. **Create an account instantly without magic-link emails** (Email + Password primary signup/login; optional Mobile OTP; Super Admin password reset).
2. **Configure their pharmacy compliance profile** (Drug Licences Form 20/21/20B/21B, Registered Pharmacists with photos & State Pharmacy Council registration numbers, State Regulatory Profile, premises address, contact details).
3. **Customize their public website** using pre-defined **Themes, Templates, Color Palettes, Typography, and Section/Field Visibility controls**, with live mobile/desktop preview.
   - The Home page (`/{slug}`) is fully customizable via pre-defined templates and section toggles.
   - Core compliance sub-pages (`/{slug}/license-details`, `/{slug}/registered-pharmacists`, `/{slug}/medicines`, `/{slug}/contact`) maintain a consistent, inspection-safe structure while automatically inheriting the tenant's chosen brand colors, logo, and fonts.
4. **Display all public content in 3 languages**:
   - **English (`en`)**
   - **Hindi (`hi`)**
   - **State Native Language** (dynamically mapped from the pharmacy's state, e.g., Marathi `mr` for Maharashtra, Bengali `bn` for West Bengal, Tamil `ta`, Telugu `te`, Gujarati `gu`, Kannada `kn`, Malayalam `ml`, Punjabi `pa`, Odia `or`, etc.).
5. **Manage real-time inventory** powered by **MedusaJS v2** (isolated per pharmacy via Sales Channels, Stock Locations, Batch Variants, and PTR/PTC Price Lists) + **Smart Excel/CSV Importer** (Marg, Busy, Tally, generic CSV) + **Supabase Realtime** live stock updates on public storefronts.
6. **Publish immediately on our shared domain** (`https://<domain>/{slug}`), with a **"Talk to Us / Request Custom Domain"** workflow inside the Client Admin Panel so the platform owner's team can build bespoke websites or connect custom domains.
7. **Operate two dedicated admin panels:**
   - **Client Admin Panel (`/dashboard/*`)** for pharmacy owners.
   - **Super Admin Panel (`/admin/*`)** for the platform owner.

---

## 2. Reverse-Engineered Baseline & Enhancements

Based on live inspection of `https://balajipharmacydeoria.in/`:

| Capability | `balajipharmacydeoria.in` Baseline | Our Pan-India SaaS Enhancement |
|---|---|---|
| **Public Routes** | `/`, `/license-details`, `/registered-pharmacists`, `/medicines`, `/contact` | `/{slug}`, `/{slug}/license-details`, `/{slug}/registered-pharmacists`, `/{slug}/medicines`, `/{slug}/contact` + printable QR Standee PDF |
| **Licence Details** | Form 20 & Form 21 cards (Pharmacy Name, DL No., Holder, Premises Address, Type, Issuing Authority, Issue Date, Expiry, Last Updated) | Same fields + Form 20B/21B support + multi-state Issuing Authority & Circular Citation + expiry alerts |
| **Pharmacists** | Photo, Name, Qualification, Status (`Currently Appointed`), Reg No., Council, Last Updated | Same fields + 1-tap `On Duty` shift toggle + platform-wide duplicate Reg No. detection |
| **Medicines & Stock** | Search, Availability (`In stock`/`Limited stock`), Sort (`Name`, `Qty`, `MRP`), Table (`Medicine`, `Availability`, `Qty`, `MRP`, `Purchase rate`), `updated` timestamp | Adds **Generic Name (Salt)**, **Manufacturer**, **4 Categories** (`Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`), **PTR & PTC & MRP** (masked in `retail` mode, visible in `hospital` mode), **Real-time WebSocket updates**, and **1-tap Weekly Stock Attestation** |
| **Languages** | English only | **3-language switcher**: English + Hindi + State Native Language |
| **Theming** | Fixed single PHP/Bootstrap theme (`#0B7A4B`) | 5+ pre-defined themes, customizable colors/fonts/sections, live preview |
| **Admin** | Single-site `/admin/login.php` | Multi-tenant **Client Admin (`/dashboard`)** + **Super Admin (`/admin`)** |

---

## 3. High-Level Architecture

```
[Public Browser / QR Scan] ──▶ Next.js 15 App Router (/{slug}/*)
                                  ├── Reads site_config + compliance header from PostgreSQL/Supabase
                                  ├── Subscribes to Supabase Realtime (public_storefront_versions)
                                  └── Queries MedusaJS v2 Store API (scoped by publishable_api_key + sales_channel_id)

[Client Admin /dashboard]  ──▶ Next.js Server Actions / API Routes
                                  ├── Auth: Email+Password (instant, no magic email) + optional Mobile OTP
                                  ├── Website Builder: updates tenants.site_config (JSONB)
                                  ├── Inventory & Excel Upload: writes to Supabase + syncs to MedusaJS v2 Admin API
                                  └── Custom Domain Request: inserts into custom_domain_requests

[Super Admin /admin]       ──▶ Protected by user_profiles.role = 'super_admin'
                                  ├── Tenant KYC & Duplicate Pharmacist Reg No. Audit
                                  ├── State Regulatory Profiles & Language Packs
                                  ├── Password Resets (via Supabase Admin API)
                                  └── Custom Domain / Bespoke Build Request Pipeline
```

### Multi-Tenant Isolation
- **PostgreSQL / Supabase:** Every tenant-scoped table (`tenants`, `drug_licences`, `pharmacists`, `inventory_batches`, `compliance_audit_logs`, `custom_domain_requests`) enforces `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`.
- **MedusaJS v2:** Every pharmacy branch maps 1:1 to a Medusa `Sales Channel` (`medusa_sales_channel_id`), `Stock Location` (`medusa_stock_location_id`), and `Publishable API Key`.
  - Retail tenants: `ptr_price` and `ptc_price` are stripped from public API responses (`get_public_storefront` / Medusa Store projection).
  - Hospital tenants: `ptr_price`, `ptc_price`, `mrp`, `generic_salt`, `manufacturer`, and all 4 categories are exposed publicly.

---

## 4. Data Model Additions (Extending Existing Schema)

1. **`state_regulatory_profiles`:**
   - `state_code` (PK, e.g. `UP`, `MH`, `DL`, `KA`, `TN`, `WB`, `GJ`, `RJ`, `MP`, `BR`, ...)
   - `state_name`, `native_language_code` (`mr`, `bn`, `ta`, ...), `native_language_name`
   - `authority_name` (e.g., `FSDA Uttar Pradesh`, `FDA Maharashtra`), `pharmacy_council_name` (`UPSPC`, `MSPC`, ...)
   - `circular_reference`, `districts` (`jsonb`), `is_active`
2. **`tenants` additions:**
   - `state_code` (FK -> `state_regulatory_profiles`)
   - `medusa_sales_channel_id`, `medusa_stock_location_id`, `medusa_publishable_key`
   - `site_config` (`jsonb`: `themeId`, `palette`, `typography`, `heroVariant`, `sections[]`, `fieldVisibility`, `customCopy` keyed by `en`/`hi`/native)
   - `custom_domain` (nullable), `domain_status` (`shared` | `requested` | `connected`)
3. **`custom_domain_requests`:**
   - `id`, `tenant_id`, `requested_domain`, `requirements_note`, `contact_phone`, `status` (`new` | `in_progress` | `completed` | `declined`), `admin_notes`, `created_at`
4. **`theme_presets`:**
   - `id`, `slug`, `name`, `description`, `preview_tokens` (`jsonb`), `default_sections` (`jsonb`), `is_active`

---

## 5. Authentication Flow (No Magic Email)

- **Primary Sign-Up / Sign-In (`/login`):**
  - Email + Password using `supabase.auth.signUp()` / `signInWithPassword()` with instant session activation (email confirmation disabled in Supabase Auth config so users are never blocked by magic-link emails).
- **Optional Mobile OTP:**
  - Phone + 6-digit OTP toggle on `/login` for shop owners who prefer mobile login.
- **Super Admin Password Reset:**
  - Super Admin can trigger a direct password reset for any tenant user from `/admin`, matching the workflow seen on `balajipharmacydeoria.in`.

---

## 6. 3-Language i18n Architecture

- Storefront accepts `?lang=en|hi|<native>` (persisted in cookie/state).
- Static regulatory & UI strings live in `src/lib/i18n/` with modular dictionaries per language (`en`, `hi`, `mr`, `gu`, `bn`, `ta`, `te`, `kn`, `ml`, `pa`, `or`, plus fallback to `en`/`hi` if a smaller UT has no separate pack yet).
- Client-editable fields (Tagline, About, Announcement, Contact note) support per-language overrides in `tenants.site_config.customCopy`.

---

## 7. Real-Time Inventory & MedusaJS v2 Sync

- **Dual-Write / Outbox Sync:**
  - When a client adds/edits a medicine or uploads an Excel/CSV file (`/dashboard/import` or `/dashboard/inventory`), Next.js writes batches to Supabase `inventory_batches`, updates `public_storefront_versions` (triggering Supabase Realtime on open QR tabs), and syncs products/variants/inventory-levels/price-lists to **MedusaJS v2** via its Admin API.
- **Real-Time Checks:**
  - Public `/[branchSlug]` and `/[branchSlug]/medicines` subscribe to `public_storefront_versions` via Supabase Realtime so stock status (`In Stock`, `Limited Stock`, `Out of Stock`) and quantities/rates refresh live without page reload.

---

## 8. Oracle Cloud (OCI) & Localhost Deployment Topology

- **`docker-compose.yml`** defines:
  - `web` (Next.js 15 App)
  - `medusa` (MedusaJS v2 Server + Worker)
  - `redis` (Upstash-compatible / Redis 7 Alpine for Medusa event bus & cache)
  - `caddy` (Automatic Let's Encrypt HTTPS reverse proxy on OCI)
- PostgreSQL & Auth/Storage/Realtime connect to Supabase (or self-hosted Supabase/Postgres on OCI).

---

## 9. Design System Library (`docs/design-systems/`)

All visual themes, templates, components, and both admin dashboards are documented in `docs/design-systems/`:
- `MASTER.md`
- `themes/` (5 pre-defined storefront themes)
- `templates/storefront-templates.md`
- `components/ui-components.md`
- `dashboards/client-admin-dashboard.md`
- `dashboards/super-admin-dashboard.md`
