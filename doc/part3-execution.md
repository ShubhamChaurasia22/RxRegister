# **UP FSDA Pharmacy SaaS — Execution Blueprint (Part 3: Roadmap, Infra, Unit Economics & QA)**

**Document Scope:** Part 3 of Single-Source-of-Truth Blueprint (Section 7: 2-Week Rapid MVP Sprint Roadmap, Section 8: CI/CD & Mumbai Cloud Infrastructure Sizing, Section 9: Monthly SaaS Unit Economics & Pricing Model, Section 10: Exhaustive QA & UP FSDA Compliance Test Plan)

Stack Baseline: Next.js App Router \+ Tailwind CSS \+ Shadcn UI \| MedusaJS v2 \| Supabase (AWS Mumbai `ap-south-1`) \+ Cloudflare Edge CDN \+ Upstash Redis \+ BullMQ

**Regulatory Baseline:** UP FSDA Circular No. FSDA/OC/2026-27/3208 (All 75 Districts of Uttar Pradesh) & DPDP Act, 2023 (India Data Residency)

# **SECTION 7: 2-WEEK (14-DAY) RAPID MVP SPRINT ROADMAP & EXECUTION PLAN**

## **7.1 Ruthless MVP Scope Discipline (What Ships on Day 14 vs. Phase 2\)**

To ship a production-safe, 100% UP FSDA-compliant multi-tenant SaaS in **14 calendar days**, the team applies strict MoSCoW scoping around the core regulatory wedge (`FSDA/OC/2026-27/3208`), deferring heavy accounting and offline POS workflows to immediate fast-follow sprints:  
**Table 7.1: 2-Week MVP Scope Boundary**


| Category | In-Scope for Day-14 MVP Launch (Must-Have) | Deferred to Post-MVP (Weeks 3–6) |
| :---- | :---- | :---- |
| **Multi-Tenancy & Security** | Supabase PostgreSQL core schema, JWT Custom Claims RBAC, strict RLS policies, `public_storefront_inventory` view (retail PTR masking vs. hospital PTR/PTC), Next.js Edge subdomain routing (`shop.platform.in`), encrypted `kyc-private` bucket. | Custom domain SSL automation (use `shop.platform.in` for MVP), multi-branch consolidated org transfers. |
| **Compliance & Public QR** | 5-Minute Onboarding (Phone OTP, Form 20/21 upload, Pharmacist SMS/WhatsApp OTP consent), Zero-Login Public Storefront (Minimal List \+ Hospital 4-Category PTR/PTC Table \+ Locked FSDA Header), 300 DPI Bilingual A4/A5 QR Standee PDF, 1-tap Pharmacist Shift Toggle. | Full No-Code Theme Customizer (MVP ships with 2 high-contrast medical-trust presets \+ Shop Logo upload). |
| **Inventory & Excel Bridge** | Multi-batch inventory CRUD (`batch_no`, `expiry_date`, `ptr`, `ptc`, `mrp`), Smart Legacy Excel/CSV Importer (Marg/Busy/Tally visual mapper \+ initial 50k–200k Master Medicine DB salt enrichment), Day-6 Stale-Stock Alarm & Midnight Expiry Quarantine crons, basic MedusaJS v2 catalog sync outbox. | Full offline-first IndexedDB Counter POS (`F2`–`F9`), MedusaJS Click-and-Collect cart/checkout. |
| **Admin, Sales & Billing** | Super Admin KYC Verification Console \+ Duplicate UPSPC Detector, Razorpay Payment Links / Subscriptions for Retail Pro & Hospital plans, basic manual daily sales/purchase log. | Double-entry GST Balance Sheet & GSTR-1/3B JSON exports, Field Sales Executive Mobile PWA (use shared Airtable/Admin form for Week 2 pilot agents). |

## **7.2 High-Velocity 4-Person MVP Strike Team**

* **1 × Founding Architect / Backend Lead:** Supabase schema, RLS, JWT Hook, Excel BullMQ parser, MedusaJS sync outbox, CI/CD & Mumbai infra.  
* **2 × Senior Full-Stack Engineers (Next.js / Tailwind / Shadcn):** Edge multi-tenant routing, Zero-Login Public Storefront (Retail & Hospital views), 5-Min Onboarding Wizard, Owner Inventory & Compliance Center, Super Admin KYC Console.  
* **1 × QA & Compliance Engineer:** Automated RLS isolation suite, k6 load testing, 15-point FSDA Inspector Audit verification, TRAI DLT / WABA setup, pilot chemist onboarding.

