# Pan-India Pharmacy Website Builder & Real-Time Compliance SaaS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform RxRegister from a UP-only compliance portal into a pan-India, trilingual (`English`, `Hindi`, `State Native Language`), multi-theme pharmacy website builder with no-magic-email auth, MedusaJS v2 + Supabase Realtime inventory, Client Admin (`/dashboard`), and Super Admin (`/admin`).

**Architecture:** Next.js 15 App Router + Tailwind CSS v4 serves customizable `/{slug}` homepages and consistent color-inherited compliance sub-pages (`/license-details`, `/registered-pharmacists`, `/medicines`, `/contact`). Supabase PostgreSQL enforces tenant isolation via RLS (`tenant_id`) and broadcasts live stock updates via Supabase Realtime (`public_storefront_versions`), while MedusaJS v2 manages isolated Sales Channels, Stock Locations, and PTR/PTC Price Lists (deployable locally and on Oracle Cloud via Docker Compose).

**Tech Stack:** Next.js 15, React 19, TypeScript 5.8, Tailwind CSS v4, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), MedusaJS v2 REST client, `xlsx`, `pdf-lib`, `qrcode`, `lucide-react`, `zod`.

**Spec:** [2026-12-24-pan-india-pharmacy-builder-design.md](file:///Volumes/Macintosh%20HD%20-%20Data/research/RxRegister/docs/superpowers/specs/2026-12-24-pan-india-pharmacy-builder-design.md)

## Global Constraints
- Zero login wall on public storefront routes (`/{slug}/*` and `/api/public/*`).
- Retail mode (`pharmacy_type = 'retail'`) MUST strip `ptr`, `ptc`, and wholesale cost fields at the RPC/API boundary.
- No magic-link email gate: Email + Password signup/login activates immediately; Mobile OTP is optional; Super Admin can reset passwords.
- All 3 languages (`en`, `hi`, State Native) must switch cleanly without page reload or broken layout.
- Integrate user-provided Refero `design.md` tokens (`theme-1`, `theme-2`, `theme-3`, `faq.md`) alongside clinical/editorial themes.

---

### Task 1: Pan-India Database Migration (`0004_pan_india_builder_and_medusa.sql`)
- [ ] Create `supabase/migrations/0004_pan_india_builder_and_medusa.sql` with `state_regulatory_profiles` (all 36 Indian States/UTs), `tenants` builder/Medusa/domain columns, `custom_domain_requests` with RLS, and updated `get_public_storefront(p_slug)`.

### Task 2: Types, Theme Registry & 3-Language i18n Engine
- [ ] Update `src/lib/types.ts` for pan-India states, `SiteConfig`, `ThemePreset`, `CustomDomainRequest`, and 3-language `Locale`.
- [ ] Create `src/lib/themes.ts` with all themes (`clinical-trust-green`, `theme-1` Gentler Coral, `theme-2` Seed Botanical, `theme-3` Superlist Ivory/Indigo, `editorial-paper-ledger`, `modern-telehealth-cyan`, `hospital-clinical-blue`) + WCAG contrast helper.
- [ ] Create `src/lib/states.ts` with pan-India state regulatory profiles & districts fallback for offline/demo mode.
- [ ] Expand `src/lib/i18n.ts` to support English, Hindi, and State Native Languages (`mr`, `gu`, `bn`, `ta`, `te`, `kn`, `ml`, `pa`, `or`).

### Task 3: No-Magic-Email Auth & Pan-India Onboarding
- [ ] Add `POST /api/auth/signup` (creates confirmed Email+Password user via `supabaseAdmin.auth.admin.createUser({ email_confirm: true })` so no magic-link email is needed).
- [ ] Update `src/app/login/page.tsx` to support Email+Password (instant signup/login) and Mobile OTP tab.
- [ ] Update `src/app/onboarding/page.tsx` & `src/app/api/onboarding/route.ts` to support pan-India state selection, dynamic authority/council/language, and MedusaJS channel provisioning.

### Task 4: MedusaJS v2 Sync Adapter & Oracle Cloud Deployment
- [ ] Create `src/lib/medusa.ts` (Sales Channel, Stock Location, Product/Batch Variant & PTR/PTC Price List sync with graceful fallback when `MEDUSA_BACKEND_URL` is unset).
- [ ] Create `docker-compose.yml` for localhost & Oracle Cloud (Next.js + MedusaJS v2 + Redis + Caddy).

### Task 5: Public Multi-Page Storefront & Real-Time Inventory
- [ ] Update `src/components/StorefrontView.tsx` to render `site_config` themes, customizable sections, 3-language switcher, FAQ accordion (`faq.md` tokens), and Supabase Realtime live stock refresh.
- [ ] Add dedicated sub-pages: `src/app/[branchSlug]/license-details/page.tsx`, `src/app/[branchSlug]/registered-pharmacists/page.tsx`, `src/app/[branchSlug]/medicines/page.tsx`, `src/app/[branchSlug]/contact/page.tsx`.

### Task 6: Client Admin Panel (`/dashboard/*`)
- [ ] Build `src/app/dashboard/builder/page.tsx` (live split-screen Website Builder: Theme presets, Color/Font customizer, Hero variant, Section order/visibility, 3-language copy editor, Mobile/Desktop preview, Publish).
- [ ] Build `src/app/dashboard/domain/page.tsx` + `src/app/api/domain-request/route.ts` (shared domain URL + "Talk to Us / Request Custom Domain").
- [ ] Update `src/components/DashboardShell.tsx` navigation and wire MedusaJS sync on inventory/import updates.

### Task 7: Super Admin Panel (`/admin/*`)
- [ ] Upgrade `src/app/admin/page.tsx` & `src/app/api/admin/overview/route.ts` with multi-state filters, **Owner Password Reset**, **State Regulatory Profiles** editor, and **Custom Domain / Bespoke Build Requests** pipeline.

### Task 8: Verification
- [ ] Update `tests/security-and-domain.test.mjs` with tests for themes, 3-language i18n, pan-India state profiles, and retail PTR stripping.
- [ ] Run `pnpm typecheck`, `pnpm lint`, `node --test tests/security-and-domain.test.mjs`, and `pnpm build`.
