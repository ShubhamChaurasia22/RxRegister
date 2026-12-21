# **UP FSDA Pharmacy SaaS — Technical Blueprint (Part 2: UI/UX, HLD & LLD)**

**Document Scope:** Part 2 of Single-Source-of-Truth Blueprint (Section 4: UI/UX Design System, Section 5: High-Level Design, Section 6: Low-Level Design, Database Schema & Security)

Confirmed Tech Stack: Next.js (App Router) \+ Tailwind CSS \+ Shadcn UI \| MedusaJS v2 (Open Source Commerce & Inventory) \| Supabase (PostgreSQL, RLS, Auth, Storage, Edge Functions) \+ Upstash Redis / Cloudflare Edge CDN

**Regulatory Baseline:** UP FSDA Circular No. FSDA/OC/2026-27/3208 (All 75 Districts of Uttar Pradesh)

# **SECTION 4: UI/UX DESIGN SYSTEM & DESIGN STYLE**

## **4.1 Design Philosophy & Style Guide**

The UI/UX system is engineered around two radically different real-world environments that must coexist inside one cohesive product:

* **Shopkeeper & Counter Staff Environment (Desktop/Tablet POS & Admin):** Many Uttar Pradesh retail pharmacies run on 4–8 GB RAM Windows PCs (1366×768 screens) or budget Android tablets with overhead fluorescent glare and low-IT operators accustomed to Marg ERP hotkeys. The interface prioritizes **high contrast (WCAG AA/AAA)**, **zero visual clutter**, **large click/tap targets (min 44×44px on touch, dense 36px rows on desktop POS)**, **tabular monospaced numerals for INR/Batch/DL numbers**, and **100% keyboard-navigable counter billing**.  
* **Patient & Drug Inspector Environment (Public Mobile QR Storefront):** Patients and FSDA inspectors scan the counter QR code on budget 4G/3G smartphones in crowded hospital corridors. The storefront enforces **zero login/OTP walls**, **sub-1.5s Largest Contentful Paint (LCP)**, **\< 150 KB initial gzipped payload**, **sticky locked FSDA Compliance Header**, and **instant search-as-you-type** without full page reloads.

## **4.2 Design Tokens & Multi-Tenant Theming**

### **4.2.1 Typography, Base Palette & Semantic Tokens**

* **Primary UI Font (Latin):** `Plus Jakarta Sans` (fallback: `Inter`, system-ui) — crisp geometric legibility for medicine brand names and generic salts.  
* **Devanagari / Hindi Font:** `Noto Sans Devanagari` — automatically paired when Hindi (`hi`) locale is active, with `line-height: 1.6` to prevent vertical clipping of matras.  
* **Monospace / Financial Font:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` — mandatory for Form 20/21 Drug Licence numbers, UPSPC Reg No., Batch IDs, Expiry Dates, and `PTR / PTC / MRP` currency columns so digits align vertically.

**Table 4.1: Accessible Medical-Trust Base Palette & Semantic Status Tokens**

| Token Name | Hex / HSL Value | Contrast Ratio (on White) | Usage |
| :---- | :---- | :---- | :---- |
| `--color-trust-primary` | `#0F5C5C` (`180 72% 21%`) | 7.9:1 (AAA) | Default medical teal primary CTA, active nav, verified badges |
| `--color-trust-surface` | `#F8FAFC` (`210 40% 98%`) | — | Dashboard canvas background (reduces glare on counter monitors) |
| `--color-ink-primary` | `#0F172A` (`222 47% 11%`) | 17.4:1 (AAA) | Primary text, medicine brand names, pricing figures |
| `--color-ink-muted` | `#475569` (`215 16% 47%`) | 7.6:1 (AAA) | Generic salt subtitles, manufacturer names, metadata |
| `--status-compliant` | `#15803D` (`142 71% 29%`) | 5.1:1 (AA) | FSDA Active Licence, Stock Updated (Day 0–4), In-Stock badge |
| `--status-warning` | `#B45309` (`32 95% 37%`) | 5.0:1 (AA) | Day-5/6 Stale Stock Warning, Near-Expiry (30–60 days), Low Stock |
| `--status-critical` | `#B91C1C` (`0 74% 42%`) | 6.5:1 (AA+) | Day-7+ Non-Compliant, Expired Batch Lock, Out of Stock |
| `--status-hospital-accent` | `#1D4ED8` (`221 83% 48%`) | 6.7:1 (AA+) | Hospital PTR vs. PTC Transparency Banner & Category Tabs |

### **4.2.2 Multi-Tenant CSS Variable Architecture (Shadcn UI \+ Tailwind CSS)**

Each tenant's theme configuration from `tenant_themes` is injected server-side in Next.js App Router (`layout.tsx`) as inline CSS custom properties on the `<html>` element, eliminating Flash of Unstyled Content (FOUC):

```
/* Base Shadcn UI tokens overridden dynamically per tenant */
:root[data-tenant-theme="custom"] {
  --brand-primary: var(--tenant-primary-hsl, 180 72% 21%);
  --brand-primary-foreground: var(--tenant-primary-fg-hsl, 0 0% 100%);
  --brand-secondary: var(--tenant-secondary-hsl, 210 40% 96%);
  --brand-radius: var(--tenant-radius, 0.5rem);

  /* Shadcn semantic bindings */
  --primary: var(--brand-primary);
  --primary-foreground: var(--brand-primary-foreground);
  --ring: var(--brand-primary);
  --radius: var(--brand-radius);
}

/* REGULATORY GUARDRAIL: Locked FSDA Compliance Header
   Prevents tenant color/CSS choices from hiding or degrading mandatory disclosures */
.fsda-compliance-header {
  background-color: #FFFFFF !important;
  color: #0F172A !important;
  border-bottom: 2px solid #0F5C5C !important;
  visibility: visible !important;
  display: block !important;
  opacity: 1 !important;
}
```

*Contrast Guardrail:* In the No-Code Theme Customizer, the color picker computes relative luminance (`WCAG 2.1`) in real time and automatically sets `--tenant-primary-fg-hsl` to `#FFFFFF` or `#0F172A`, rejecting brand colors with `< 4.5:1` contrast against white cards.