## **7.3 Day-by-Day 14-Day MVP Sprint Schedule**

**Table 7.2: Week 1 (Days 1–7) — Core Foundation, Compliance Storefront & Onboarding**

1. 

| Day | Parallel Engineering Tracks | Daily Verification Checkpoint |
| :---- | :---- | :---- |
| **Day 1 (Mon)** | • Initialize Turborepo (`web`, `workers`, `supabase`) & AWS Mumbai (`ap-south-1`) Supabase Pro project • Apply core SQL migrations (`tenants`, `drug_licences`, `pharmacists`, `master_medicines`, `inventory_batches`, `excel_import_jobs`, `compliance_audit_logs`) • Submit TRAI DLT SMS & WhatsApp Business templates (OTP \+ Day-6 Alarm) | Local & Staging DBs live; all tables & enums migrated cleanly. |
| **Day 2 (Tue)** | • Deploy Custom Access Token JWT Hook \+ full RLS policies \+ `public_storefront_inventory` view • Configure `kyc-private` (signed URLs) & `public-assets` CDN buckets • Build Next.js Edge Middleware (`shop.platform.in` \-\> `tenant_id` via Upstash Redis) | Automated RLS test confirms zero cross-tenant reads & retail `ptr_price` masked as `NULL`. |
| **Day 3 (Wed)** | • Build Phone OTP Auth \+ Bilingual (`en`/`hi`) 5-Minute Onboarding Wizard Steps 1–2 (Store Type, 75 UP Districts selector, Form 20/21 photo upload) • Seed initial Master Medicine & Surgical Consumables DB (`pg_trgm` indexed) | Test chemist creates account, uploads Form 20/21 to encrypted bucket in `< 2 min`. |
| **Day 4 (Thu)** | • Build Onboarding Step 3: Pharmacist UPSPC profile \+ Passport Photo upload \+ SMS/WhatsApp OTP Consent link • Build Super Admin KYC Approval Console \+ Global Duplicate UPSPC Detector | Pharmacist approves listing via mobile OTP; duplicate UPSPC across two shops triggers hard flag. |
| **Day 5 (Fri)** | • Build Zero-Login Public Storefront (`/p/:slug`) with locked `.fsda-compliance-header` • Implement `Minimal List` (Retail) and `Hospital Transparency Table` (4 Categories: Medicines, Medical Devices, Surgical Consumables, Nutraceuticals with PTR/PTC/MRP & spread) | Anonymous Incognito mobile scan renders full FSDA page in `< 1.5s` LCP with zero auth walls. |
| **Day 6 (Sat)** | • Build 300 DPI Bilingual Printable Counter QR Standee PDF Generator (A4 Poster & A5 Standee with permanent short URL \+ PvPI helpline) • Implement 1-tap Pharmacist Shift Check-In/Out \+ Upstash Redis/Cloudflare Edge purge | Scanned printed QR redirects cleanly; shift swap updates public pharmacist photo in `< 5s`. |
| **Day 7 (Sun)** | • **Week 1 Integration Freeze & Internal Audit:** End-to-end walkthrough of Flow A (5-Min Onboarding \-\> Live QR \-\> Printed Standee) • Fix P0/P1 UI bugs on 1366×768 PC & budget 4G Android phones | **Gate 1 Passed:** First mock retail & hospital pharmacies pass Checks 1–7 of 15-point FSDA Audit. |

**Table 7.3: Week 2 (Days 8–14) — Excel Bridge, Inventory Sync, Alarms, QA & Pilot Launch**

