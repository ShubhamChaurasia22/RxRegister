# Client Admin Dashboard (`client-admin-dashboard.md`)

**Route:** `/dashboard/*`  
**Users:** Pharmacy Owners, Hospital Pharmacy Heads, Branch Managers.  
**Design Goal:** Zero-jargon, high-contrast, light-first workspace (with optional Dark Mode toggle) that lets non-technical shopkeepers manage compliance, real-time inventory, and their custom website in minutes.

---

## Color & Typography Tokens

- **Primary:** `#0F5C5C` (Medical Trust Teal)
- **Primary Hover:** `#0B4646`
- **Background Canvas:** `#F8FAFC`
- **Card Surface:** `#FFFFFF` (`1px solid #E2E8F0`, `16px` radius)
- **Ink Primary / Muted:** `#0F172A` / `#475569`
- **Status Tokens:** Compliant `#15803D`, Warning `#B45309`, Critical `#B91C1C`
- **Fonts:** `Plus Jakarta Sans` (UI) + `JetBrains Mono` (SKU, Batch, DL No., INR) + `Noto Sans Devanagari`

---

## Layout & Navigation Architecture

- **Left Sidebar (`240px` desktop, collapsible drawer on mobile):**
  1. `Overview` (`/dashboard`) — 7-day stock compliance countdown, 1-tap `"Confirm Stock Unchanged"`, On-Duty Pharmacist quick switch, Live Public URL + Copy/Open.
  2. `Website Builder` (`/dashboard/builder`) — Split-screen studio: Left panel (Theme Presets, Color & Font Customizer, Hero Variant, Section Visibility/Order, 3-Language Copy Editor); Right panel (Live Mobile/Desktop Preview + Publish button).
  3. `Real-Time Inventory` (`/dashboard/inventory`) — Live searchable SKU & batch table, quick `+ Add Medicine`, inline Qty/Availability/PTR/PTC edit, MedusaJS v2 sync status badge.
  4. `Bulk Excel / CSV Upload` (`/dashboard/import`) — Dropzone + Marg/Busy/Tally preset mapper + Quarantine review.
  5. `Licences & Pharmacists` (`/dashboard/compliance`) — Form 20/21/20B/21B CRUD, Pharmacist roster + photo upload + On-Duty toggle, 15-point self-audit checklist.
  6. `QR Standee` (`/dashboard/standee`) — Bilingual/Trilingual A4 & A5 print-ready PDF generator.
  7. `Custom Domain & Support` (`/dashboard/domain`) — Shared domain slug settings + **"Request Custom Domain / Custom Website"** ("Talk to Us") form & ticket status tracker.

- **Top Utility Bar:**
  - Pharmacy Name + State Badge (e.g. `UP` / `MH`) + `Retail` / `Hospital` mode indicator
  - Dashboard Language Toggle (`EN` / `HI` / Native)
  - Light/Dark mode toggle + Sign Out
