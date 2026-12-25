# Pro Website Builder Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `/dashboard/builder` from a basic form into a full-screen Design.com / WordPress.com-grade Website Builder Studio with visual template cards, Single-Page vs. Multi-Page mode, rich section/content editing, and a real live rendered storefront preview that strictly enforces Indian pharmacy compliance laws.

**Architecture:** Extract a pure, prop-driven `StorefrontRenderer` component used by both the live public storefront (`/{slug}/*`) and the Builder Studio's right-hand preview pane so every keystroke, color pick, and section toggle renders the exact live website. Extend `SiteConfig` with `siteMode` (`single_page` | `multi_page`), `pages[]`, `services[]`, `faqItems[]`, and `logoUrl` while keeping mandatory government disclosures (`Form 20/21`, `Registered Pharmacist Photo & Reg No.`, `Last Stock Updated`, and `Hospital PTR/PTC`) locked ON.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.8, Tailwind CSS v4, `lucide-react`, Supabase PostgreSQL (`tenants.site_config`).

---

## Global Constraints
- **Regulatory Lock:** Drug Licences, Registered Pharmacist Photo & Reg No., Last Stock Timestamp, and Hospital PTR/PTC disclosures must remain `Required by Law` (cannot be deleted or hidden in any template or mode).
- **Zero Fake Data:** Preview uses the authenticated pharmacy's real DB payload (`GET /api/builder` + `/api/public/storefront/[slug]`), never hardcoded sample pharmacies.
- **3-Language Support:** All editable custom copy (Hero Title, Subtitle, About, Services, FAQs) supports `EN`, `HI`, and `State Native Language` with 1-click Free Auto-Translate (`/api/translate`).

---

### Task 1: Extend `SiteConfig` Types & Theme Defaults (`src/lib/types.ts`, `src/lib/themes.ts`)
- [ ] Add `siteMode: "single_page" | "multi_page"` to `SiteConfig`.
- [ ] Add `pages: Array<{ id: "home" | "license-details" | "registered-pharmacists" | "medicines" | "contact" | "about"; label: string; enabled: boolean; lockedByLaw?: boolean }>` to `SiteConfig`.
- [ ] Add `services: Array<{ title: string; description: string }>` and `faqItems: Array<{ question: string; answer: string }>` to `SiteCustomCopy`.
- [ ] Add `radii: { card: string; button: string }` overrides to `SiteConfig` so clients can tune corner roundness alongside colors & fonts.

### Task 2: Enhance `/api/builder` to Return Full Live Storefront Payload (`src/app/api/builder/route.ts`)
- [ ] Update `GET /api/builder` to also fetch the tenant's real `licences`, `pharmacists`, `catalog` (via `get_public_storefront(slug)`), and `state_profile` so the Studio renders the real website immediately with zero fake data.
- [ ] Add logo upload support (`POST /api/builder/logo`) storing logos in Supabase Storage (`public-assets` bucket) and updating `tenants.logo_url`.

### Task 3: Extract Shared `StorefrontRenderer` (`src/components/StorefrontRenderer.tsx`)
- [ ] Refactor `StorefrontView.tsx` + `StorefrontSubpage.tsx` rendering into a unified `StorefrontRenderer` accepting `payload`, `siteConfigOverride` (for instant unsaved live preview in the Studio), `activePage` (`home` | `license-details` | `registered-pharmacists` | `medicines` | `contact` | `about`), and `locale`.
- [ ] Support `siteMode === "single_page"` (smooth anchor links `#licences`, `#pharmacists`, `#medicines`, `#faq`, `#contact` on `/`) vs. `siteMode === "multi_page"` (dedicated sub-page routes).
- [ ] Render rich Hero variants (`split-summary`, `centered-search`, `hospital-banner`, `compact-mobile`), Services/Highlights grid, About Us story block, and interactive FAQ Accordion.

### Task 4: Build Full-Screen Pro Website Builder Studio (`src/app/dashboard/builder/page.tsx`)
- [ ] **Top Studio Bar:** `← Back to Dashboard` | **Page Switcher** (`Home`, `License Details`, `Pharmacists`, `Medicines`, `Contact`, `About`) | **Desktop / Tablet / Mobile Viewport Toggle** | **Language Preview (`EN` / `HI` / Native)** | **Save Draft** | **Publish Live**.
- [ ] **Left Tool Rail (Icon + Label):**
  1. `Templates` — Visual miniature preview cards of all 7 themes (`Editorial Paper Ledger`, `Clinical Trust Green`, `Botanical Pharmacy`, `Modern Telehealth`, `Hospital Clinical Blue`, `Bold Coral`, `Superlist Indigo`) with 1-click apply.
  2. `Pages` — Toggle `Single-Page` vs `Multi-Page` mode, enable/disable optional pages (`About`), rename nav labels, with `Required by Law` lock badges on compliance pages.
  3. `Sections` — Reorder & toggle Home sections (`Announcement Bar`, `Hero`, `License Summary`, `Pharmacists`, `Live Stock`, `Services Highlights`, `About`, `FAQs`, `Contact & Map`).
  4. `Content & 3-Lang` — Edit Hero Title, Subtitle, CTA text, About story, Service cards, FAQ items, and click **Auto-Translate (Free API)** for Hindi + State Native Language.
  5. `Design & Brand` — Upload Shop Logo, pick Primary/Secondary/Accent colors (with WCAG contrast auto-check), Light/Dark mode, Font Pairing, and Card Radius.
- [ ] **Right Live Preview Pane:** Renders `<StorefrontRenderer />` inside a resizable Desktop (`100%`) / Tablet (`768px`) / Mobile (`390px`) frame with working navigation between pages.

### Task 5: Verification & End-to-End Test
- [ ] Run `pnpm typecheck`, `node --test tests/security-and-domain.test.mjs`, and `pnpm build`.
- [ ] Verify in Playwright that switching templates, toggling Single-Page vs Multi-Page, editing Hero text, and clicking Publish updates the live `/{slug}` storefront immediately.
