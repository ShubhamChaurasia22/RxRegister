# Reusable UI Components (`ui-components.md`)

All components use Tailwind CSS v4 + `lucide-react` SVG icons + CSS custom properties from `MASTER.md`, with 44×44px minimum touch targets on mobile.

---

## 1. Storefront Components

1. **`ComplianceHeader`**
   - Sticky top bar or card displaying: Pharmacy Logo, Legal Firm Name, Primary Form 20/21 Licence Badge, State Regulatory Authority Pill, On-Duty Pharmacist Avatar (`56×56px` rounded-xl), Registration Number (`tabular-nums`), and `"Last Stock Updated"` timestamp.
   - Includes **3-Language Switcher Pill** (`EN` | `हिंदी` | `मराठी` / State Native).

2. **`PharmacistProfileCard`**
   - `3:4` or `1:1` crisp portrait photo (`object-cover`), Full Name, Qualification (`D.Pharm` / `B.Pharm` / `Pharm.D`), Status Pill (`On Duty` green pulse or `Appointed`), `Registration No.` (`font-mono`), `Council Name`, `Information Updated`.

3. **`LicenseDetailCard`**
   - Header: Licence Type (`Form 20`, `Form 21`, `Form 20B`, `Form 21B`) + Active/Expiring/Expired badge.
   - 2-column definition list: Legal Name, DL Number (`font-mono`), Licence Holder, Licensed Premises Address, Issuing Authority, Issue Date, Valid Upto, Last Updated.

4. **`RealTimeInventoryTable` & `MobileStockCardList`**
   - Live Supabase Realtime indicator (`Live Sync Active` green dot).
   - Search bar (matches Brand Name, Generic Salt, Manufacturer), 4-Category Tabs, Availability Filter (`All`, `In Stock`, `Limited Stock`, `Out of Stock`), Sort Dropdown.
   - **Hospital Mode Columns:** `Generic Salt` | `Brand & Pack` | `Manufacturer` | `Availability` | `Qty` | `PTR (₹)` | `PTC (₹)` | `MRP (₹)` | `Spread (%)`.
   - **Retail Mode Columns:** `Generic Salt` | `Brand & Pack` | `Manufacturer` | `Availability` | `Qty (optional)` | `MRP (optional)` (PTR/PTC completely omitted).
   - Expandable row drawer for multi-batch lots (`Batch No`, `Expiry`, `Qty`, `Rack`).

5. **`QRStandeePreviewCard`**
   - Renders live scannable SVG QR code + permanent short URL + State Regulatory Citation + PvPI Helpline (`1800-180-3024`) with A4/A5 PDF download.

---

## 2. Website Builder & Admin Components

1. **`ThemePresetPickerCard`** — Live miniature thumbnail preview of each theme's palette, font pairing, and card radius with active checkmark.
2. **`WcagColorPicker`** — Hex input + preset swatches + live WCAG AA contrast badge against white/surface cards.
3. **`SectionReorderList`** — Up/down reorder controls + visibility toggle switch for each Home section.
4. **`DevicePreviewFrame`** — Toggleable `Mobile (390px)` / `Desktop (1280px)` live iframe/container preview in `/dashboard/builder`.
5. **`ExcelColumnMapper`** — Drag/select column mapping table with Marg/Busy/Tally presets, auto-salt enrichment badge, and quarantine conflict resolver.