| Day | Parallel Engineering Tracks | Daily Verification Checkpoint |
| :---- | :---- | :---- |
| **Day 8 (Mon)** | • Build Multi-Batch Inventory CRUD (`batch_no`, `expiry_date`, `ptr`, `ptc`, `mrp`, `qty`) with FEFO ordering • Build Legacy Excel/CSV Upload dropzone \+ Visual Column Mapper (pre-built Marg ERP, Busy, Tally presets) | Chemist uploads 1,000-row sample Marg `.xlsx` and maps columns in `< 30 seconds`. |
| **Day 9 (Tue)** | • Build BullMQ Excel Parser \+ Auto-Salt Enrichment (matches Brand Name \-\> `master_medicines` for Generic Salt, Manufacturer, HSN, GST) • Build Quarantine Conflict Resolver UI (duplicates, missing hospital PTR/PTC, expired rows) \+ atomic Commit | 3,000-row dirty Excel parses, enriches `>= 90%` salts, and publishes live to public QR in `< 45s`. |
| **Day 10 (Wed)** | • Wire `sync_outbox_events` worker to MedusaJS v2 (Sales Channel, Stock Location, Batch Variants, PTR/PTC Price Lists) • Build Owner Compliance Center (7-day countdown timer, 1-tap **"Confirm Stock Unchanged"**, 52-week Inspector Audit PDF export) | Inventory commit updates Public QR, MedusaJS catalog, and `compliance_audit_logs` atomically. |
| **Day 11 (Thu)** | • Deploy Automated Cron Jobs: `fsda-weekly-stock-alarm` (Day-5/6/7 WhatsApp \+ SMS), `expiry-quarantine-and-alert` (00:01 IST expired lock), and `licence-expiry-watch` • Wire Razorpay Subscription / UPI Autopay links for Retail Pro (`₹799`) & Hospital (`₹2,499`) tiers | Backdated Day-6 tenant receives WhatsApp/SMS alarm; expired batch disappears at `00:01 IST`. |
| **Day 12 (Fri)** | • Finalize GitHub Actions CI/CD (Mumbai `ap-south-1` deploy \+ automated RLS & zero-auth QR gates) • Run full Security Pen-Test (`SEC-01` to `SEC-05`) & k6 Load Test (1,000 concurrent hospital QR scans) | Zero P0/P1 security findings; `p95 < 250ms` under 1,000 concurrent QR scans with `0%` 5xx errors. |
| **Day 13 (Sat)** | • Execute full 10-case Regulatory Acceptance Suite (`TC-FSDA-01` to `TC-FSDA-10`) & 15-point Inspector Audit • Onboard 5 friendly Kanpur/Lucknow pilot shops (3 retail \+ 2 hospital) onto Production Staging | Real pilot chemists upload live Marg Excel files and print physical A5 counter QR standees. |
| **Day 14 (Sun)** | • **Day-14 Production Go-Live:** Cutover production DNS (`*.platform.in`), verify Sentry/BetterStack uptime monitors & PITR backups • Activate first 10–15 live UP pharmacies with physical counter QR standees & WhatsApp support channel | **MVP Live in Production:** 100% UP FSDA compliant pharmacies live and scannable across UP. |

## **7.4 Critical Day-1 Parallel Actions (Zero-Delay Unblockers)**

2. **Day 1 Morning (TRAI DLT & Meta WABA):** Submit TRAI DLT Sender ID \+ SMS templates and Meta WhatsApp Business verification (if DLT approval lags past Day 10, fall back to verified Email \+ In-App \+ WhatsApp Cloud Sandbox for pilot while DLT clears).  
3. **Day 1 Morning (Master Medicine & Surgical CSV):** Procure/import clean 50,000–200,000 Indian SKU Master Medicine & Surgical CSV into `master_medicines` so Day 9 Auto-Salt Enrichment hits `>= 90%` match accuracy immediately.

# **SECTION 8: CI/CD PIPELINE & MUMBAI CLOUD INFRASTRUCTURE SIZING**

## **8.1 Environment Topology & India Data Residency (DPDP Act 2023\)**

All customer PII, Drug Licences, Pharmacist KYC files, and Schedule H1 patient prescription logs are strictly pinned to **AWS Mumbai (`ap-south-1`)** to satisfy India's Digital Personal Data Protection (DPDP) Act, 2023 and minimize latency for Uttar Pradesh users (25–45ms RTT from Lucknow/Kanpur/Noida to Mumbai).

* **Local Dev:** Docker Compose (MedusaJS \+ Redis \+ Meilisearch) \+ Supabase Local CLI (`supabase start`).  
* **Staging (`staging.platform.in`):** Mirrors Production RLS, Edge caching, and Razorpay Sandbox; auto-deployed on merge to `main`.  
* **Production (`platform.in` / `*.platform.in`):** Protected release tags (`v*`) with mandatory QA approval and automated rollback triggers.

