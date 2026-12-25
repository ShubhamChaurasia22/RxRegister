# Master Design System (`MASTER.md`) — Pan-India Pharmacy Builder

**Scope:** Global visual architecture, CSS variable contract, accessibility guardrails, typography, and theme-inheritance rules across all Storefront Themes, Client Admin Dashboard, and Super Admin Dashboard.

---

## 1. Core Architectural Rules

1. **CSS Custom Properties First:** Every storefront theme injects its resolved tokens onto `:root[data-store-theme="<theme_id>"]` in Next.js server/client layout so switching themes or brand colors updates the entire storefront with zero FOUC.
2. **Locked Compliance Sub-Pages with Color Inheritance:**
   - The Home page (`/{slug}`) supports customizable hero styles, section ordering, and field visibility.
   - Compliance sub-pages (`/{slug}/license-details`, `/{slug}/registered-pharmacists`, `/{slug}/medicines`, `/{slug}/contact`) keep a **consistent, inspection-safe layout** while automatically inheriting `--brand-primary`, `--brand-on-primary`, `--brand-accent`, `--font-heading`, and `--radius-card`.
3. **WCAG AA Contrast Guardrail:**
   - Brand color pickers in the Client Website Builder compute relative luminance and automatically set `--brand-on-primary` (`#FFFFFF` or `#0F172A`), rejecting low-contrast (`< 4.5:1`) foreground/background pairs on compliance headers.
4. **Multi-Script Typography (English + Hindi + State Native Languages):**
   - **Latin UI:** `Plus Jakarta Sans` / `Inter`
   - **Editorial Display:** `Source Serif 4` / `Baloo 2`
   - **Devanagari (Hindi / Marathi):** `Noto Sans Devanagari` (`line-height: 1.6` to prevent matra clipping)
   - **Regional Indic Scripts:** `Noto Sans` family (`Bengali`, `Tamil`, `Telugu`, `Gujarati`, `Kannada`, `Malayalam`, `Gurmukhi`, `Oriya`) loaded dynamically by `state_code`
   - **Tabular Numerals:** `JetBrains Mono` / `Fira Code` with `font-variant-numeric: tabular-nums` for Drug Licence numbers, Registration numbers, Batch IDs, Expiry Dates, and `PTR / PTC / MRP` currency columns.
5. **Icons & Motion:**
   - Strictly crisp SVG icons (`lucide-react`); zero emojis as UI icons.
   - Respect `prefers-reduced-motion: reduce`; keep hover/transition durations between `150ms` and `300ms`.

---

## 2. Standard CSS Token Contract

```css
:root {
  /* Brand Tokens (Overridden by Theme Preset & Client Customizer) */
  --brand-primary: #0B7A4B;
  --brand-on-primary: #FFFFFF;
  --brand-secondary: #E6F4EE;
  --brand-on-secondary: #064E3B;
  --brand-accent: #059669;

  /* Surface & Ink Tokens */
  --surface-canvas: #F8FAFC;
  --surface-card: #FFFFFF;
  --surface-muted: #F1F5F9;
  --ink-primary: #0F172A;
  --ink-muted: #475569;
  --border-subtle: #E2E8F0;

  /* Semantic Regulatory Status Tokens (Immutable across themes) */
  --status-compliant: #15803D;
  --status-compliant-bg: #DCFCE7;
  --status-warning: #B45309;
  --status-warning-bg: #FEF3C7;
  --status-critical: #B91C1C;
  --status-critical-bg: #FEE2E2;

  /* Radii & Spacing */
  --radius-card: 16px;
  --radius-button: 9999px;
  --radius-input: 12px;

  /* Typography */
  --font-heading: 'Plus Jakarta Sans', 'Noto Sans Devanagari', sans-serif;
  --font-body: 'Inter', 'Noto Sans Devanagari', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```
