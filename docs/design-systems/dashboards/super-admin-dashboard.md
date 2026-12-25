# Super Admin Dashboard (`super-admin-dashboard.md`)

**Route:** `/admin/*`  
**Users:** Platform Owner & Operations / Compliance Review Team (`user_profiles.role = 'super_admin'`).  
**Design Goal:** High-density executive control room (dark-slate default `#0F172A` with light mode toggle, inspired by `ui-ux-pro-max` SaaS analytics dashboard tokens) for multi-state governance, KYC verification, password resets, and custom-domain bespoke website builds.

---

## Color & Typography Tokens (Dark Executive Default)

- **Canvas Background:** `#0F172A` (Slate 900)
- **Card Surface:** `#1B2336` (`1px solid #334155`, `14px` radius)
- **Muted Surface:** `#272F42`
- **Ink Primary / Muted:** `#F8FAFC` / `#94A3B8`
- **Primary Action / Healthy:** `#22C55E` (Status Green, `#0F172A` foreground)
- **Accent Info:** `#38BDF8` (Sky)
- **Warning / Critical:** `#F59E0B` / `#EF4444`
- **Fonts:** `Fira Sans` (UI) + `Fira Code` (`tabular-nums` for metrics, DL numbers, timestamps)

---

## Layout & Modules

- **Top KPI Strip (4 Cards):**
  1. `Total Pharmacies` (Active / Pending KYC / Suspended)
  2. `States Covered` (UP, Maharashtra, + active states breakdown)
  3. `Duplicate Pharmacist Alerts` (Red badge count)
  4. `Custom Domain / Build Requests` (Open tickets count)

- **Tabbed / Sidebar Navigation:**
  1. **`Tenants & KYC Queue`:** Search/filter all pharmacies by State, District, Type (`Retail`/`Hospital`), and Status. Actions: `Approve KYC`, `Suspend`, `Impersonate/Inspect Public Site`, **`Reset Owner Password`** (direct password reset support without magic email).
  2. **`Duplicate Pharmacist Audit`:** Automatically surfaces any `registration_number` appearing on >1 active pharmacy premises across India.
  3. **`State Regulatory Profiles`:** CRUD for Indian States/UTs (`state_code`, `authority_name`, `pharmacy_council_name`, `circular_reference`, `native_language_code`, `districts[]`).
  4. **`Custom Domain & Bespoke Builds`:** Inbox of client "Talk to Us" requests (`tenant_name`, `requested_domain`, `phone`, `requirements_note`, `status`: `New` -> `In Progress` -> `Live`, `custom_domain` binding input).
  5. **`Themes & Templates Registry`:** Enable/disable pre-defined storefront themes and inspect usage counts.