## **8.2 GitHub Actions CI/CD Pipeline Architecture**

```
# Condensed Production CI/CD Pipeline Gates (.github/workflows/release.yml)
stages:
  1_static_and_unit:
    - pnpm turbo run typecheck lint test
  2_supabase_rls_and_compliance_guard:
    - supabase start && supabase db reset
    - pnpm test:rls-isolation        # Asserts zero cross-tenant reads & retail PTR masking
    - pnpm test:zero-auth-public-qr  # Asserts HTTP 200 with zero cookies on /p/:slug
  3_e2e_playwright:
    - pnpm test:e2e                  # Flows A (Onboarding), B (Excel Sync), C (Hospital QR)
  4_deploy_mumbai_prod:
    - supabase db push --linked      # Zero-downtime expand/contract SQL migrations
    - vercel deploy --prod           # Next.js App Router (bom1 Mumbai Edge region)
    - aws ecs update-service         # Blue/Green MedusaJS v2 + BullMQ Workers (ap-south-1)
    - curl -X POST cloudflare_purge  # Warm edge cache + tag Sentry release
```

## **8.3 Mumbai (`ap-south-1`) Cloud Infrastructure Sizing & Monthly Cost Projections**

*(Conversion baseline: 1 USD ≈ ₹85; all estimates exclude 18% GST where applicable.)*

**Table 8.1: Cloud Infrastructure Sizing Across 3 Scale Tiers**

| Component | Tier A: MVP / Pilot (0–250 Shops, \~50k QR Scans/mo) | Tier B: Regional Growth (1,000 Shops, \~1M QR Scans/mo) | Tier C: Statewide UP Scale (5,000+ Shops, \~10M+ QR Scans/mo) |
| :---- | :---- | :---- | :---- |
| **Next.js Frontend & Edge** | Vercel Pro (`bom1` Mumbai) — **₹1,700** (\$20) | Vercel Pro \+ Bandwidth — **₹6,800** (\$80) | Vercel Pro/Enterprise or AWS ECS \+ CloudFront — **₹25,500** (\$300) |
| **Supabase PostgreSQL (Mumbai)** | Pro Plan (Micro/Small Compute \+ PITR \+ 100GB Storage) — **₹10,625** (\$125) | Pro \+ Large Compute (4 vCPU, 16GB RAM) \+ Read Replica \+ PITR — **₹42,500** (\$500) | 2XL Compute (8 vCPU, 32GB RAM) \+ Read Replica \+ Supavisor Pool — **₹1,10,500** (\$1,300) |
| **MedusaJS v2 \+ BullMQ Workers** | AWS ECS Fargate Mumbai (2 tasks: 0.5 vCPU / 1GB) — **₹4,250** (\$50) | AWS ECS Fargate Auto-Scale (4 tasks: 1 vCPU / 2GB) — **₹17,000** (\$200) | Multi-AZ ECS Fargate (10 tasks: 2 vCPU / 4GB) — **₹68,000** (\$800) |
| **Redis Cache & Rate-Limit** | Upstash Redis Pay-As-You-Go (Mumbai) — **₹850** (\$10) | Upstash Pro / ElastiCache `t4g.small` — **₹4,250** (\$50) | AWS ElastiCache Redis Multi-AZ (`r6g.large`) — **₹18,700** (\$220) |
| **Search (Hospital \>5k SKUs)** | Client-side MiniSearch \+ Postgres `pg_trgm` — **₹0** | Dedicated Meilisearch (`t4g.medium` Mumbai) — **₹3,400** (\$40) | HA Meilisearch Cluster (`m6g.large` × 2\) — **₹17,000** (\$200) |
| **CDN, WAF & Custom Domains** | Cloudflare Pro \+ SSL for SaaS — **₹2,125** (\$25) | Cloudflare Pro \+ 1,000 Custom Hostnames — **₹10,200** (\$120) | Cloudflare Business \+ 5,000 Custom Hostnames — **₹42,500** (\$500) |
| **Off-Site Backups & Observability** | S3 Mumbai Vault \+ Sentry Team \+ BetterStack — **₹2,550** (\$30) | S3 \+ Sentry \+ Grafana Cloud — **₹7,650** (\$90) | S3 Immutable Vault \+ Full APM/Logs — **₹25,500** (\$300) |
| **Total Monthly Cloud Infra** | **\~₹22,100 / mo (\$260)** | **\~₹91,800 / mo (\$1,080)** | **\~₹3,07,700 / mo (\$3,620)** |
| **Infra Cost per Active Shop** | **₹88.40 / shop** (at 250 shops) | **₹91.80 / shop** (at 1,000 shops) | **₹61.54 / shop** (at 5,000 shops) |