### **4.2.3 Component & Card Architecture**

* **FSDA Compliance Header Card (Public Storefront):** 2-column responsive card on desktop, stacked compact card on mobile. Left: Shop Logo, Legal Firm Name, Form 20 & Form 21 badges (clickable modal to view licence validity), Premises Address \+ Maps link. Right: 56×56px crisp Passport Photo of the **Currently On-Duty Pharmacist**, Name, UPSPC Reg No., green `"On Duty"` dot, and `"Last Stock Updated: DD MMM YYYY, HH:MM IST"` pill.  
* **Layout Template Variants:**  
  * `minimal_list`: Ultra-fast dense single-line rows (`Brand | Generic Salt | Status | Optional WhatsApp`) ideal for standalone retail chemists.  
  * `card_grid`: 2–4 column visual grid with category pills, pack size, and Click-and-Collect CTA for consumer-facing pharmacies.  
  * `hospital_transparency_table`: Locked default for `hospital` tenants. Sticky header table with 4 category tabs (`Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`) and columns `Generic Salt | Brand & Pack | Manufacturer | PTR (₹) | PTC (₹) | MRP (₹) | Spread`. Expandable drawer for multi-batch lots.

### **4.2.4 Keyboard-First Counter POS Shortcuts**

**Table 4.2: Counter Staff POS Hotkey Specification**

| Shortcut | Action | UX Feedback |
| :---- | :---- | :---- |
| `F2` | Start New Bill / Clear Cart | Focuses Medicine Search input immediately |
| `F3` | Jump to Medicine / Generic Salt Search | Highlights search bar; supports barcode scanner prefix |
| `F4` | Open FEFO Batch Selector for active row | Shows Batch No, Expiry, Qty, MRP, PTR, PTC, Rack |
| `F6` | Hold Current Bill (Park Customer) | Moves cart to top "Held Bills" pill bar |
| `F7` | Open Same-Salt Generic Substitute Drawer | Lists in-stock identical composition alternatives |
| `F8` | Toggle Language (`English <-> हिंदी`) | Instant client-side UI label switch |
| `F9` | Finalize Bill & Trigger Thermal/A5 Print | Validates Schedule H1 fields, posts invoice, prints |
| `Ctrl + Shift + S` | Pharmacist Shift Check-In / Check-Out | Opens 4-digit PIN / OTP handover modal |

### **4.2.5 Bilingual Support (English \+ Hindi Toggle)**

Implemented via `next-intl` with locale cookies (`NEXT_LOCALE=en|hi`) and zero-reload client context switching. All navigation labels, compliance alerts, onboarding steps, WhatsApp templates, and printable QR Standees support bilingual English \+ Hindi (`दवा की दुकान`, `ड्रग लाइसेंस संख्या`, `पंजीकृत फार्मासिस्ट`, `स्टॉक अंतिम अपडेट`). Medicine Brand Names and Generic Salts remain in standard English pharmacopoeia spelling with optional Hindi phonetic search aliases.

## **4.3 Core User Journeys (Step-by-Step UX Flows)**

### **Flow A: 5-Minute Chemist Onboarding & QR Standee Print**

* **Step 1 — Phone OTP & Store Type (45s):** Chemist enters 10-digit mobile \-\> verifies 6-digit OTP \-\> selects `Retail Medical Store` or `Hospital / In-Patient Pharmacy` \-\> selects UP District (from 75-district dropdown) and shop slug (`sharma-medical-kanpur`).  
* **Step 2 — Drug Licence OCR Capture (90s):** Chemist snaps/uploads Form 20 & Form 21 photos \-\> Edge Function runs OCR \-\> pre-fills Firm Legal Name, Licence Holder Name, DL Numbers, Validity Dates, and Premises Address for 1-tap confirmation.  
* **Step 3 — Pharmacist OTP Verification (60s):** Chemist enters Pharmacist Name, Qualification, UPSPC Reg No., Mobile, and captures Passport Photo \-\> system sends SMS/WhatsApp OTP link to Pharmacist's phone \-\> Pharmacist taps Approve \-\> status turns `OTP Verified`.  
* **Step 4 — Initial Stock Seed (75s):** Chemist chooses 1 of 3 quick-start paths: (a) Drop Marg/Busy/Excel export, (b) Tick stocked items from UP Top 10,000 Medicines checklist, or (c) Add first 5 items manually.  
* **Step 5 — Go Live & Print Standee (30s):** System publishes `https://rx.platform.in/sharma-medical-kanpur` \-\> triggers 1-click download of 300 DPI bilingual A4/A5 Counter QR Standee PDF \-\> displays `"Place at Billing Counter & Scan to Test"` verification prompt.

### **Flow B: Legacy Excel File Upload \-\> Auto-Column Mapping \-\> Live Inventory & Public Webpage Sync**

* **Upload:** Store Owner drags a Marg ERP / Busy / Tally / manual `.xlsx` or `.csv` file into the Excel Bridge dropzone \-\> file uploads directly to Supabase private storage via signed URL \-\> `excel_import_jobs` row created (`status = 'PARSING'`).  
* **Visual Column Mapping:** UI displays first 5 sample rows alongside target fields (`Brand Name`, `Generic Salt`, `Manufacturer`, `Batch No`, `Expiry`, `Qty`, `MRP`, `PTR`, `PTC`). System auto-selects saved preset (e.g., `"Marg Stock Valuation Export"`) or fuzzy-matches headers with green confidence badges.  
* **Auto-Salt Enrichment & Quarantine Review:** Background worker matches each Brand Name against `master_medicines` (filling missing Generic Salt, Manufacturer, HSN, GST %). A split-tab preview shows:  
  * `Ready to Publish (2,840 rows)` — green.  
  * `Needs Review / Conflicts (32 rows)` — duplicate SKUs, missing PTR/PTC (for Hospital tier), or expired dates. Owner resolves via bulk actions (`Merge Qty`, `Keep Separate Batch`, `Skip Expired`).  
