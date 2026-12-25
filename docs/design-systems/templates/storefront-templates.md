# Storefront Templates & Section Architecture (`storefront-templates.md`)

Defines the **customizable Home templates** and the **consistent color-inheriting compliance sub-pages** so every pharmacy gets a unique look without ever breaking regulatory clarity.

---

## 1. Customizable Home Page (`/{slug}`) Templates

Clients can choose a **Hero Variant** and toggle/reorder **Home Sections** in `/dashboard/builder`:

### Hero Variants
1. **`split-summary`** *(like `balajipharmacydeoria.in`)* — Left: Headline + Medicine Search Bar + Dual CTAs; Right: Floating Pharmacy Summary Card (Logo, DL No., Validity, On-Duty Pharmacist Count).
2. **`centered-search`** — Centered Editorial Headline + Prominent Search Pill + Quick Category Chips (`Medicines`, `Devices`, `Surgicals`, `Nutraceuticals`).
3. **`hospital-banner`** — Compact Compliance Strip + Immediate 4-Category PTR/PTC Table above the fold.
4. **`compact-mobile`** — QR-first mobile card showing On-Duty Pharmacist Photo + Licence Badge + Search Input in first 400px.

### Toggleable & Reorderable Sections (`site_config.sections`)
- `hero` (Search + CTAs)
- `announcement_bar` (Optional holiday/emergency hours banner)
- `license_summary` (Primary Form 20/21 preview + link to `/license-details`)
- `pharmacists_grid` (On-duty & appointed pharmacists + link to `/registered-pharmacists`)
- `featured_stock` (Live medicine search/preview + link to `/medicines`)
- `services_highlights` (24x7 / Cold Chain / Home Delivery / Generic Substitutes)
- `contact_map` (Address, Phone, Email, Google Maps link)

### Field-Level Visibility Controls (`site_config.fieldVisibility`)
- `showPhoneInHeader`: boolean
- `showEmailInContact`: boolean
- `showWhatsappCta`: boolean
- `showStockQuantity`: boolean (e.g. show exact count `140` vs status badge `In Stock` only)
- `showMrpInRetail`: boolean (Note: `ptr` & `ptc` are **always locked ON** in `hospital` mode and **always stripped** in `retail` mode)

---

## 2. Consistent Compliance Sub-Pages (Color-Inherited)

These 4 dedicated routes keep a clean, predictable structure for patients and Drug Inspectors while automatically applying the client's `--brand-primary`, `--brand-secondary`, `--font-heading`, and `--radius-card`:

1. **`/{slug}/license-details`** — Full cards for Form 20, Form 21, Form 20B, Form 21B (Pharmacy Name, DL No., Holder, Premises Address, Issuing Authority, Issue Date, Expiry, Last Updated, Active/Expired status pill).
2. **`/{slug}/registered-pharmacists`** — Cards for all active pharmacists (Portrait Photo, Name, Qualification, On-Duty/Appointed badge, Reg No., State Pharmacy Council, Last Updated).
3. **`/{slug}/medicines`** — Real-time searchable, filterable (`All` / `In Stock` / `Limited Stock` / `Out of Stock`), category-tabbed (`Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`), sortable (`Name A–Z`, `Qty`, `MRP`, `PTC`) inventory table with pagination & expandable batch drawer.
4. **`/{slug}/contact`** — Licensed Premises Address, Phone (`tel:`), Email (`mailto:`), Operating Hours, and WhatsApp Inquiry button.