## **8.4 Service Level Objectives (SLOs) & Disaster Recovery**

* **Public QR Storefront Availability:** `99.95%` monthly uptime (Cloudflare Edge serves stale-while-revalidate snapshots even if origin experiences brief maintenance).  
* **Latency Targets:** Public QR page `p95 < 250ms` (CDN hit) / `< 1.5s` mobile 4G LCP; Counter POS local checkout `< 100ms` (offline-first).  
* **Disaster Recovery:** RPO `< 5 minutes` (Supabase PITR WAL archiving); RTO `< 30 minutes` (automated Terraform/ECS re-provisioning in `ap-south-1`).

# **SECTION 9: MONTHLY SAAS UNIT ECONOMICS & PRICING MODEL**

## **9.1 4-Tier SaaS Pricing Architecture (INR, Excl. 18% GST)**

**Table 9.1: Pricing Tiers & Packaging Strategy**

| Plan Tier | Monthly Price | Annual Price (2 Mos Free) | Target Segment & Core Value Unlock |
| :---- | :---- | :---- | :---- |
| **1\. Free Compliance Wedge** | **₹0** | **₹0** | Acquisition funnel for skeptical UP chemists: Compliant FSDA Public Webpage, Form 20/21 \+ Pharmacist Profile, Downloadable Counter QR PDF, Manual/Checklist weekly stock update. |
| **2\. Retail Pro POS & Accounting** | **₹799 / mo** | **₹7,999 / yr** | Standalone retail chemists: Legacy Excel Bridge (Marg/Busy/Tally), Auto-Salt Enrichment, Offline-First Cloud POS, MedusaJS Storefront Sync, WhatsApp Day-6 & Expiry Alarms, Full GST & Balance Sheet, No-Code Theme Customizer. |
| **3\. Hospital Compliance Enterprise** | **₹2,499 / mo** | **₹24,999 / yr** | Hospital & in-patient pharmacies: Mandatory 4-Category PTR vs. PTC Transparency Engine, High-Concurrency Search, Multi-Pharmacist Shift Roster, Custom Domain, Priority FSDA Audit Pack & Support. |
| **4\. Multi-Branch Chain** | **₹699 / branch / mo** | **₹6,999 / branch / yr** | Chains (min 5 outlets): Consolidated Org P\&L, Inter-Branch Stock Transfers, Central Compliance Monitor, Dedicated Account Manager. |

*Ancillary One-Time Revenue:* Physical Tabletop Acrylic QR Standee (**₹399** delivered via Field Agent, COGS \~₹140 \-\> 65% margin); Assisted On-Site Catalog Digitization (₹999).

## **9.2 Per-Tenant Variable COGS & Gross Margin Analysis (At 1,000 Active Shops)**

Assume a realistic 1,000-shop active cohort: **400 Free Wedge shops** \+ **500 Retail Pro shops (₹799)** \+ **100 Hospital Enterprise shops (₹2,499)**.

* **Monthly Recurring Revenue (MRR):** `(500 × ₹799) + (100 × ₹2,499) = ₹3,99,500 + ₹2,49,900 = ₹6,49,400 / mo` (**Blended Paid ARPU \= ₹1,082 / mo** across 600 paying shops; **₹649 / mo** across all 1,000 active shops).

**Table 9.2: Monthly Variable Cost (COGS) per Paid Shop & Gross Margin**

| Cost Line Item | Retail Pro (₹799/mo) | Hospital Enterprise (₹2,499/mo) | Notes / Driver |
| :---- | :---- | :---- | :---- |
| **Cloud Infra (Amortized incl. Free Tier subsidy)** | ₹153 | ₹220 | Covers 600 paid \+ 400 free shops (`₹91,800 / 600` baseline) |
| **WhatsApp Business API & DLT SMS Alerts** | ₹38 | ₹95 | OTPs, Day-6 alarms, daily expiry digests (\~40–100 msgs/mo) |
| **Payment Gateway Fee (Razorpay / UPI 2%)** | ₹16 | ₹50 | Lower (\~0.5%) on UPI Autopay |
| **Total Monthly Variable COGS** | **₹207** | **₹365** |  |
| **Monthly Gross Profit per Shop** | **₹592** | **₹2,134** |  |
| **SaaS Gross Margin (%)** | **74.1%** | **85.4%** | **Blended Paid Gross Margin: \~78.5%** |