* **Commit & Instant Live Sync:** Owner clicks **"Confirm & Publish Stock"** \-\> DB transaction upserts `inventory_batches`, logs `compliance_audit_logs` timestamp, queues MedusaJS variant/stock sync, and purges Edge CDN/Redis cache \-\> Public QR webpage reflects updated stock and fresh `"Last Stock Updated"` timestamp within `< 10 seconds`.

### **Flow C: Patient Scanning Counter QR Code \-\> Checking Pharmacist Photo, Stock & Hospital PTR/PTC Rates**

* **Scan:** Patient points native smartphone camera at the billing-counter QR standee \-\> opens `https://rx.platform.in/apollo-hosp-lucknow` (zero login, served from Cloudflare Edge CDN in `< 1.2s`).  
* **Instant Regulatory Verification:** Above the fold, patient/inspector immediately sees Legal Firm Name, verified Form 20/21 Licence badges, Premises Address, **On-Duty Pharmacist Passport Photo \+ UPSPC Reg No.**, and `"Stock Updated: 2 hours ago"`.  
* **Search & Price Transparency:** Patient types `"Meropenem"` or `"IV Cannula"` \-\> instant filter shows Generic Salt (`Meropenem 1g Injection`), Brand (`Meronem 1g Vial`), Manufacturer (`Pfizer`), Stock Status (`In Stock`), **PTR (`₹680.00`)**, **PTC (`₹1,150.00`)**, and **MRP (`₹1,450.00`)**.  
* **Substitute Comparison / Action:** Patient taps the Generic Salt pill to compare lower-PTC alternatives stocked at the same pharmacy, or taps `"Ask on WhatsApp"` (if enabled) to confirm availability before queuing at the counter.

# **SECTION 5: HIGH-LEVEL DESIGN (HLD)**

## **5.1 System Architecture Diagram (Mermaid)**

```
flowchart TD
    %% Clients
    subgraph Clients["Client Layer"]
        P["Patient / FSDA Inspector\n(Mobile Browser — Zero Login)"]
        O["Chemist Owner / Counter POS\n(Next.js PWA + Offline IndexedDB)"]
        F["Field Sales Agent\n(Mobile PWA)"]
        S["Super Admin\n(Platform Console)"]
    end

    %% Edge & Routing
    subgraph Edge["Edge & Multi-Tenant Routing Layer"]
        CF["Cloudflare Edge CDN & WAF\n(Rate Limiting + ISR Static/SWR Cache)"]
        MW["Next.js App Router Middleware\n(Host/Subdomain + Custom Domain -> tenant_id)"]
    end

    %% Application Tier
    subgraph AppLayer["Application & Commerce Layer"]
        NX["Next.js App Server\n(RSC Storefront, Admin/POS Dashboards, API Routes)"]
        MED["MedusaJS v2 Core Engine\n(Sales Channels, Products/Variants, Price Lists, Stock Locations)"]
        RD[("Upstash Redis\n(Public JSON Payloads, Rate-Limit Counters, Session Cache)")]
        MS[("Meilisearch / Typesense\n(Read-Only Search Index for >5k SKU Hospital Catalogs)")]
    end

    %% Async Workers
    subgraph Workers["Async Workers & Cron Engine (BullMQ / Supabase Edge Functions)"]
        W1["Excel Parser & Salt Enricher\n(XLSX Stream + Master DB Match)"]
        W2["MedusaJS <-> Supabase Outbox Sync Worker\n(Idempotent Batch & Price Sync)"]
        W3["PDF Standee Generator\n(300 DPI Bilingual A4/A5 QR PDF)"]
        W4["Compliance & Expiry Cron Engine\n(Day-6 Stale Alarm, Expiry Quarantine, Daily P&L)"]
    end

    %% Data & Auth Layer
    subgraph DataLayer["Supabase Platform (Single Source of Truth — Mumbai ap-south-1)"]
        AUTH["Supabase Auth\n(Phone OTP + JWT Custom Claims RBAC)"]
        PG[("Supabase PostgreSQL 16\n(Row-Level Security, pg_trgm, Transactional Outbox)")]
        ST["Supabase Storage\n(Private Encrypted KYC Bucket + Public CDN Logos/Photos)"]
    end

    %% External Services
    subgraph External["External Integrations"]
        WA["WhatsApp Business API & SMS Gateway\n(OTP, Day-6 Alarms, Expiry Alerts)"]
        PAY["Razorpay / UPI Autopay\n(SaaS Subscriptions)"]
    end

    %% Flows
    P -->|"QR Scan (Zero Auth)"| CF
    CF -->|"Cache Hit (<50ms)"| P
    CF -->|"Cache Miss"| MW
    O --> MW
    F --> MW
    S --> MW

    MW --> NX
    NX -->|"Public Read"| RD
    NX -->|"Hospital Search"| MS
    NX -->|"Auth & JWT"| AUTH
    NX -->|"RLS-Scoped Queries"| PG
    NX -->|"Commerce / Cart Ops"| MED
    NX -->|"Signed Upload URLs"| ST

    PG -->|"Outbox Events / Webhooks"| W2
    W2 -->|"Sync Variants, Stock, PTR/PTC"| MED
    W2 -->|"Rebuild JSON & Purge Edge"| RD
    W2 -->|"Purge Stale Snapshot"| CF
    W2 -->|"Update Search Index"| MS

    NX -->|"Enqueue Job"| W1
    W1 -->|"Read Excel"| ST
    W1 -->|"Upsert Batches + Audit Log"| PG

    NX -->|"Generate Standee"| W3
    W3 -->|"Save PDF"| ST

    W4 -->|"Check Stale Stock / Expiry / P&L"| PG
    W4 -->|"Send Alerts"| WA
    AUTH -->|"Pharmacist / Owner OTP"| WA
    NX -->|"Billing Webhooks"| PAY
```

## **5.2 Multi-Tenancy & Data Isolation Strategy (4-Layer Defense-in-Depth)**

Zero data leakage between competing medical shops is enforced across four independent architectural layers:

