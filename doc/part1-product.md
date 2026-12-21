# **UP FSDA Pharmacy SaaS — Single-Source-of-Truth Product & Technical Blueprint (Part 1\)**

**Document Scope:** Part 1 of Product & Technical Blueprint (Regulatory Specification, Market/PMF & Edge-Case Architecture, Functional Requirements & RBAC Dashboards)

Target Product: Multi-Tenant SaaS Web Application for Retail Medical Shops & Hospital Pharmacies in Uttar Pradesh (FSDA Compliance Portal \+ Cloud POS \+ MedusaJS Inventory Sync \+ Accounting \+ Legacy Excel Bridge)

Jurisdiction: State of Uttar Pradesh, India (All 75 Districts)

**Primary Regulatory Anchor:** UP FSDA Circular No. FSDA/OC/2026-27/3208 (Issued October 1, 2026; Effective November 1, 2026; Hospital Compliance Deadline December 31, 2026\)

Document Status: Baseline Architecture & Product Specification v1.0 (December 2026\)

*Regulatory Note: This specification translates published provisions of UP FSDA Circular No. FSDA/OC/2026-27/3208 and the Drugs and Cosmetics Act, 1940 / Rules, 1945 into software engineering requirements. Pharmacy tenants should confirm district-specific notices with their local Drug Licensing Authority / Drug Inspector.*

# **SECTION 1: COMPLETE REGULATORY & COMPLIANCE SPECIFICATION (UP FSDA ADVISORY)**

## **1.1 Order Metadata, Jurisdictional Scope & Statutory Deadlines**