## **9.3 CAC, LTV, Payback Period & Break-Even Economics**

* **Field Sales Executive Productivity:** 1 UP district agent (base salary ₹20,000/mo \+ ₹5,000 travel \+ 15% recurring commission on paid conversions) onboards 25 Free Wedge shops/month and converts 12 to Paid plans/month.  
* **Fully Loaded CAC (Blended):** **₹2,150 per paid shop** (drops to `< ₹1,400` as organic WhatsApp referrals and annual prepayments scale).  
* **Monthly Churn Assumptions:** `3.0%/mo` on Retail Pro (33-month average lifetime); `1.2%/mo` on Hospital Enterprise (83-month average lifetime) \-\> Blended Paid Lifetime ≈ `38 months`.  
* **Customer Lifetime Value (LTV):** `Blended Paid ARPU (₹1,082) × Gross Margin (78.5%) × 38 months = ₹32,276`.  
* **LTV : CAC Ratio:** **`15.0×`** (healthy SaaS benchmark is `> 3×`).  
* **CAC Payback Period:** **`2.5 months`** (`₹2,150 / ₹849 blended monthly gross profit`) — or **immediate Day-1 payback** on Annual Plans (₹7,999 / ₹24,999 upfront).  
* **Operating Break-Even (Covering 6-Person Core Tech Team \+ Infra \~₹7.5L/mo fixed burn):** Reached at **\~885 paying pharmacies** (\~735 Retail Pro \+ 150 Hospital Enterprise), achievable within 6–8 months post-pilot across top 10 UP districts.

# **SECTION 10: EXHAUSTIVE QA & UP FSDA COMPLIANCE TEST PLAN**

## **10.1 UP FSDA Regulatory & Compliance Acceptance Test Suite**

**Table 10.1: Mandatory Regulatory Acceptance Test Cases**

| Test ID | Regulatory Rule Verified | Test Procedure & Input | Expected Pass Result |
| :---- | :---- | :---- | :---- |
| **TC-FSDA-01** | Zero Login Wall (FSDA-01) | Open `/p/{branch-slug}` in clean Incognito mobile browser with zero cookies/tokens. | HTTP 200; full compliance header & stock catalog render with zero auth/OTP modal. |
| **TC-FSDA-02** | Locked Compliance Header (PUB-01) | Store Admin sets primary color to `#FFFFFF` and tries injecting custom CSS to hide header. | Contrast validator rejects `#FFFFFF`; `.fsda-compliance-header` remains 100% visible at WCAG AA+. |
| **TC-FSDA-03** | Retail vs. Hospital PTR Masking | Query `public_storefront_inventory` as `anon` for a `retail` tenant vs. a `hospital` tenant. | `retail` returns `ptr_price = NULL`, `ptc_price = NULL`; `hospital` returns exact `ptr_price`, `ptc_price`, `mrp`. |
| **TC-FSDA-04** | Hospital 4-Category Coverage | Switch category tabs on Hospital QR page (`Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`). | All 4 categories display Generic Salt, Brand, Manufacturer, PTR, PTC, and overhead disclaimer. |
| **TC-FSDA-05** | Anti-Rented Pharmacist Control | Register UPSPC Reg No. `UP-99881` on Shop B while already active on Shop A. | Super Admin KYC console blocks auto-approval and raises high-severity `DUPLICATE_UPSPC` flag. |
| **TC-FSDA-06** | Dynamic Shift Photo Swap | Pharmacist B checks in on Counter POS at 14:00 IST. Scan public QR 5 seconds later. | Public QR header displays Pharmacist B's passport photo, name, and UPSPC Reg No. |
| **TC-FSDA-07** | Day-6 & Day-7 Stale-Stock Alarm | Backdate `last_stock_updated_at` to `NOW() - 145 hours` (Day 6\) and run `fsda-weekly-stock-alarm`. | `compliance_state` flips to `WARNING_AMBER`; WhatsApp \+ SMS \+ red banner trigger with 1-tap Confirm link. |
| **TC-FSDA-08** | Midnight Expired-Batch Quarantine | Seed batch with `expiry_date = YESTERDAY`; run `00:01 IST` quarantine cron. | `is_expired_quarantined = true`; batch disappears from Public QR and is hard-blocked in POS. |
| **TC-FSDA-09** | Printable Standee QR Integrity | Generate A4 & A5 bilingual PDF standee; scan printed QR with iOS & Android cameras. | Redirects via permanent short URL to exact branch page even after custom domain is attached. |
| **TC-FSDA-10** | Multi-Branch Licence Isolation | Create 2 branches under 1 Chain Org with distinct Form 20/21 licences and stock. | Each branch generates its own unique URL, QR PDF, licence header, and isolated stock list. |