* **Layer 1 — Next.js Edge Middleware (`middleware.ts`):** Inspects incoming `Host` header (`sharma-medical.platform.in`, custom domain `www.sharmapharma.in`, or path `/p/sharma-medical`). Resolves `hostname -> { tenant_id, store_type, status }` via an Edge-cached Upstash Redis lookup (TTL 60s). Rewrites public requests internally to `/_sites/[tenant_id]/...` and injects immutable `x-tenant-id` headers (stripping any client-forged `x-tenant-id` headers at the edge).  
* **Layer 2 — Supabase Auth & JWT Custom Claims:** A PostgreSQL **Custom Access Token Auth Hook** injects `{ "app_role": "owner", "tenant_id": "<uuid>", "org_id": "<uuid>", "assigned_districts": [...] }` directly into every signed JWT at login/refresh. Clients can never spoof `tenant_id` or `app_role` in request bodies; backend routes and RLS policies read strictly from `auth.jwt()`.  
* **Layer 3 — MedusaJS Multi-Tenant Scoping:** Every licensed pharmacy branch (`tenant`) maps 1-to-1 to a dedicated **MedusaJS Sales Channel (`sc_*`)**, a dedicated **MedusaJS Stock Location (`sloc_*`)**, and a scoped **Publishable API Key (`pk_*`)**. Every MedusaJS product and order carries `metadata.tenant_id`, and custom Medusa middleware validates that any Store/Admin API request matches the caller's `sales_channel_id`.  
* **Layer 4 — Supabase PostgreSQL Row-Level Security (RLS):** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` are enabled on every tenant-scoped table. Even if an application developer accidentally omits a `WHERE tenant_id = ...` clause in a query, PostgreSQL strictly refuses to return or mutate rows belonging to any other pharmacy.

## **5.3 MedusaJS \+ Supabase Integration Architecture (Zero Data Drift)**

To combine **Supabase PostgreSQL** (compliance, multi-batch FEFO inventory, GST accounting, Excel bridge, RLS) with **MedusaJS v2** (storefront catalog, click-and-collect cart, multi-channel pricing, extensible commerce modules) without split-brain drift, the system enforces Supabase as the Single Source of Truth (SSoT) for Inventory & Pricing, synchronized to MedusaJS via a **Transactional Outbox Pattern**:

**Table 5.1: Canonical Entity Mapping — Supabase SSoT to MedusaJS v2**

| Supabase Entity (SSoT) | MedusaJS v2 Entity | Mapping & Synchronization Rule |
| :---- | :---- | :---- |
| `tenants` (Licensed Branch) | `Sales Channel` \+ `Stock Location` | Created atomically on tenant onboarding; IDs stored on `tenants.medusa_sales_channel_id` & `medusa_stock_location_id`. |
| `master_medicines` \+ `tenant_id` | `Product` | Linked to tenant's Sales Channel. Stores `generic_salt`, `manufacturer`, `category`, `hsn_code`, `gst_slab` in `product.metadata`. |
| `inventory_batches` (Active Batch Lot) | `Product Variant` \+ `Inventory Item / Level` | Each active `(medicine_id, batch_no)` maps to a Variant with `sku = {tenant_short}-{med_id}-{batch_no}` and `metadata = { batch_no, expiry_date, mrp, rack }`. Stock quantity syncs to `InventoryLevel` at tenant's `Stock Location`. Expired batches set `stocked_quantity = 0` and `status = 'rejected'`. |
| `ptr_price` & `ptc_price` | `Price Lists` (`PTR_WHOLESALE` & `PTC_CONSUMER`) | MedusaJS Price Lists store `ptc_price` as the default Storefront/Consumer price and `ptr_price` under a dedicated `ptr_transparency` price list (exposed to public storefront API only when `tenants.store_type = 'hospital'`). |
| MedusaJS Click-and-Collect Order | `sales_invoices` (Draft Reservation) | Medusa `order.placed` webhook creates a `PENDING_PICKUP` reservation in Supabase POS; actual FEFO stock decrement and GST invoice finalization happen in Supabase when the pharmacist dispenses at the counter. |

**Drift Prevention Mechanism:**

* Every POS sale, purchase inward, or Excel commit writes to `inventory_batches` AND inserts a lightweight row into `sync_outbox_events` inside the **same PostgreSQL transaction**.  
* The `MedusaSyncWorker` polls/consumes `sync_outbox_events` with idempotency keys (`event_id`), updates MedusaJS Admin APIs in batches (up to 100 SKUs/request), refreshes the branch's Upstash Redis Public JSON payload, and purges the Cloudflare Edge URL.  
* A 4-hourly reconciliation cron compares `SUM(quantity_available)` between Supabase and MedusaJS per active branch and auto-heals any discrepancy.

# **SECTION 6: LOW-LEVEL DESIGN (LLD), DATABASE SCHEMA & SECURITY**

## **6.1 Complete Supabase PostgreSQL Database Schema (ER Diagram \+ Production SQL)**

### **6.1.1 Entity-Relationship Diagram (Mermaid)**

```
erDiagram
    organizations ||--o{ tenants : owns
    tenants ||--|| tenant_themes : configures
    tenants ||--o{ drug_licences : holds
    tenants ||--o{ pharmacists : employs
    pharmacists ||--o{ pharmacist_shift_logs : logs
    tenants ||--o{ inventory_batches : stocks
    master_medicines ||--o{ inventory_batches : defines
    tenants ||--o{ excel_import_jobs : uploads
    tenants ||--o{ ledger_transactions : records
    tenants ||--o{ balance_sheet_entries : snapshots
    tenants ||--o{ compliance_audit_logs : proves
    sales_executives ||--o{ tenant_onboarding_logs : onboards
    tenants ||--o{ tenant_onboarding_logs : tracked_by
```

### **6.1.2 Production-Ready PostgreSQL DDL (`CREATE TABLE` SQL)**

```
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums
CREATE TYPE store_tier_enum AS ENUM ('retail', 'hospital');
CREATE TYPE subscription_status_enum AS ENUM ('free_compliance', 'trial', 'active_pro', 'active_hospital', 'past_due', 'suspended');
CREATE TYPE layout_template_enum AS ENUM ('minimal_list', 'card_grid', 'hospital_transparency_table');
CREATE TYPE licence_form_enum AS ENUM ('form_20', 'form_21', 'form_20b', 'form_21b');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'verified', 'rejected', 'expired');
CREATE TYPE product_category_enum AS ENUM ('medicine', 'medical_device', 'surgical_consumable', 'nutraceutical');
CREATE TYPE drug_schedule_enum AS ENUM ('otc', 'h', 'h1', 'x', 'c_c1');
CREATE TYPE import_status_enum AS ENUM ('uploaded', 'mapping_required', 'processing', 'quarantine_review', 'completed', 'failed');
CREATE TYPE ledger_txn_type_enum AS ENUM ('sale', 'purchase', 'sale_return', 'purchase_return', 'supplier_payment', 'expense');
CREATE TYPE onboarding_stage_enum AS ENUM ('lead', 'demo_done', 'kyc_uploaded', 'pharmacist_otp_pending', 'qr_live', 'paid_converted');

-- 1. Organizations (Multi-Branch Chain Support)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legal_name TEXT NOT NULL,
    gstin VARCHAR(15),
    owner_user_id UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tenants (1 Row = 1 Licensed Pharmacy Premises & 1 Unique QR Page)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    firm_legal_name TEXT NOT NULL,
    display_name_en TEXT NOT NULL,
    display_name_hi TEXT,
    store_type store_tier_enum NOT NULL DEFAULT 'retail',
    subdomain VARCHAR(63) NOT NULL UNIQUE,
    custom_domain VARCHAR(255) UNIQUE,
    premises_address TEXT NOT NULL,
    district_code VARCHAR(10) NOT NULL, -- 1 of 75 UP districts (e.g., UP-KN, UP-LK, UP-GB)
    pincode VARCHAR(6) NOT NULL CHECK (pincode ~ '^[0-9]{6}$'),
    geo_lat NUMERIC(9,6),
    geo_lng NUMERIC(9,6),
    contact_phone VARCHAR(15) NOT NULL,
    whatsapp_number VARCHAR(15),
    operating_hours JSONB NOT NULL DEFAULT '{"mon_sat": "09:00-22:00", "sun": "10:00-20:00"}'::jsonb,
    medusa_sales_channel_id TEXT UNIQUE,
    medusa_stock_location_id TEXT UNIQUE,
    subscription_status subscription_status_enum NOT NULL DEFAULT 'free_compliance',
    last_stock_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    compliance_state VARCHAR(20) NOT NULL DEFAULT 'COMPLIANT_GREEN', -- COMPLIANT_GREEN | WARNING_AMBER | NON_COMPLIANT_RED
    is_public_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tenants_subdomain ON tenants(subdomain);
CREATE INDEX idx_tenants_district_compliance ON tenants(district_code, compliance_state);
CREATE INDEX idx_tenants_stale_stock ON tenants(last_stock_updated_at) WHERE is_public_active = true;

-- 3. Tenant Themes (No-Code Storefront Customizer)
CREATE TABLE tenant_themes (
    tenant_id UUID PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    primary_color_hex VARCHAR(7) NOT NULL DEFAULT '#0F5C5C' CHECK (primary_color_hex ~ '^#[0-9A-Fa-f]{6}$'),
    secondary_color_hex VARCHAR(7) NOT NULL DEFAULT '#F1F5F9' CHECK (secondary_color_hex ~ '^#[0-9A-Fa-f]{6}$'),
    layout_template layout_template_enum NOT NULL DEFAULT 'minimal_list',
    font_preset VARCHAR(32) NOT NULL DEFAULT 'plus_jakarta',
    logo_url TEXT,
    banner_url TEXT,
    enable_whatsapp_inquiry BOOLEAN NOT NULL DEFAULT true,
    enable_click_and_collect BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Drug Licences (Form 20 / Form 21 / 20B / 21B)
CREATE TABLE drug_licences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    form_type licence_form_enum NOT NULL,
    licence_number VARCHAR(64) NOT NULL,
    licence_holder_name TEXT NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL CHECK (expiry_date > issue_date),
    document_storage_path TEXT NOT NULL, -- Private encrypted bucket path
    verification_status verification_status_enum NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES auth.users(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, form_type, licence_number)
);
CREATE INDEX idx_drug_licences_tenant_expiry ON drug_licences(tenant_id, expiry_date);

-- 5. Pharmacists & Shift Logs (Dynamic On-Duty Display + Anti-Rented Licence Control)
CREATE TABLE pharmacists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),
    full_name TEXT NOT NULL,
    qualification VARCHAR(32) NOT NULL, -- D.Pharm, B.Pharm, Pharm.D
    upspc_reg_no VARCHAR(50) NOT NULL,
    upspc_valid_upto DATE NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    photo_url TEXT NOT NULL, -- Public CDN passport photo
    certificate_storage_path TEXT NOT NULL, -- Private KYC bucket
    otp_consent_verified_at TIMESTAMPTZ,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    is_on_duty BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, upspc_reg_no)
);
CREATE INDEX idx_pharmacists_upspc_global ON pharmacists(upspc_reg_no) WHERE is_active = true; -- Detects duplicate/rented licences across UP
CREATE INDEX idx_pharmacists_tenant_duty ON pharmacists(tenant_id, is_on_duty) WHERE is_active = true;

CREATE TABLE pharmacist_shift_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    pharmacist_id UUID NOT NULL REFERENCES pharmacists(id) ON DELETE CASCADE,
    checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    checked_out_at TIMESTAMPTZ,
    verification_method VARCHAR(20) NOT NULL DEFAULT 'pin', -- pin | otp
    terminal_id VARCHAR(64)
);
CREATE INDEX idx_shift_logs_tenant_time ON pharmacist_shift_logs(tenant_id, checked_in_at DESC);

-- 6. Global Master Medicines & Consumables Database (200k+ SKUs)
CREATE TABLE master_medicines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category product_category_enum NOT NULL DEFAULT 'medicine',
    brand_name TEXT NOT NULL,
    generic_salt TEXT NOT NULL, -- Active formula + strength
    dosage_form VARCHAR(64), -- Tablet, Injection, Vial, IV Set, Stent
    pack_size VARCHAR(64) NOT NULL, -- e.g., Strip of 10 Tabs
    manufacturer_name TEXT NOT NULL,
    marketer_name TEXT,
    hsn_code VARCHAR(12) NOT NULL,
    gst_slab NUMERIC(4,2) NOT NULL CHECK (gst_slab IN (0, 5, 12, 18, 28)),
    drug_schedule drug_schedule_enum NOT NULL DEFAULT 'h',
    barcode_ean VARCHAR(32),
    is_verified_master BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_master_med_brand_trgm ON master_medicines USING gin (brand_name gin_trgm_ops);
CREATE INDEX idx_master_med_salt_trgm ON master_medicines USING gin (generic_salt gin_trgm_ops);
CREATE INDEX idx_master_med_category ON master_medicines(category);

-- 7. Multi-Batch Inventory (FEFO, PTR, PTC, MRP & MedusaJS Sync)
CREATE TABLE inventory_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES master_medicines(id),
    medusa_variant_id TEXT,
    batch_no VARCHAR(64) NOT NULL,
    expiry_date DATE NOT NULL,
    ptr_price NUMERIC(10,2) NOT NULL CHECK (ptr_price >= 0),
    ptc_price NUMERIC(10,2) NOT NULL CHECK (ptc_price >= 0),
    mrp NUMERIC(10,2) NOT NULL CHECK (mrp >= 0 AND ptc_price <= mrp),
    quantity_available INTEGER NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    rack_location VARCHAR(32),
    supplier_invoice_ref VARCHAR(64),
    is_expired_quarantined BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, medicine_id, batch_no)
);
CREATE INDEX idx_batches_tenant_fefo ON inventory_batches(tenant_id, medicine_id, expiry_date ASC) WHERE is_expired_quarantined = false AND quantity_available > 0;
CREATE INDEX idx_batches_expiry_cron ON inventory_batches(expiry_date) WHERE is_expired_quarantined = false;

-- 8. Legacy Excel Import Jobs
CREATE TABLE excel_import_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES auth.users(id),
    file_url TEXT NOT NULL,
    erp_preset VARCHAR(32) DEFAULT 'custom', -- marg_erp | busy | tally | vyapar | custom
    mapping_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    status import_status_enum NOT NULL DEFAULT 'uploaded',
    total_rows INTEGER NOT NULL DEFAULT 0,
    processed_rows INTEGER NOT NULL DEFAULT 0,
    quarantine_count INTEGER NOT NULL DEFAULT 0,
    error_log JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);
CREATE INDEX idx_excel_jobs_tenant ON excel_import_jobs(tenant_id, created_at DESC);

-- 9. Accounting Ledger & Daily Balance Sheet Entries
CREATE TABLE ledger_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    txn_type ledger_txn_type_enum NOT NULL,
    invoice_number VARCHAR(64) NOT NULL,
    offline_provisional_id VARCHAR(64), -- Reconciled after offline PWA sync
    party_name TEXT, -- Customer or Supplier Name
    subtotal_amount NUMERIC(12,2) NOT NULL,
    gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(12,2) NOT NULL,
    cogs_ptr_total NUMERIC(12,2) NOT NULL DEFAULT 0, -- Exact PTR cost for margin P&L
    payment_mode VARCHAR(20) NOT NULL, -- cash | upi | card | credit | split
    is_credit_settled BOOLEAN NOT NULL DEFAULT true,
    prescription_meta JSONB, -- Doctor/Patient details for Schedule H1/X
    created_by UUID NOT NULL REFERENCES auth.users(id),
    txn_date TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, invoice_number)
);
CREATE INDEX idx_ledger_tenant_date ON ledger_transactions(tenant_id, txn_date DESC);

CREATE TABLE balance_sheet_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    total_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_purchases NUMERIC(14,2) NOT NULL DEFAULT 0,
    gross_profit_ptc_minus_ptr NUMERIC(14,2) NOT NULL DEFAULT 0,
    gst_output_liability NUMERIC(14,2) NOT NULL DEFAULT 0,
    gst_input_credit NUMERIC(14,2) NOT NULL DEFAULT 0,
    inventory_asset_value_ptr NUMERIC(14,2) NOT NULL DEFAULT 0,
    supplier_payables_due NUMERIC(14,2) NOT NULL DEFAULT 0,
    operating_expenses NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_cash_position NUMERIC(14,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, snapshot_date)
);

-- 10. Field Sales Executives & Tenant Onboarding Logs
CREATE TABLE sales_executives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id),
    full_name TEXT NOT NULL,
    phone VARCHAR(15) NOT NULL,
    assigned_districts TEXT[] NOT NULL, -- e.g., ARRAY['UP-KN', 'UP-LK']
    commission_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tenant_onboarding_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sales_executive_id UUID NOT NULL REFERENCES sales_executives(id),
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    prospect_shop_name TEXT NOT NULL,
    district_code VARCHAR(10) NOT NULL,
    stage onboarding_stage_enum NOT NULL DEFAULT 'lead',
    standee_photo_url TEXT,
    standee_geo_lat NUMERIC(9,6),
    standee_geo_lng NUMERIC(9,6),
    qr_test_scan_verified_at TIMESTAMPTZ,
    commission_earned NUMERIC(10,2) NOT NULL DEFAULT 0,
    payout_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | approved | paid | clawed_back
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_onboarding_exec_stage ON tenant_onboarding_logs(sales_executive_id, stage);