The Food Safety and Drug Administration (FSDA), Uttar Pradesh issued Circular No. FSDA/OC/2026-27/3208 following a statewide review of 214 hospital pharmacies in which 36 of 130 examined medicines carried MRPs exceeding 10 times their procurement price (with extreme markups reaching up to 67 times), as reported in [Vyapar's UP FSDA Rule Analysis](https://vyaparapp.in/blog/up-fsda-pharmacy-website-rule/) and [SidhaHisab's Compliance Guide](https://sidhahisab.com/blog/up-fsda-pharmacy-website-rule). The directive is a mandatory transparency order—not a blanket price-control order—operating alongside existing DPCO 2013 and NPPA pricing regulations.

**Table 1.1: Regulatory Order Metadata & Enforcement Timeline**

| Attribute | Official / Reported Specification | Software Engineering Implication |
| :---- | :---- | :---- |
| **Circular Reference No.** | `FSDA/OC/2026-27/3208` | Hard-coded regulatory citation in compliance footer, standee PDFs, and audit exports. |
| **Issuing Authority** | Dr. Roshan Jacob, Secretary & Commissioner, Food Safety & Drug Administration (FSDA), Uttar Pradesh | Referenced in compliance verification certificates and onboarding guidance. |
| **Issue Date** | October 1, 2026 (also cited as October 6, 2026 in certain trade circulars) | Compliance rule version `v2026.10` tracked in `compliance_policy_versions` table. |
| **Effective Date (Statewide)** | November 1, 2026 (all licensed retail & hospital pharmacies) | Immediate day-1 enforcement on tenant activation; public page live upon onboarding. |
| **Special Inspection Drive** | November 24 – December 4, 2026 (hospital pharmacies; FSDA Lucknow acted against 13 hospital pharmacies and suspended 9 licences, per [InstaMG](https://instamg.in/free-fsda-website) and [Medical Dialogues](https://medicaldialogues.in/news/industry/pharma/up-directs-hospital-pharmacies-to-display-medicine-purchase-selling-prices-launches-statewide-drive-185260)) | High-urgency GTM wedge; software must generate an inspection-ready audit bundle in 1 click. |
| **Hospital Compliance Deadline** | December 31, 2026 (full statewide hospital/in-patient PTR & PTC disclosure mandate) | Automated deadline countdown banner for `HOSPITAL_INPATIENT_PHARMACY` tenants. |
| **Geographic Jurisdiction** | All 75 Districts of Uttar Pradesh (Noida/Gautam Buddha Nagar, Ghaziabad, Lucknow, Kanpur Nagar, Varanasi, Prayagraj, Agra, Meerut, Gorakhpur, etc.) | District master table (`up_districts`, 75 rows) used for territory routing, DL prefix validation, and compliance heatmaps. |
| **Covered Entities** | Every licensed retail medical store (Form 20 / Form 21\) and every hospital / nursing-home / in-patient pharmacy in UP | Multi-tenant system enforces 1 dedicated public compliance page \+ QR per licensed premises (not per brand). |
| **Governing Statute** | [The Drugs and Cosmetics Act, 1940](https://mohfw-dohfw.gov.in/static/uploads/2026/05/bf44d1acbe4866716a5d8abde49086e2.pdf) & [Drugs and Cosmetics Rules, 1945](https://www.legitquest.com/act/drugs-rules-1945/C773) | Software enforces Rule 65 licence conditions, Rule 65(2) pharmacist presence, and Rule 65(3) billing/purchase records. |

## **1.2 Tiered Compliance Rules Engine (Retail Chemist vs. Hospital Pharmacy)**

The platform implements a deterministic **Compliance Rules Engine** driven by a branch-level attribute tenant\_compliance\_tier (RETAIL\_CHEMIST, HOSPITAL\_INPATIENT\_PHARMACY, or `RETAIL_WITH_PRICE_DISCLOSURE` for districts where local Drug Inspectors issue broader price-list notices).

### **1.2.1 Tier 1: Common Mandatory Rules (Applicable to ALL UP Pharmacies)**

Every licensed pharmacy branch on the platform MUST satisfy all 9 baseline technical and regulatory mandates automatically:

**Table 1.2: Tier 1 Mandatory Compliance Requirements (All Retail & Hospital Pharmacies)**

| Rule ID | Regulatory Mandate | Exact Data Fields & Validation Rules | System Enforcement & UI Behavior |
| :---- | :---- | :---- | :---- |
| **FSDA-01** | **Publicly Accessible Webpage (Zero Login Wall)** | Dedicated HTTPS URL (`https://rx.platform.in/{branch_slug}` or custom domain). HTTP 200 without auth cookies, OTP, signup modal, or app-install wall. | Middleware explicitly bypasses authentication on `/p/:branchSlug/*`. Social profiles (Facebook, WhatsApp Catalog, Google Business) are flagged as non-compliant substitutes. |
| **FSDA-02** | **Billing-Counter QR Code & Printed URL Display** | High-contrast QR (Error Correction Level H) encoding permanent short redirect URL \+ human-readable URL printed below QR. | Auto-generated 300 DPI printable PDFs (A4, A5, Tabletop Acrylic Standee, Counter Sticker) in Hindi & English. Short redirect remains immutable even if tenant attaches a custom domain later. |
| **FSDA-03** | **Legal Firm Name & Licence Holder** | `firm_legal_name` (string, exact match to licence), `licence_holder_name` (Proprietor/Partner/Director), `constitution_type`. | Locked in public compliance header; edits require document re-upload or KYC review log. |
| **FSDA-04** | **Valid Drug Licence Numbers (Form 20 & Form 21\)** | `form_20_number` (non-Schedule C/C1 retail), `form_21_number` (Schedule C/C1 biological/special), optional `form_20b`/`form_21b` (wholesale), `issue_date`, `valid_upto_date`, `dl_scan_url`. | Regex validation for UP DL formats (e.g., `UP-KN-20-XXXX` / `UP-GB-21-XXXX`). Displays green "Active" badge; triggers automated renewal alerts at 90/60/30 days before expiry. |
| **FSDA-05** | **Licensed Premises Address & Timings** | `premises_address_line1`, `locality`, `district_id` (1 of 75 UP districts), `pincode` (6-digit UP PIN), `geo_lat/lng`, `operating_hours`. | Exact match to Form 20/21 premises schedule; rendered prominently in header with tap-to-open Maps directions. |
| **FSDA-06** | **Appointed Registered Pharmacist Profile** | `pharmacist_full_name`, `qualification` (D.Pharm/B.Pharm/Pharm.D), `upspc_reg_number`, `upspc_valid_upto`, `pharmacist_mobile`. | Requires **Pharmacist OTP Consent** on their own mobile number during onboarding to prove authenticity and prevent ghost/rented licences. |
| **FSDA-07** | **Pharmacist Passport Photograph** | High-clarity front-facing passport photo (JPEG/WebP, min 300x300px, face-detection validated, max 2 MB). | Rendered prominently beside UPSPC Reg No. in the public header. Supports dynamic shift switching for multi-pharmacist stores. |
| **FSDA-08** | **Mandatory Weekly Stock Updates (≤ 7 Days)** | Live inventory availability list (`In Stock` / `Out of Stock` / optional quantity) \+ immutable `last_stock_updated_at` timestamp (IST). | Automatically refreshed on every POS sale/purchase or Excel upload. If no stock movement occurs, owner gets a 1-tap "Confirm Stock Unchanged" attestation that logs a timestamped compliance event. |
| **FSDA-09** | **Pharmacovigilance & Audit Transparency** | PvPI Adverse Drug Reaction helpline (`1800-180-3024`) on counter standee \+ immutable 52-week `stock_update_audit_log`. | One-click "Download Inspector Compliance Report (PDF)" proving continuous weekly compliance history. |

### **1.2.2 Tier 2: Hospital & In-Patient Pharmacy Mandatory Disclosure Rules**

For any tenant classified as `HOSPITAL_INPATIENT_PHARMACY` (hospitals, nursing homes, clinics serving admitted in-patients), the Rules Engine **locks ON** the public price-transparency schema and prevents the store admin from hiding pricing columns.

**Table 1.3: Tier 2 Hospital & In-Patient Pharmacy Item-Level Disclosure Schema**

| Column / Field | Mandatory Across All 4 Product Categories? | Data Specification & Formatting Rule | Regulatory Rationale |
| :---- | :---- | :---- | :---- |
| **Product Category** | Mandatory Enum: MEDICINE, MEDICAL\_DEVICE, SURGICAL\_CONSUMABLE, NUTRACEUTICAL | Filterable tabs on public portal so patients/inspectors can audit surgicals, stents, IV sets, implants, and supplements alongside drugs. | Prevents hospitals from hiding high-margin consumables/devices outside the medicine list. |
| **Generic Name (Salt / Formula)** | Yes (100% of items) | Full active salt composition \+ strength \+ dosage form (e.g., `Meropenem 1g Injection`, `Ceftriaxone 1g + Sulbactam 500mg`). Auto-enriched from Global Master DB. | Enables patients and doctors to compare identical molecules across brands. |
| **Brand Name** | Yes (100% of items) | Exact commercial trade name \+ pack size/unit (e.g., `Meronem 1g Vial`, `Strip of 10 Tabs`). | Matches hospital discharge/in-patient pharmacy bill line items verbatim. |
| **Manufacturer / Marketer Name** | Yes (100% of items) | Legal Manufacturer and Marketer name as printed on primary/secondary packaging (aligning with Section 18A & Rule 84-D). | Ensures supply-chain traceability and prevents unverified private-label markups. |
| **PTR (Price to Retailer)** | Yes (100% of active batches) | Wholesale purchase/procurement price per selling unit in ₹ (2 decimal places), derived directly from purchase invoice batch lot. | Exposes hospital procurement cost to fulfill UP FSDA transparency directive. |
| **PTC (Price to Consumer)** | Yes (100% of active batches) | Actual selling price billed to the patient per unit in ₹ (must satisfy `PTC <= MRP`). | Allows real-time patient verification against the hospital pharmacy invoice. |
| **MRP & Transparency Footnote** | Recommended / Auto-calculated | Printed Maximum Retail Price (₹) \+ derived `PTR-to-PTC Spread (₹ and %)` \+ GST slab. Includes standard disclosure note: *"The difference between PTR and PTC includes applicable GST, cold-chain/storage, staffing, expiry wastage, and operational overheads, and does not represent net profit."* | Prevents consumer misinterpretation while maintaining 100% regulatory transparency. |

## **1.3 Inspection, Enforcement, Statutory Penalties & Common Compliance Traps**

### **1.3.1 Statutory Enforcement Framework (Drugs and Cosmetics Act, 1940 & Rules, 1945\)**

Non-compliance with UP FSDA Circular FSDA/OC/2026-27/3208 is enforced by District Drug Inspectors as a breach of **Licence Conditions** under the Drugs and Cosmetics Act, 1940 and Drugs and Cosmetics Rules, 1945:

**Table 1.4: Statutory Provisions, Penalties & Platform Risk Mitigation**

| Statutory Provision | Legal Scope & Offence | Penalty / Enforcement Action | Automated Platform Safeguard |
| :---- | :---- | :---- | :---- |
| **Rule 65 (Drugs Rules, 1945\)** | Conditions of retail sale licences (Form 20/21), including Rule 65(2) (compounding/dispensing only under personal supervision of a Registered Pharmacist) and Rule 65(3) (mandatory cash/credit memo and chronological purchase bills). | Treated as breach of licence condition; triggers show-cause notice and administrative action under Rule 66\. | Live on-duty pharmacist shift check-in synced to QR page; automated Rule 65(3)-compliant GST cash/credit memos and purchase invoice archive. |
| **Rule 66 (Drugs Rules, 1945\)** | Cancellation and Suspension of Licences by the Licensing Authority after show-cause notice for non-compliance with Act/Rules/Circulars. | Immediate temporary suspension (e.g., 9 hospital pharmacy licences suspended in Lucknow in Nov 2026\) or permanent cancellation of Form 20/21. | 6-day stale-stock escalation alarms, mandatory field validation before publishing, and 1-click Inspector Audit Pack. |
| **Section 22 (D\&C Act, 1940\)** | Powers of Drug Inspectors to inspect premises, take samples, demand registers/records (`Section 22(1)(cca)`), and issue Form 15 prohibition orders (up to 20 days). | On-the-spot stock freeze, seizure of non-compliant inventory, and formal inspection memo. | Instant mobile-accessible digital purchase register, Schedule H1 register, and 52-week stock update log. |
| **Section 18(c) & Section 27(b)(ii)** | Selling, stocking, or exhibiting drugs for sale without a valid drug licence (including operating after licence expiry or suspension). | Imprisonment of 3 to 5 years \+ fine ≥ ₹1,00,000 or 3× value of confiscated drugs, whichever is higher (with stricter state amendments in Uttar Pradesh). | Hard-warning renewal tracker at 90/60/30/7 days before Form 20/21 expiry; blocks public "Active Licence" badge if licence expires. |
| **Section 18A & Section 28** | Failure to disclose name of manufacturer/marketer or source of acquisition of drugs. | Imprisonment up to 1 year and/or fine (minimum ₹20,000 under Section 28). | Mandatory `manufacturer_name` and `supplier_invoice_id` capture on every inward purchase batch. |

### **1.3.2 FSDA Drug Inspector Field Verification Checklist (15-Point Audit)**

Every tenant branch can run this built-in **Self-Audit Checklist** inside the Compliance Center before an inspection:

* Check 1: Physical QR code standee \+ printed website URL is visibly displayed at the customer-facing side of the billing counter (not hidden behind glass or printed only on paper bills).  
* Check 2: Scanning the QR code with an ordinary smartphone camera opens the pharmacy webpage in `< 3 seconds` over mobile data with **zero login, OTP, or app download wall**.  
* Check 3: Webpage header displays exact Legal Firm Name matching Form 20 and Form 21 licences.  
* Check 4: Both Form 20 and Form 21 licence numbers and validity dates are accurately published and currently unexpired.  
* Check 5: Licensed Premises Address on the webpage matches the physical shop address on the Drug Licence verbatim.  
* Check 6: Appointed Pharmacist's Full Name and valid UP State Pharmacy Council (UPSPC) Registration Number are displayed.  
* Check 7: Clear passport-size photograph of the **currently on-duty pharmacist** is displayed and visually matches the person physically supervising dispensing at the counter.  
* Check 8: Public stock list displays an explicit `"Last Stock Updated"` timestamp within the past **7 calendar days (≤ 168 hours)**.  
* Check 9: Random spot-check of 5 physical shelf medicines matches availability status on the public webpage.  
* Check 10 (Hospital Only): Public catalog includes all 4 categories: Medicines, Medical Devices, Surgical Consumables, and Nutraceuticals.  
* Check 11 (Hospital Only): Every item displays Generic Name (Salt/Formula), Brand Name, and Manufacturer/Marketer Name.  
* Check 12 (Hospital Only): Every item displays accurate PTR (matching supplier purchase invoice) and PTC (matching patient bill).  
* Check 13: Multi-branch chains maintain separate, premises-specific webpages and QR codes for each licensed outlet.  
* Check 14: Purchase bills (chronological) and Schedule H1/sales cash-credit memos are immediately retrievable for inspector verification under Rule 65(3).  
* Check 15: A historical log of weekly stock updates is available to prove ongoing compliance (not a one-time setup).

### **1.3.3 Common Compliance Traps & Automated Software Guardrails**

**Table 1.5: Compliance Traps vs. Engineered Guardrails**

| Common Compliance Trap | Why Chemists Fail Inspection | Automated Platform Guardrail |
| :---- | :---- | :---- |
| **QR printed only on paper bills** | Customer only sees QR *after* paying; violates counter display rule. | Standee Generator enforces A4/A5 counter display PDF \+ Field Agent geo-tagged counter photo verification. |
| **Login / Phone OTP wall on public page** | Chemists accidentally use e-commerce templates that force customer signup. | Zero-auth public route architecture; automated CI/CD check verifies HTTP 200 without auth headers. |
| **Stale stock (\> 7 days old)** | Static websites built by local agencies go stale in Week 2 when nobody updates them. | Auto-sync from POS/Excel \+ Day-5 info reminder \+ Day-6 Amber WhatsApp/SMS alarm \+ 1-tap "Confirm No Change" fallback. |
| **Social media / WhatsApp link as website** | Facebook pages or WhatsApp Business catalogs cannot display structured Form 20/21 \+ searchable weekly stock/PTR-PTC. | Dedicated indexed HTTPS web storefront per licensed branch. |
| **Rented / Absent Pharmacist mismatch** | Public photo shows Pharmacist A, but Inspector finds unverified staff at counter. | Pharmacist OTP consent \+ Shift Check-In/Out dynamically updates on-duty photo \+ duplicate UPSPC detection across tenants. |
| **Missing surgicals/devices in Hospital PTR-PTC** | Hospital uploads only tablets/injections, omitting high-margin consumables (IV sets, gloves, catheters, stents). | Hospital tier enforces mandatory category coverage check and warns if `SURGICAL_CONSUMABLE` or `MEDICAL_DEVICE` count is 0\. |

# **SECTION 2: MARKET RESEARCH, PRODUCT-MARKET FIT (PMF) & EDGE CASES**

## **2.1 UP Pharmacy Market Research & Structural Pain Points**

Uttar Pradesh is India's largest state pharmaceutical retail market by population and outlet volume, spanning high-density urban medical hubs (Lucknow, Kanpur, Noida, Ghaziabad, Varanasi, Prayagraj, Agra, Meerut) and semi-urban/rural tehsil markets across all 75 districts.

**Table 2.1: UP Market Segmentation — Standalone Retail Chemists vs. Hospital Pharmacies**

| Dimension | Standalone Retail Chemists (Tier 1/2/3 UP) | Hospital & In-Patient Pharmacies | Multi-Branch Retail Chains |
| :---- | :---- | :---- | :---- |
| **Typical Profile** | Family-run medical stores in Kanpur (Birhana Road/Swaroop Nagar), Lucknow (Aminabad/Gomti Nagar), Noida sectors, and district towns. 1,500–6,000 SKUs. | Attached to 20–500+ bed private hospitals, nursing homes, and diagnostic/specialty centers. 2,000–12,000 SKUs (heavy on injectables, surgicals, devices). | Regional chains (3–50+ outlets) operating under one corporate group with separate Form 20/21 licences per branch. |
| **Current Tech Stack** | 40% paper/manual or basic Excel; 50% legacy Windows desktop software (Marg ERP, Busy, Vyapar, Tally); \<10% cloud POS. | Legacy hospital HMS billing modules or Marg ERP; disconnected from public web portals; complex batch/in-patient credit billing. | Fragmented local Marg/GoFrugal installs per branch with manual end-of-day consolidation. |
| **Primary Compliance Pain** | Fear of licence suspension, low IT literacy, unwillingness to pay ₹5,000–₹15,000 to web agencies, inability to manually update stock weekly. | Extreme regulatory scrutiny (Nov–Dec 2026 raids); massive operational burden of exposing PTR & PTC across thousands of surgicals/medicines without breaking billing. | Managing 10–50 separate branch webpages, distinct Drug Licences, and rotating pharmacist rosters across outlets. |
| **Decision Maker** | Shop Proprietor (often also the pharmacist or works with 1–2 counter boys). | Hospital Director / Medical Superintendent / Pharmacy Head. | Chain Founder / Operations Director. |

### **2.1.1 UPCDA Concerns & Grassroots Adoption Barriers**

Trade bodies such as the **Uttar Pradesh Chemists & Druggists Association (UPCDA)** and district chemist associations (Kanpur, Lucknow, Gautam Buddha Nagar) have highlighted four structural friction points:

1. **Low IT Literacy & Language Barrier:** Many single-shop owners are comfortable with WhatsApp and basic desktop billing hotkeys, but cannot manage web domains, hosting, CMS panels, or English-only dashboards.  
2. **Staff Shortages & Weekly Maintenance Fatigue:** Single-counter shops with 1–2 staff cannot spare 3–4 hours every Sunday to manually edit a website's stock list.  
3. **Cost Sensitivity:** Local web developers quoting ₹2,000–₹10,000+ for static sites create resentment when the rule provides no direct revenue upside.  
4. **The "Rented Pharmacist Licence" Crackdown:** Historically, some non-pharmacist store owners operated by listing a registered pharmacist on paper who was rarely present on premises. With UP FSDA mandating the pharmacist's **passport photo \+ UPSPC registration number** on the public counter QR page, Drug Inspectors can now verify Rule 65(2) physical presence in 5 seconds. Our platform protects compliant owners via **OTP-verified pharmacist onboarding**, **multi-shift handover logging**, and **platform-wide duplicate UPSPC checks**.

### **2.1.2 Competitive Differentiation Matrix**

**Table 2.2: Competitive Landscape in Uttar Pradesh**

| Capability | Legacy Desktop ERPs (Marg ERP / Busy / Tally) | Compliance-Only Micro-Sites (InstaMG / SidhaHisab / Agencies) | Our Multi-Tenant Pharmacy SaaS Platform |
| :---- | :---- | :---- | :---- |
| **UP FSDA Public Webpage & Counter QR** | None natively; billing software alone does not satisfy the rule. | Yes (core offering). | **Yes — 100% automated, zero-login, bilingual, tiered rules engine.** |
| **Hospital PTR vs. PTC 4-Category Table** | Internal only (not web-published). | Basic or partial support. | **Full batch-level PTR/PTC/MRP \+ Generic Salt \+ 4-category filterable table.** |
| **Legacy Excel / Marg Bridge** | N/A (source system). | Basic CSV upload. | **Smart Visual Column-Mapper \+ Auto-Salt Enrichment \+ Saved ERP Templates.** |
| **Cloud POS \+ Offline Counter Billing** | Desktop-only (Windows lock-in, no mobile/cloud sync). | None or minimal. | **Offline-first PWA POS \+ MedusaJS real-time inventory sync.** |
| **GST Accounting & Balance Sheet** | Strong, but complex legacy UX. | None. | **Built-in GST Ledger, PTR-PTC Margin P\&L, Supplier Payables & Balance Sheet.** |
| **No-Code Storefront Theme Customizer** | None. | Fixed templates only. | **Live-preview customizer with locked FSDA compliance header.** |
| **Multi-Pharmacist Shift Switching** | Not linked to public display. | Static pharmacist photo. | **1-tap shift check-in/out dynamically updating public QR pharmacist photo.** |

## **2.2 Product-Market Fit (PMF) Strategy & GTM Wedge**

**Core Positioning:** *"100% UP FSDA Compliant in 5 Minutes — Zero IT Skills Needed. Start with Your Free/Low-Cost QR Compliance Page, Upgrade Seamlessly to Full Pharmacy POS & Accounting."*

1. **The "5-Minute Zero-IT Onboarding" Wedge:**  
   * Minute 1: Mobile OTP login (Hindi/English toggle) \-\> Select Retail Chemist or Hospital Pharmacy.  
   * Minute 2: Snap photos of Form 20 & Form 21 Drug Licences \-\> OCR auto-extracts Firm Name, DL Numbers, Validity Dates, and Premises Address.  
   * Minute 3: Enter Pharmacist UPSPC Reg No., snap passport photo \-\> Pharmacist receives instant SMS/WhatsApp OTP to approve listing.  
   * Minute 4: Initialize stock via **3 friction-free paths**: (a) Drop Marg/Busy/Excel export into Smart Bridge, (b) Tick stocked medicines from pre-loaded 10,000+ UP Top Medicines checklist, or (c) Start live Cloud POS billing.  
   * Minute 5: Public compliance URL goes live immediately \-\> 1-click download of print-ready **A4/A5/Acrylic Counter QR Standee PDF** (plus optional ₹299–₹499 physical acrylic standee delivery via Field Sales Agents).  
2. **Hybrid Excel-Sync \+ Web POS Workflow:**  
   * Never force a Marg ERP power-user to rip-and-replace on Day 1\. Let them use our **Legacy Excel Bridge** to stay 100% FSDA compliant in 30 seconds/week, then convert them to our Cloud POS & Accounting module once they experience automated expiry alerts, WhatsApp click-and-collect orders, and instant P\&L dashboards.  
3. **B2B2C Distribution Flywheel:**  
   * District-level Field Sales Executives target medical wholesale markets (e.g., Birhana Road in Kanpur, Aminabad in Lucknow) and hospital clusters, onboarding 5–10 shops/day with physical QR standees.

## **2.3 Comprehensive Edge Cases & Engineering Resilience Specifications**

**Table 2.3: Operational Edge Cases & Technical Mitigation Architecture**

| Edge Case Scenario | Real-World Failure Mode | System Architecture & Engineering Resolution |
| :---- | :---- | :---- |
| **1\. Intermittent Internet Drops at the Shop Counter** | Counter billing halts during broadband/4G outages; stock diverges from public QR page. | **Offline-First PWA Architecture:** Counter POS stores active product/batch catalog in IndexedDB (via RxDB/Dexie). Invoices generate locally with offline provisional sequence IDs (`OFF-{terminalId}-{seq}`), reconciled to sequential GST invoice numbers upon reconnect. Stock mutations append to an idempotent **Delta Event Queue** (`SALE_DECREMENT`, `PURCHASE_INCREMENT`) synced via background Service Worker with exponential backoff. Public QR page remains 100% online via Edge CDN serving the last synced snapshot with exact `"Last Synced"` timestamp. |
| **2\. Multiple Batches of the Same Medicine (Different Expiry, MRP, PTR, PTC)** | Same SKU (e.g., Augmentin 625 Duo) sits on shelf in Batch A (Exp Mar 2027, MRP ₹204, PTR ₹145) and Batch B (Exp Nov 2027, MRP ₹223, PTR ₹158). Flat SKU tables corrupt pricing and margins. | **Two-Tier Inventory Model (`ProductMaster` \-\> `BatchLot`):** Every stock unit belongs to a `BatchLot` keyed by `(branch_id, product_id, batch_no)` storing `expiry_date`, `mrp`, `ptr`, `ptc`, `qty_on_hand`, `rack_no`, and `status`. **FEFO (First-Expired, First-Out)** auto-selects the earliest non-expired batch at billing. Automated nightly cron quarantines expired batches (`expiry_date < CURRENT_DATE`), removing them from sellable POS and public QR pages. On **Hospital Public Portals**, active sellable batches display the primary FEFO batch PTR/PTC with an expandable `"View All Active Batches (N)"` drawer so patients/inspectors see exact batch-wise pricing. |
| **3\. Multi-Pharmacist Shift Changes** | Morning pharmacist leaves at 2 PM; evening pharmacist takes over. Public QR page still displays morning pharmacist's photo during a 4 PM FSDA inspection. | **Dynamic Shift-Aware Header:** Each branch maintains a verified `PharmacistRoster` (all OTP-consented with UPSPC Reg No. & passport photo). Counter POS includes a 1-tap **Shift Check-In / Check-Out** control (PIN or Pharmacist Mobile OTP). Upon check-in, an event triggers immediate Redis cache update \+ CDN edge purge (`< 5 sec` propagation) updating the public QR header to `"Currently On Duty: [Name, Photo, UPSPC No.]"`. If no active check-in exists during open hours, fallback displays the Primary Appointed Pharmacist with a scheduled shift roster and pings the Store Owner via WhatsApp. |
| **4\. Multi-Branch Chemist Chains vs. Single-Shop Owners** | A chain owner with 12 Lucknow branches tries to use 1 website/QR for all shops, violating premises-specific Form 20/21 rules and showing wrong branch stock. | **Strict 3-Tier Multi-Tenant Hierarchy (`Organization` \-\> `Branch [Licensed Premises]` \-\> `POS Terminal`):** Every `Branch` is an isolated compliance unit with its own Form 20/21 numbers, physical address, pharmacist roster, batch inventory, and unique QR URL (`/{org_slug}/{branch_slug}`). Single-shop owners get a streamlined 1:1 Organization-Branch UX (hiding branch-switcher clutter). Chain owners unlock consolidated multi-branch P\&L, inter-branch stock transfer notes, and a unified compliance dashboard. |
| **5\. Legacy Excel Upload Conflicts & 6-Day Stale-Stock Alarm Engine** | Chemists upload messy Marg/Excel files with broken headers (`ItemName`, `Mfg`, `Rate`), duplicate rows, or missing generic salts; or forget to update stock for 8+ days. | **Smart Ingestion Pipeline:** (a) Fuzzy header auto-matcher with visual drag-and-drop column mapping saved as a reusable tenant template; (b) **Deduplication & Quarantine Stage** normalizes SKU strings (`strip`/`tab`/`mg`), flags exact vs. fuzzy duplicates, and lets the owner choose `Merge Qty`, `Keep Separate Batch`, or `Skip` before committing; (c) **Auto-Salt Enrichment** matches Brand Name against the 200,000+ Global Master Medicine DB to auto-fill Generic Salt, Manufacturer, HSN, and GST % (highlighting unmatched rows for quick manual review). **Compliance Escalation State Machine:** Day 0–4 (`GREEN`), Day 5 (`INFO_REMINDER` in-app/WhatsApp), **Day 6 / 144 hrs (`WARNING_AMBER`: automated WhatsApp \+ SMS \+ red dashboard banner with 1-tap "Upload Excel" or "Confirm Stock Unchanged")**, Day 7 / 168 hrs (`CRITICAL_RED`: alerts Owner, Chain Admin, and assigned Field Agent). |
| **6\. High-Concurrency Traffic Spikes on Hospital Pharmacy QR Pages** | 500+ patients/attendants scan a busy hospital pharmacy QR standee simultaneously during OPD peak hours or an FSDA raid, risking DB exhaustion and slowing down counter POS billing. | **CQRS Read/Write Isolation & Edge Caching:** Public QR pages NEVER query the transactional POS PostgreSQL primary directly. On every stock update/batch commit, a background worker compiles a lightweight JSON payload per branch into **Redis** and pushes static/ISR snapshots to the **Edge CDN (Cloudflare)** with `Cache-Control: public, max-age=30, stale-while-revalidate=300`. For catalogs `< 5,000 SKUs`, the browser downloads a compressed JSON index (`< 150 KB gzipped`) and performs **0-latency client-side fuzzy search** (MiniSearch/Fuse.js). For large hospital formularies (`> 5,000 SKUs`), search routes to a dedicated read-only **Meilisearch/Typesense** cluster. Counter POS writes remain completely insulated. |

# **SECTION 3: COMPLETE FUNCTIONAL REQUIREMENTS & ALL REQUIRED DASHBOARDS**

## **3.1 Global Role-Based Access Control (RBAC) Matrix**

All API endpoints and UI routes enforce strict tenant-scoped RBAC (`tenant_id` \+ `branch_id` isolation via PostgreSQL Row-Level Security / JWT claims).

**Table 3.1: Master RBAC Permission Matrix**

| Functional Module | Public Consumer (Zero Login) | Counter Staff / Pharmacist | Chemist Owner / Store Admin | Field Sales / Onboarding Agent | Super Admin (Platform Owner) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Public FSDA Storefront & QR Page** | Read / Search / Inquiry | Read | Read / Configure Theme | Read (Verify QR) | Read / Audit / Suspend |
| **FSDA Compliance Header & Licences** | Read | Read | Read / Submit KYC Updates | Upload Initial KYC (Assisted) | Approve / Reject / Override |
| **Pharmacist Roster & Shift Check-In** | Read On-Duty Profile | Self Shift Check-In/Out | Full CRUD \+ Roster Mgmt | Assisted Initial Setup | Global Duplicate UPSPC Audit |
| **Inventory, Batches & MedusaJS Sync** | Read Stock Status (No Cost) | Read / Lookup / Billing Decrement | Full CRUD / Bulk Upload / Sync | Initial Catalog Seed (Onboarding) | Read / Support Impersonation |
| **Hospital PTR / PTC Pricing** | Read (Hospital Tier Only) | Read (Billing Only; No PTR Edit) | Full CRUD (Purchase & Selling) | Assisted Import (Onboarding) | Compliance Completeness Audit |
| **Legacy Excel Integration Bridge** | No Access | No Access | Upload / Map / Commit | Assisted First Upload | Template Library Management |
| **Counter POS Billing & Prescriptions** | No Access | Create Bills / Hold / Return (Capped) | Full Access / Void / Reports | No Access | No Access (Audit Logs Only) |
| **Accounting, GST & Balance Sheet** | No Access | No Access (Daily Shift Cash Only) | Full Access / Export | No Access | No Access |
| **Printable QR Standee Generator** | No Access | Download / Print | Configure / Download / Print | Download / Verify Physical Install | Manage Global Standee Templates |
| **Lead Pipeline & Commissions** | No Access | No Access | No Access | Own Territory CRUD / View Payouts | All Districts / Approve Payouts |
| **Global Master Medicine DB** | Indirect (Enriched Salts) | Read (Search) | Read (Auto-Enrich) / Suggest SKU | No Access | Full CRUD / Moderation Queue |
| **SaaS Billing, Plans & Audit Logs** | No Access | No Access | Own Subscription / Invoices | View Own Conversion Credits | Global Plans / Security Audit Logs |

## **3.2 Dashboard 1: Public Consumer Storefront & FSDA Compliance Portal (Zero Login)**

**Target Users:** Patients, hospital attendants, retail walk-in customers, FSDA Drug Inspectors.

**Access Model:** 100% public HTTPS URL (https\://rx.platform.in/{branch-slug} or tenant custom domain). Zero authentication, zero popups blocking content, \< 1.5s Largest Contentful Paint (LCP) on 4G mobile networks.

**Table 3.2: Functional Requirements — Public Storefront & Compliance Portal**

| Req ID | Feature / Component | Detailed Developer-Ready Specification | Acceptance Criteria |
| :---- | :---- | :---- | :---- |
| **PUB-01** | **Mandatory FSDA Compliance Header (Locked Zone)** | Sticky top compliance card rendering: Firm Legal Name, Form 20 & Form 21 Licence Numbers \+ validity status badge, Licensed Premises Full Address (with Google Maps link), Operating Hours, **Currently On-Duty Pharmacist Passport Photo \+ Full Name \+ Qualification \+ UPSPC Reg No.**, and immutable `"Last Stock Updated: DD MMM YYYY, HH:MM IST"` timestamp. | Cannot be hidden, recolored below WCAG AA contrast, or removed by any No-Code Theme setting. |
| **PUB-02** | **Real-Time Medicine Stock Search** | Instant typeahead search across Brand Name, Generic Salt/Formula, and Manufacturer. Supports typo tolerance (e.g., `Azithral` / `Azithromicin`) and Hindi/Hinglish transliteration hints. Displays `In Stock`, `Low Stock`, or `Out of Stock` badge per item. | Search results render in `< 150ms` under 500 concurrent users; zero login required. |
| **PUB-03** | **Hospital PTR vs. PTC Transparency Table** | Automatically enforced when `tenant_compliance_tier == HOSPITAL_INPATIENT_PHARMACY`. Displays category tabs (`All`, `Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`) and columns: `Generic Name (Salt)`, `Brand Name & Pack`, `Manufacturer/Marketer`, `PTR (₹)`, `PTC (₹)`, `MRP (₹)`, `Spread (%)`. Supports sorting by PTC/PTR/Margin and expandable multi-batch view. Includes standard overhead/GST disclosure note. | 100% of active sellable hospital SKUs across all 4 categories display PTR and PTC matching latest active purchase batch. |
| **PUB-04** | **Generic Salt / Formula Substitute Finder** | Clicking any medicine's Generic Salt opens a filtered view listing all in-stock brands at that pharmacy containing the exact same active salt composition and strength, sorted by PTC (lowest first) for hospital pharmacies. | Exact salt-strength matching powered by normalized `generic_salt_id`. |
| **PUB-05** | **Optional Click-and-Collect & WhatsApp Inquiry** | Tenant-toggleable action button per stocked item (`Ask on WhatsApp` / `Reserve for Pickup`). Opens pre-filled WhatsApp message (`"Hi [Shop Name], is [Brand] [Pack] available? Saw on your FSDA page."`) or lightweight pickup reservation form (Name \+ Phone \+ optional Prescription photo). | Completely optional; disabling commerce leaves a pure, compliant FSDA disclosure page. |
| **PUB-06** | **No-Code Theme & Layout Customizer** | Managed in Store Admin and rendered dynamically via CSS variables on the Public Portal: (1) Brand Primary/Secondary Color Picker (auto-validates WCAG AA contrast); (2) Shop Logo & Promo Banner upload; (3) Font Pairings (English \+ Devanagari/Hindi support); (4) 3 Layout Templates: `Minimal List` (fast text-first retail lookup), `Card Grid` (consumer storefront/OTC visual layout), and `Hospital Transparency Table` (dense sortable PTR/PTC table — mandatory default for Hospital tier); (5) Live Mobile & Desktop side-by-side preview before publishing. | Theme changes publish in `< 5 seconds` without breaking the locked FSDA Compliance Header. |

## **3.3 Dashboard 2: Chemist Owner / Store Admin Dashboard**

**Target Users:** Retail pharmacy proprietors, hospital pharmacy heads, branch managers.

**Design Principle:** Bilingual (English / Hindi), mobile-responsive, WhatsApp-alert integrated, zero-jargon accounting & compliance workflows.

**Table 3.3: Functional Requirements — Chemist Owner / Store Admin Dashboard**

| Req ID | Sub-Module | Detailed Developer-Ready Specification | Acceptance Criteria |
| :---- | :---- | :---- | :---- |
| **OWN-01** | **Inventory & MedusaJS Sync** | Multi-batch SKU catalog with real-time stock quantities, FEFO expiry tracking, rack/shelf locator, and bidirectional **MedusaJS Commerce Sync** (syncs products, pack variants, inventory levels, and pricing via webhooks/queue workers so storefront and POS never drift). Includes Bulk CSV/XLSX Catalog Upload & Export. | Any POS sale, purchase inward, or stock adjustment updates MedusaJS inventory and public QR cache within `< 10 seconds`. |
| **OWN-02** | **Automated Low-Stock & Near-Expiry Alarms** | Configurable reorder threshold (`min_stock_level`) per SKU and automated 3-tier expiry buckets (`90 days`, `60 days`, `30 days`, `Expired`). Dispatches daily digest and urgent alerts via **WhatsApp Business API, SMS, and In-App Notification Center**, plus 1-click "Generate Supplier Return / Reorder PO" list. | Expired batches automatically lock from POS billing and disappear from public "In Stock" listings at 00:01 IST. |
| **OWN-03** | **Legacy Excel Integration Bridge** | Smart importer for chemists continuing on Marg ERP, Busy, Tally, Vyapar, or manual Excel: (1) Drag-and-drop `.xlsx`/`.csv`; (2) Visual Column-Mapping UI with pre-built presets (Marg/Busy/Tally) and saved custom templates; (3) **Auto-Formula Enrichment** queries Global Master Medicine DB to fill missing Generic Salts, Manufacturers, HSN, and GST %; (4) Quarantine Preview flags duplicate SKUs, missing PTR/PTC (for hospitals), or invalid expiry dates before final commit. | A 3,000-row Marg Excel export maps, enriches, validates, and publishes to the public QR page in `< 45 seconds`. |
| **OWN-04** | **Accounting, GST & Balance Sheet** | Complete pharmacy financial suite: (1) Daily Sales & Purchase Ledger (Cash, UPI, Card, Credit); (2) **GST-Ready Billing Summary** (HSN-wise breakup, 0%/5%/12%/18% tax slabs, GSTR-1 & GSTR-3B exportable JSON/XLSX); (3) **Profit & Loss / Margin Analysis** calculating exact `PTC - PTR` gross margin by item, batch, and category; (4) Supplier Payables & Ageing Ledger with credit-period due alerts; (5) Operating Expense Tracker; (6) Exportable **Balance Sheet & Trial Balance** (PDF, XLSX, Tally-compatible XML). | Every finalized POS invoice and purchase voucher auto-posts double-entry ledger lines; Balance Sheet reconciles Assets \= Liabilities \+ Equity. |
| **OWN-05** | **Compliance Center & QR Standee Generator** | Dedicated FSDA control room: (1) **One-Click Printable QR Standee Generator** outputting 300 DPI print-ready PDFs (A4 Poster, A5 Counter Standee, Tabletop Acrylic Insert, Counter Sticker) in 5 color themes with Bilingual Shop Name, Form 20/21 Licence No., Short URL, QR Code, and PvPI Helpline; (2) **Weekly Stock-Update Compliance Tracker** with live 7-day countdown, Day-6 Amber warning alarm, 1-tap "Confirm Stock Unchanged" attestation, and downloadable 52-week Inspector Audit PDF; (3) **Pharmacist Shift & Profile Manager** (add/verify pharmacists via OTP, upload passport photo, view shift logs). | Compliance score (0–100%) updates in real time; Inspector Audit PDF compiles all required proofs in `< 3 seconds`. |
| **OWN-06** | **No-Code Storefront Theme Customizer** | Visual configuration panel for Public Portal colors, logo, banner, typography, layout template, and WhatsApp/Click-and-Collect toggle with live mobile/desktop iframe preview. | Publishes configuration cleanly while enforcing locked FSDA header fields. |

## **3.4 Dashboard 3: Counter Staff / Pharmacist Billing Dashboard**

**Target Users:** Dispensing pharmacists, billing counter operators.

**Design Principle:** Speed-first, keyboard-shortcut driven (`F2` New Bill, `F4` Batch Select, `F9` Print & Complete), works offline during internet drops, strictly sandboxed from sensitive owner financials.

**Table 3.4: Functional Requirements — Counter Staff / Pharmacist Billing Dashboard**

| Req ID | Feature / Component | Detailed Developer-Ready Specification | Acceptance Criteria |
| :---- | :---- | :---- | :---- |
| **POS-01** | **Fast-Entry Counter Billing & Barcode Scan** | Single-screen billing terminal supporting USB/Bluetooth barcode scanners and instant keyboard search. Auto-populates GST rate, HSN, MRP, and PTC. Supports split payments (Cash \+ UPI QR \+ Card) and 80mm thermal / A5 laser Rule 65(3)-compliant invoice printing (Firm Name, Form 20/21 DL No., Batch, Expiry, Manufacturer, Doctor Name, Patient Name). | Experienced operator completes a 4-item cash/UPI bill in `< 15 seconds`, online or offline. |
| **POS-02** | **Smart FEFO Batch Selection & Expiry Lock** | Auto-picks the earliest-expiring active batch (FEFO). Pressing `F4` opens batch picker showing `Batch No`, `Expiry`, `Qty`, `MRP`, `PTC`, and `Rack`. Hard-blocks selection of expired batches (`expiry_date < today`) and flashes warning for batches expiring within 30 days. | Zero expired batches can be billed without explicit Super-Owner override (disabled by default for safety). |
| **POS-03** | **Instant Stock & Generic Substitute Lookup** | Side-panel search displaying live quantity, exact shelf/rack location, and 1-click **"Same Generic Salt Alternatives"** when a requested brand is out of stock. | Displays rack location and in-stock identical-salt substitutes in `< 200ms`. |
| **POS-04** | **Schedule H / H1 / X Prescription Capture** | Automatically prompts for Prescribing Doctor Name, Patient Name/Address, and optional webcam/mobile prescription photo when a Schedule H1 or Schedule X drug is added to cart; auto-appends to digital Schedule H1 Register. | Mandatory fields enforced before checkout completes for H1/X items. |
| **POS-05** | **Pharmacist Shift Check-In / Check-Out** | Top-bar shift widget allowing registered pharmacists to Check In / Check Out via 4-digit PIN or SMS OTP. Immediately updates the **On-Duty Pharmacist Photo & UPSPC Reg No.** on the public QR webpage and logs shift start/end timestamps. | Public QR page reflects the newly checked-in pharmacist within `< 5 seconds`. |
| **POS-06** | **Strict Role Sandboxing** | Hides Balance Sheet, P\&L, PTR purchase margins (unless explicitly permitted for hospital transparency checks), supplier payables, bulk delete, and licence settings. Enforces owner-configured max discount cap (e.g., max 10%). | Unauthorized API calls return HTTP 403 and log a security audit event. |

## **3.5 Dashboard 4: Field Sales Executive / Onboarding Agent Dashboard**

**Target Users:** On-ground UP district sales reps, onboarding executives, distribution partners.

**Design Principle:** Mobile-first PWA built for field use on 4G/3G networks in retail chemist markets and hospital premises.

**Table 3.5: Functional Requirements — Field Sales Executive / Onboarding Agent Dashboard**

| Req ID | Feature / Component | Detailed Developer-Ready Specification | Acceptance Criteria |
| :---- | :---- | :---- | :---- |
| **FLD-01** | **UP 75-District Territory & Route Tracker** | Assigns agents to specific UP districts, tehsils, and pin codes (e.g., Kanpur Nagar, Lucknow, Noida). Map/list view of assigned medical clusters, onboarded shops, and upcoming renewal visits. | Agent only views leads and tenants within their assigned territory scope. |
| **FLD-02** | **Chemist & Hospital Lead Pipeline** | Structured CRM stages (`Prospect` \-\> `Visited` \-\> `Demo Done` \-\> `KYC Uploaded` \-\> `Pharmacist OTP Pending` \-\> `QR Live` \-\> `Paid Plan`). Logs visit notes, shop tier (Retail vs. Hospital), current billing software (Marg/Busy/Manual), and follow-up reminders. | Pipeline updates sync offline and reflect immediately in Super Admin conversion funnels. |
| **FLD-03** | **Assisted 5-Minute KYC & Licence Upload** | Mobile camera capture for Form 20/21 Drug Licences, GSTIN, Pharmacist UPSPC certificate, and Pharmacist Passport Photo with real-time OCR extraction and instant SMS/WhatsApp OTP trigger to the pharmacist's phone. | Creates a ready-for-verification tenant record in under 5 minutes on-site. |
| **FLD-04** | **Physical QR Standee Installation Verification** | Dedicated verification workflow requiring: (1) Geo-tagged camera photo of the physical QR standee placed at the shop's billing counter (GPS distance must be within 100m of premises coordinates); (2) Test scan of the physical QR code validating HTTP 200 load. | Marks tenant `physical_standee_verified = true` and unlocks installation incentive credit. |
| **FLD-05** | **Subscription & Commission Tracker** | Real-time ledger of onboarded active shops, Free-to-Paid conversions, monthly recurring commissions, standee installation bonuses, clawback rules (if KYC rejected), and payout settlement history. | Commission ledger matches Razorpay/subscription billing receipts 1-to-1. |

## **3.6 Dashboard 5: Super Admin (Platform Owner) Dashboard**

**Target Users:** Platform founders, compliance operations team, catalog moderators, finance/support admins.

**Table 3.6: Functional Requirements — Super Admin (Platform Owner) Dashboard**

| Req ID | Feature / Component | Detailed Developer-Ready Specification | Acceptance Criteria |
| :---- | :---- | :---- | :---- |
| **ADM-01** | **Multi-Tenant Lifecycle & KYC Verification Console** | Central queue to review and approve/reject uploaded Form 20/21 Drug Licences and Pharmacist UPSPC certificates. Includes **Cross-Tenant Duplicate UPSPC Detector** that automatically flags if the same Pharmacist Registration Number is submitted by two unrelated pharmacies (preventing rented-licence abuse). Supports audited read-only support impersonation and tenant suspension. | KYC approval/rejection triggers instant WhatsApp/SMS notification to chemist and field agent; duplicate UPSPC alerts block auto-approval. |
| **ADM-02** | **SaaS Subscription, Billing & Feature-Flag Engine** | Manages tiered SaaS plans (`Free FSDA Compliance Wedge`, `Retail Pro POS & Accounting`, `Hospital Compliance Enterprise`, `Multi-Branch Chain`), Razorpay/UPI Autopay billing, automated GST SaaS invoicing, promotional coupons, and per-tenant feature flags (e.g., MedusaJS sync, WhatsApp alerts, custom domain). | Plan upgrades/downgrades take effect immediately without downtime; expired paid plans gracefully downgrade to Free Compliance Tier so legal QR compliance never breaks. |
| **ADM-03** | **Global Master Medicine & Generic Salt Database** | Authoritative platform-wide repository (200,000+ SKUs across Medicines, Medical Devices, Surgical Consumables, Nutraceuticals) mapping `Brand Name` \-\> `Normalized Generic Salt/Formula` \-\> `Manufacturer/Marketer` \-\> `Pack Size` \-\> `HSN Code` \-\> `GST Slab` \-\> `Drug Schedule (OTC/H/H1/X)`. Includes a **Moderation Queue** where unmapped SKUs uploaded by chemists via Excel Bridge are verified and promoted to the Master DB. | Powers 90%+ automatic salt/formula enrichment for Legacy Excel uploads across all tenants. |
| **ADM-04** | **Statewide UP FSDA Compliance Health Monitor** | Real-time executive analytics across all 75 UP districts: interactive district heatmap, % of active shops with `< 7 days` stock freshness, list of shops in Day-6 Amber / Day-7 Red stale status, upcoming Drug Licence expiries (30-day window), Hospital PTR/PTC completeness score, and QR scan traffic telemetry. | Identifies at-risk districts and non-compliant tenants in real time for proactive support/field intervention. |
| **ADM-05** | **Security, Regulatory & DPDP Audit Logs** | Immutable, append-only audit log capturing all sensitive actions: Drug Licence edits, Pharmacist swaps, weekly stock publication timestamps, RBAC permission changes, Super Admin impersonation sessions, API rate-limit triggers, and data export requests (aligned with India's DPDP Act 2023). | Logs are tamper-evident, searchable by tenant/user/date, and exportable in CSV/JSON for legal or regulatory inquiries. |

## **3.7 Part 1 Delivery Readiness & Verification Checklist**

- [x] All UP FSDA Circular `FSDA/OC/2026-27/3208` mandates (Nov 1, 2026 effective date; Dec 31, 2026 hospital deadline; 75 UP districts) mapped to enforceable software rules.  
- [x] Retail Chemist (Tier 1\) vs. Hospital/In-Patient Pharmacy (Tier 2 PTR/PTC across 4 categories) rules cleanly separated in the Compliance Rules Engine.  
- [x] Statutory penalties under Drugs and Cosmetics Act, 1940 (Sections 18(c), 18A, 22, 27(b)(ii), 28\) and Rules, 1945 (Rules 65, 66\) tied directly to software guardrails and a 15-point Inspector Checklist.  
- [x] UP market research (Kanpur, Lucknow, Noida), UPCDA concerns, rented-pharmacist crackdown, and legacy ERP (Marg/Busy) differentiation established.  
- [x] All 6 critical operational edge cases (offline counter drops, multi-batch FEFO/PTR/PTC, dynamic pharmacist shift changes, multi-branch isolation, Excel conflict/6-day alarm engine, high-concurrency hospital QR spikes) architecturally resolved.  
- [x] All 5 required dashboards and global RBAC permission matrix specified with developer-ready Requirement IDs and Acceptance Criteria.

