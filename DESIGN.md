# Design System — Steep (Serif Analytics on Warm Paper)

Applied across **RxRegister UP** while preserving the existing geometric brand logo mark and all backend/security logic.

## Aesthetic Direction
Editorial monochrome analytics on crisp Paper White (`#ffffff`) and Fog White (`#fafafb`) bands, using flat Mist Gray (`#f2f2f3`) `24px`-radius cards, quiet hairline-shadow floating product artifacts (`20px` radius), pill-shaped controls (`9999px`), regular-weight serif display typography (`Source Serif 4`, weight `400`), and a single rare warm accent pair: **Blush Peach** (`#fbe1d1`) with **Sienna Brown** (`#5d2a1a`).

## Color Tokens

| Name | Value | Token | Role |
| --- | --- | --- | --- |
| Ink Black | `#17191c` | `--color-ink-black` | Primary text, filled pill CTAs, nav logo, dark surfaces |
| Paper White | `#ffffff` | `--color-paper-white` | Default canvas, button text, floating product artifacts |
| Mist Gray | `#f2f2f3` | `--color-mist-gray` | Neutral feature cards, secondary fills, nested panels |
| Fog White | `#fafafb` | `--color-fog-white` | Alternating section bands, subtle hover surfaces |
| Slate Gray | `#777b86` | `--color-slate-gray` | Links, muted helper text, footer copy |
| Ash Gray | `#979799` | `--color-ash-gray` | Tertiary labels, typographic category tags |
| Smoke Gray | `#a3a6af` | `--color-smoke-gray` | Placeholders, disabled labels |
| Blush Peach | `#fbe1d1` | `--color-blush-peach` | Rare editorial accent card background (max 1 per page) |
| Sienna Brown | `#5d2a1a` | `--color-sienna-brown` | Ink and stroke strictly on Blush Peach cards and minimal chart strokes |

## Typography
- **Display / Headings (`--font-signifier`):** `Source Serif 4` (weight `400` regular + italic), never bold. Tight tracking: `-0.025em` at display, `-0.015em` at H1/H2.
- **UI / Body (`--font-sohne`):** `Inter` (weights `400`, `500`, `600`), subtle tracking `-0.009em` at larger UI sizes.
- **Devanagari:** `Noto Sans Devanagari` for Hindi storefront labels.
- **Tabular Numbers:** `JetBrains Mono` (`tabular-nums`) for PTR, PTC, MRP, licence codes, and timestamps.

## Shapes & Elevation
- **Buttons:** `9999px` pill radius — Filled (`#17191c` / `#ffffff`) paired with Ghost (`transparent` / `1px solid #17191c`).
- **Content Cards:** `24px` radius (`#f2f2f3` or `#fbe1d1`), flat (no border, no drop shadow).
- **Floating Product Artifacts:** `20px` radius (`#ffffff`), shadow `0 0 0 1px rgba(4, 23, 43, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)`.
- **Inputs:** `16px` radius.
- **Images / Previews:** `12px` radius.
- **Base spacing unit:** `4px`; max content width `1200px`; section gap `80px`.