## **10.2 Multi-Tenant Security & RLS Penetration Test Suite**

* **SEC-01 (Cross-Tenant IDOR):** Authenticate as Shop A Owner \-\> attempt `SELECT/UPDATE/DELETE` on Shop B's `inventory_batches` and `ledger_transactions` via direct Supabase REST API \-\> MUST return `0 rows` / HTTP `403`.  
* **SEC-02 (Header Spoofing):** Send forged `x-tenant-id: <Shop-B-UUID>` header from client to Next.js API \-\> Edge Middleware MUST strip client header and enforce verified host/JWT claim.  
* **SEC-03 (Counter Staff Privilege Escalation):** Authenticate as `counter_staff` \-\> query `balance_sheet_entries` or `POST /api/v1/inventory/excel-import` \-\> MUST return HTTP `403` and log security audit event.  
* **SEC-04 (Anon Direct Table Probe):** Query `inventory_batches` directly as `anon` role \-\> MUST be denied (all public reads routed strictly through `public_storefront_inventory` view).  
* **SEC-05 (KYC Signed URL Expiry):** Request Form 20 PDF signed URL from `kyc-private` \-\> verify HTTP `200` at `t=10s` and HTTP `400/403` at `t=65s`.

## **10.3 Edge-Case & Performance Load Test Suite**

1. **Offline POS Disconnect & Reconciliation Test:** Disable network on POS PWA \-\> process 25 cash/UPI bills (including multi-batch FEFO decrements & Schedule H1 prescriptions) \-\> reconnect network \-\> assert all 25 bills receive sequential GST invoice numbers with zero duplicate billing (`idempotency_key`) and exact stock sync to MedusaJS.  
2. **Dirty Legacy Excel Stress Test:** Upload 5,000-row Marg ERP `.xlsx` containing 50 duplicate SKUs, 200 missing Generic Salts, 15 expired batches, and Hindi characters \-\> assert parser completes `< 45s`, auto-enriches `>= 90%` salts, isolates conflicts in Quarantine UI, and commits cleanly.  
3. **High-Concurrency Hospital QR Load Test (k6):** Simulate **1,000 concurrent virtual users** scanning and searching a 10,000-SKU hospital pharmacy QR page while **50 concurrent POS terminals** post live sales \-\> assert `p95 < 250ms` on public reads, `0%` HTTP 5xx errors, and `< 20%` CPU impact on primary PostgreSQL (validating CQRS/Edge isolation).

## **10.4 Pre-Launch Go-Live Sign-Off Checklist**

- [ ] **Regulatory:** 15-point FSDA Inspector Self-Audit passed on both Retail and Hospital pilot accounts; DPDP Act 2023 India residency (`ap-south-1`) verified.  
- [ ] **Security:** 100% pass rate on `SEC-01` through `SEC-05`; Cloudflare WAF & Upstash rate limits active; PITR & nightly S3 Mumbai backups verified via test restore.  
- [ ] **Reliability:** k6 1,000-VU hospital QR load test passed; dirty Excel stress testing passed; MedusaJS \<-\> Supabase catalog sync verified (offline POS reconciliation scheduled for Phase 2 / Post-MVP Week 4).  
- [ ] **Operations:** TRAI DLT SMS & WhatsApp Business templates approved; Razorpay/UPI Autopay webhooks verified in live mode; Kanpur & Lucknow field agents trained on geo-tagged standee verification.