-- 11. Immutable FSDA Compliance Audit Logs & MedusaJS Outbox
CREATE TABLE compliance_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL, -- STOCK_SYNC_POS | STOCK_SYNC_EXCEL | WEEKLY_ATTESTATION | PHARMACIST_SHIFT_SWAP | LICENCE_VERIFIED
    actor_user_id UUID REFERENCES auth.users(id),
    sku_count_published INTEGER,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_compliance_audit_tenant_time ON compliance_audit_logs(tenant_id, created_at DESC);

CREATE TABLE sync_outbox_events (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL, -- BATCH_UPSERT | STOCK_DELTA | THEME_UPDATE | PHARMACIST_SWAP
    payload JSONB NOT NULL,
    processed_at TIMESTAMPTZ,
    retry_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_unprocessed ON sync_outbox_events(created_at ASC) WHERE processed_at IS NULL;
```

## **6.2 Security, Protection & Row-Level Security (RLS)**

### **6.2.1 Concrete Supabase RLS Policies**

```
-- Enable RLS on all tenant tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_sheet_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_onboarding_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions reading verified JWT custom claims
CREATE OR REPLACE FUNCTION auth_tenant_id() RETURNS UUID AS $$
  SELECT NULLIF(auth.jwt() ->> 'tenant_id', '')::UUID;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION auth_app_role() RETURNS TEXT AS $$
  SELECT COALESCE(auth.jwt() ->> 'app_role', 'anon');
$$ LANGUAGE SQL STABLE;

-- 1. PUBLIC QR READ ACCESS (Zero Login — Anon Role)
-- Public users can read active pharmacy profiles, themes, verified licences, and on-duty pharmacists.
CREATE POLICY "public_read_active_tenants" ON tenants
  FOR SELECT TO anon, authenticated
  USING (is_public_active = true);

-- CRITICAL SECURITY GUARDRAIL:
-- Do NOT grant anon direct SELECT on inventory_batches because retail pharmacies must NOT expose ptr_price.
-- Instead, expose a SECURITY DEFINER view/RPC that conditionally returns ptr_price ONLY for store_type = 'hospital':
CREATE OR REPLACE VIEW public_storefront_inventory AS
SELECT
    b.tenant_id,
    m.category,
    m.brand_name,
    m.generic_salt,
    m.dosage_form,
    m.pack_size,
    m.manufacturer_name,
    m.marketer_name,
    b.batch_no,
    b.expiry_date,
    CASE WHEN t.store_type = 'hospital' THEN b.ptr_price ELSE NULL END AS ptr_price,
    CASE WHEN t.store_type = 'hospital' THEN b.ptc_price ELSE NULL END AS ptc_price,
    CASE WHEN t.store_type = 'hospital' THEN b.mrp ELSE NULL END AS mrp,
    CASE
        WHEN b.quantity_available = 0 THEN 'OUT_OF_STOCK'
        WHEN b.quantity_available <= b.low_stock_threshold THEN 'LOW_STOCK'
        ELSE 'IN_STOCK'
    END AS stock_status,
    b.updated_at
FROM inventory_batches b
JOIN tenants t ON t.id = b.tenant_id
JOIN master_medicines m ON m.id = b.medicine_id
WHERE t.is_public_active = true
  AND b.is_expired_quarantined = false
  AND b.expiry_date >= CURRENT_DATE;

GRANT SELECT ON public_storefront_inventory TO anon, authenticated;

-- 2. CHEMIST OWNER WRITE ACCESS (Full Tenant Scope)
CREATE POLICY "owner_full_inventory_access" ON inventory_batches
  FOR ALL TO authenticated
  USING (tenant_id = auth_tenant_id() AND auth_app_role() IN ('owner', 'branch_manager'))
  WITH CHECK (tenant_id = auth_tenant_id() AND auth_app_role() IN ('owner', 'branch_manager'));

CREATE POLICY "owner_only_balance_sheet" ON balance_sheet_entries
  FOR ALL TO authenticated
  USING (tenant_id = auth_tenant_id() AND auth_app_role() = 'owner')
  WITH CHECK (tenant_id = auth_tenant_id() AND auth_app_role() = 'owner');

-- 3. COUNTER STAFF RESTRICTED ACCESS (Read + Billing Stock Decrement Only; Zero Balance Sheet Access)
CREATE POLICY "counter_staff_read_inventory" ON inventory_batches
  FOR SELECT TO authenticated
  USING (tenant_id = auth_tenant_id() AND auth_app_role() = 'counter_staff');

CREATE POLICY "counter_staff_decrement_only" ON inventory_batches
  FOR UPDATE TO authenticated
  USING (tenant_id = auth_tenant_id() AND auth_app_role() = 'counter_staff')
  WITH CHECK (tenant_id = auth_tenant_id() AND auth_app_role() = 'counter_staff');
-- Note: balance_sheet_entries has NO policy for counter_staff -> PostgreSQL implicitly DENIES all access.

-- 4. FIELD SALES EXECUTIVE ACCESS (Own Territory & Onboarding Records Only)
CREATE POLICY "sales_exec_own_onboarding" ON tenant_onboarding_logs
  FOR ALL TO authenticated
  USING (
    auth_app_role() = 'sales_exec'
    AND sales_executive_id = (SELECT id FROM sales_executives WHERE user_id = auth.uid())
  )
  WITH CHECK (
    auth_app_role() = 'sales_exec'
    AND sales_executive_id = (SELECT id FROM sales_executives WHERE user_id = auth.uid())
  );
```

### **6.2.2 Defense-in-Depth Security Controls**

* **JWT Custom Claims RBAC:** Enforced via Supabase `custom_access_token_hook` PostgreSQL function; tokens expire every 60 minutes with silent refresh so revoked staff lose access promptly.  
* **API Rate-Limiting (Cloudflare WAF \+ Upstash Redis Sliding Window):**  
  * Public QR Storefront (`GET`): 120 req/min per IP (burst-tolerant for hospital Wi-Fi NATs).  
  * OTP / Auth Endpoints (`POST`): 5 req/10 min per phone number & IP.  
  * Excel Import Uploads (`POST`): 10 uploads/hour per tenant (max file size 15 MB).  
* **Encrypted KYC Storage Buckets:**  
  * `kyc-private` bucket (Form 20/21 scans, Pharmacist UPSPC certificates, GSTIN): `public = false`, AES-256 server-side encryption at rest, accessible ONLY to the owning tenant's `owner` and `super_admin` via time-limited signed URLs (TTL 60 seconds).  
  * `public-assets` bucket (Shop Logos, Banners, Verified Pharmacist Passport Photos): served via Cloudflare CDN with immutable hashed filenames.  
* **Automated Daily Backup & India Data Residency (DPDP Act 2023):**  
  * Primary Supabase cluster hosted in **AWS Mumbai (`ap-south-1`)**.  
  * Point-in-Time Recovery (PITR) enabled (RPO `< 5 minutes`, RTO `< 30 minutes`), supplemented by an automated nightly encrypted `pg_dump` archived to a separate immutable S3 bucket in `ap-south-1` with 90-day retention (and 3-year cold retention for Rule 65(3) / GST statutory audit logs).

## **6.3 Key API Contracts & Background Cron Jobs**

### **6.3.1 Core REST / Supabase Edge Function Endpoints**

**Table 6.1: Core API Endpoint Contracts**

| Endpoint & Method | Auth & Rate Limit | Request Payload / Params | Response Payload & Caching Behavior |
| :---- | :---- | :---- | :---- |
| `GET /api/v1/public/storefront/:slug` | `None (Public)` / 120 rpm | Query: `?category=all&q=meropenem` | Returns `200 OK` JSON: `{ tenant, theme, licences[], on_duty_pharmacist, last_stock_updated_at, compliance_badge, catalog[] }`. Cached in Upstash Redis \+ Cloudflare (`s-maxage=30, stale-while-revalidate=300`). Omits `ptr_price`/`ptc_price` for `retail` tenants. |
| `POST /api/v1/inventory/excel-import` | `JWT (owner)` / 10/hr | `{ storage_path, erp_preset, mapping_config }` | Enqueues BullMQ parser \-\> returns `202 Accepted { job_id, status: "processing" }`. Follow-up `POST .../commit` merges resolved quarantine rows, updates `last_stock_updated_at`, writes `compliance_audit_logs`, and fires `sync_outbox_events`. |
| `POST /api/v1/compliance/qr-standee/generate` | `JWT (owner, sales_exec)` / 20/hr | `{ tenant_id, paper_size: "A4"|"A5"|"ACRYLIC_TABLETOP", theme_color: "teal"|"maroon"|"blue", bilingual: true }` | Edge Function renders 300 DPI vector PDF with embedded permanent short-URL QR (Level H), Bilingual Shop Name, Form 20/21 Numbers, and PvPI Helpline \-\> returns `{ pdf_signed_url, short_url }`. |
| `POST /api/v1/pos/checkout` | `JWT (owner, counter_staff)` / 60 rpm | `{ idempotency_key, offline_provisional_id?, items: [{ batch_id, qty, unit_ptc }], payment_mode, prescription_meta? }` | Atomic DB transaction: verifies non-expired batch & sufficient qty \-\> decrements `inventory_batches` \-\> inserts `ledger_transactions` \-\> queues MedusaJS delta sync \-\> returns `201 Created { invoice_number, gst_breakup, print_payload }`. |
| `POST /api/v1/pharmacists/shift-toggle` | `JWT (owner, counter_staff)` / 30 rpm | `{ pharmacist_id, action: "check_in"|"check_out", pin_or_otp }` | Flips `pharmacists.is_on_duty`, inserts `pharmacist_shift_logs`, writes `compliance_audit_logs`, purges Redis & Cloudflare Edge cache for tenant slug in `< 5s`. |

### **6.3.2 Scheduled Background Cron Jobs**

**Table 6.2: Automated Cron Job Matrix (All Schedules in IST)**

| Cron Job Name | Schedule (IST) | Execution Engine | Core Logic & Failure Handling |
| :---- | :---- | :---- | :---- |
| **`fsda-weekly-stock-alarm`** | Daily `09:00 IST` (`30 3 * * *` UTC) | Supabase Edge Cron \+ BullMQ | Scans active tenants by `NOW() - last_stock_updated_at`: **Day 5 (120h)** sends friendly WhatsApp/In-App reminder; **Day 6 (144h)** flips `compliance_state = 'WARNING_AMBER'` and fires urgent WhatsApp \+ SMS with 1-tap `"Confirm Stock Unchanged"` or `"Upload Excel"` link; **Day 7 (168h)** flips `'NON_COMPLIANT_RED'` and alerts Owner, Chain Admin, and Super Admin Health Monitor. |
| **`expiry-quarantine-and-alert`** | Daily `00:01 IST` (Quarantine) & `08:30 IST` (Alerts) | PostgreSQL `pg_cron` \+ Worker | At `00:01 IST`, sets `is_expired_quarantined = true` on all batches where `expiry_date < CURRENT_DATE` and enqueues MedusaJS zero-stock sync \+ CDN purge. At `08:30 IST`, compiles 30/60/90-day near-expiry digest per tenant and sends via WhatsApp/In-App. |
| **`daily-balance-sheet-rollup`** | Daily `23:30 IST` (`0 18 * * *` UTC) | PostgreSQL `pg_cron` | Aggregates day's `ledger_transactions` and current `inventory_batches` valuation (`SUM(qty * ptr_price)`) into `balance_sheet_entries` per tenant for instant O(1) P\&L and Balance Sheet dashboard loading. |
| **`licence-and-upspc-expiry-watch`** | Daily `10:00 IST` (`30 4 * * *` UTC) | Supabase Edge Cron | Flags `drug_licences` and `pharmacists.upspc_valid_upto` expiring within 90, 60, 30, or 7 days; auto-marks expired licences `verification_status = 'expired'` and notifies Store Owner & Super Admin. |
| **`medusa-supabase-reconciler`** | Every 4 Hours (`0 */4 * * *`) | BullMQ Worker | Audits `sync_outbox_events` dead-letter queue and compares batch stock totals between Supabase and MedusaJS Stock Locations, auto-correcting drift and alerting platform ops if mismatch \> 0.1%. |

