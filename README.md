# UP Pharmacy Register (UP FSDA Pharmacy Compliance SaaS)

Built on **100% free / open-source infrastructure**: Next.js 15 App Router (Vercel Hobby) + Supabase PostgreSQL Free Tier. Zero MedusaJS.

## Key Architecture Decisions

- **Canonical URL:** Path-based on a dedicated subdomain (`https://rx.yourdomain.in/{branch-slug}`), configured via `NEXT_PUBLIC_APP_URL`.
- **Both Pharmacy Modes from Day 1 (`pharmacy_type` = `retail` | `hospital`):**
  - `hospital`: Publishes all 4 categories (`Medicines`, `Medical Devices`, `Surgical Consumables`, `Nutraceuticals`) with **Net Landed PTR (`Incl. GST`)**, PTC, MRP, Spread, and expandable batch breakdown. Stores all three PTR tiers internally (`invoice_ptr`, `gst_inclusive_ptr`, `net_effective_ptr`).
  - `retail`: Strips all PTR, PTC, MRP, GST, scheme, and batch cost fields inside the PostgreSQL RPC (`get_public_storefront`) so purchase pricing never appears in the page or API response.
- **Strict Tenant Isolation:** `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` on every table. Zero anonymous direct `SELECT` on `tenants`, `inventory_batches`, `drug_licences`, or `pharmacists`.
- **Realtime Without Data Leakage:** Public QR pages subscribe only to `public_storefront_versions` (zero PII/pricing) and refetch `get_public_storefront(slug)` when inventory or pharmacist shifts change.
- **Visual Direction:** See [DESIGN.md](./DESIGN.md) for Direction 1 (**Prescription Ledger**) + Direction 2 (**Official Register & Stamp**) tokens and verified WCAG contrast ratios.

## Local Setup

1. Ensure `.env` has your real Supabase credentials (see `.env.example`):
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `DATABASE_URL`
2. Apply migrations and sample UP seed data:
   ```bash
   pnpm db:migrate
   ```
   *(Alternatively, paste `supabase/migrations/0001_initial_schema.sql` and `0002_seed_demo_data.sql` into the Supabase SQL Editor.)*
3. Start development server:
   ```bash
   pnpm dev
   ```

## Routes

- `/` : Landing page and product overview
- `/swaroop-hospital-kanpur` : Sample hospital pharmacy QR page (4 categories, Net Landed PTR Incl. GST, multi-batch audit math)
- `/aminabad-medicos-lucknow` : Sample retail chemist QR page (all pricing stripped)
- `/login` : Supabase Auth sign-in / sign-up
- `/onboarding` : Register a licensed retail or hospital pharmacy across all 75 UP districts
- `/dashboard` : Owner control room (7-day countdown, shift handover, pharmacy mode switch)
- `/dashboard/inventory` : Multi-batch CRUD with live 3-tier PTR preview
- `/dashboard/import` : Marg / Busy / Tally / CSV Excel bridge (`.xlsx`, `.xls`, `.csv`) with quarantine review & auto-salt enrichment
- `/dashboard/compliance` : 15-point Inspector checklist, pharmacist roster, append-only audit log + CSV export
- `/dashboard/standee` : Printable A4/A5 QR standee preview + pure-JS vector PDF download
- `/admin` : Super Admin KYC approval & duplicate UPSPC detector (`user_profiles.role = 'super_admin'`)
- `/api/public/storefront/[slug]` : Zero-auth public JSON endpoint (`s-maxage=30`)
- `/api/standee/[slug]/pdf?size=A4|A5` : Vector PDF standee generator
- `/api/cron/compliance` : Protected daily expiry quarantine & compliance state cron (`vercel.json`)
- `/api/health` : Supabase connectivity check

## Deferred to Phase 2

Offline-first F2 to F9 POS, loose tablet/strip unit conversion, thermal ESC/POS printing, Schedule H1 statutory register, expiry-return debit notes, and double-entry GST Balance Sheets.
