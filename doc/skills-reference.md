# Skills Reference (Project & Global Antigravity Skills)

Updated: 2026-12-19

This file lists all installed project-local skills in `.agents/skills/`, key global Antigravity skills available in this workspace, failed/pending installs, and recommended skill combinations for common tasks.

---

## 1. Project-Local Skills (`.agents/skills/`)

Installed directly inside this project for Antigravity:

| Skill | Path | Purpose | Security Check Note |
| --- | --- | --- | --- |
| `logo-design` | `.agents/skills/logo-design/SKILL.md` | Logo and brand-mark design from brief to production SVG files (wordmark, monogram, pictorial, emblem, favicon, 1,400+ SVG library, audit scripts). | Safe (0 alerts, Low Risk) |
| `brand-identity` | `.agents/skills/brand-identity/SKILL.md` | Full brand identity sets from one brief: logo, typography, color palette measured for contrast/color blindness/font licenses, identity cards, and brand guidelines kit. | Safe / Socket 0 alerts / Snyk Med Risk |
| `custom-icons` | `.agents/skills/custom-icons/SKILL.md` | Create or refine bespoke icon assets as native/traced SVGs and transparent PNG/WebP files. | Not flagged |
| `ui-ux-pro-max` | `.agents/skills/ui-ux-pro-max/SKILL.md` | UI/UX design intelligence for web, mobile, and desktop: 80 searchable styles, 194 palettes, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 chart types, 23 stacks. | Safe (0 alerts, Low Risk) |
| `ui-styling` | `.agents/skills/ui-styling/SKILL.md` | Accessible UI with shadcn/ui (Radix + Tailwind), Tailwind utility styling, responsive layouts, dialogs, tables, themes, and dark mode. | Safe (0 alerts, Low Risk) |
| `banner-design` | `.agents/skills/banner-design/SKILL.md` | Banners for social media, ads, website heroes, creative assets, and print across 22 styles. | Safe / Snyk Med Risk (1 issue) |
| `brand` | `.agents/skills/brand/SKILL.md` | Brand voice, visual identity, messaging frameworks, asset management, and style guides. | Not flagged |
| `design` | `.agents/skills/design/SKILL.md` | Comprehensive design skill: brand identity, design tokens, UI styling, logo generation, CIP mockups, HTML presentations, banners, icons, and social photos. | Safe / Snyk Med Risk (1 issue) |
| `design-system` | `.agents/skills/design-system/SKILL.md` | Three-layer design token architecture (primitive to semantic to component), CSS variables, spacing/typography scales, component specs, and slides. | Safe / Snyk Critical Risk (2 issues: review before running scripts) |
| `slides` | `.agents/skills/slides/SKILL.md` | Strategic HTML presentations with Chart.js, design tokens, responsive layouts, and copywriting formulas. | Gen Med Risk (references external Python script) / Snyk Low Risk |

> **Security Tip:** Review the scripts inside flagged skills (`design-system`, `slides`, `banner-design`, `design`, `brand-identity`) before executing any script they reference, or remove unused folders from `.agents/skills/`.

---

## 2. Key Global Skills Available in Antigravity

### UI, Frontend & Visual Craft
- **`frontend-design`**: Distinctive, intentional visual design direction, typography, palette planning, layout concepts, and self-critique.
- **`impeccable`**: Production-grade frontend design, redesign, critique, audit, polish, typography, spacing, motion, hardening, and `DESIGN.md` workflows (`shape`, `critique`, `audit`, `polish`, `bolder`, `quieter`, `clarify`, `adapt`, `harden`).
- **`antislop`**: Filter that prevents generic AI-slop UI patterns while keeping designs intentional, accessible, keyboard-navigable, and alive (Mode 1 `during` or Mode 2 `after`).
- **`antislop-copywriting`**: Removes AI writing tells, buzzwords, em dashes, fake stats, and robotic phrasing; enforces real actors, plain verbs, and human voice.
- **`tailwind-patterns`**: Tailwind CSS v4 principles, CSS-first config, container queries, and token architecture.
- **`shadcn`**: Manages shadcn/ui components and modern Radix/Tailwind design systems.
- **`ui-a11y`**: Accessibility audit and fixes (contrast, keyboard nav, ARIA, semantics).
- **`ui-review`**: Reviews UI code for design system compliance, accessibility, and best practices.
- **`mobile-design`**: Mobile-first, touch-first, platform-respectful interface guidance.
- **`generative_ui`**: Rich interactive HTML widgets and visualizations inline or as standalone artifacts.

### Planning, Architecture & Engineering
- **`brainstorming`**: Turns vague ideas into validated designs through structured dialogue before writing code.
- **`writing-plans` / `executing-plans`**: Writes and executes step-by-step implementation plans with checkpoints.
- **`systematic-debugging` / `investigate`**: Root-cause investigation before proposing fixes for bugs or test failures.
- **`tdd-workflow` / `test-driven-development`**: Red-Green-Refactor test-driven development cycle.
- **`webapp-testing`**: Python Playwright testing and verification patterns for local web apps.
- **`api-patterns`**: REST vs GraphQL vs tRPC, response formats, versioning, pagination.
- **`bash-linux`**: macOS/Linux terminal commands, piping, scripting, and error handling.
- **`github-actions-templates`**: CI/CD workflows for testing, building, and deploying.

### Quality, Security & Review
- **`requesting-code-review` / `review`**: Pre-landing PR review and code quality checks.
- **`security-auditor` / `cso`**: Security engineering, DevSecOps, and vulnerability review.
- **`secrets-management`**: Safe secrets handling practices for CI/CD and apps.
- **`benchmark` / `health` / `qa` / `qa-only`**: Performance regression checks, code quality dashboards, and QA passes.

### Growth, Docs & Strategy
- **`seo-audit`**: Crawlability, indexation, rankings, and on-page SEO audit.
- **`analytics-tracking`**: Reliable event and conversion analytics setup.
- **`document-generate` / `document-release`**: Generates or updates project documentation.
- **`make-pdf`**: Converts Markdown files into publication-quality PDFs.
- **`xlsx-official`**: Spreadsheet creation, analysis, and editing.

### Core Workflow Skills (gstack & Antigravity)
- **`ship` / `land-and-deploy` / `canary`**: Merge, test, deploy, and monitor workflows.
- **`context-save` / `context-restore`**: Save and restore working context across sessions.
- **`browse` / `scrape` / `skillify`**: Drive real browser sessions and extract data cleanly.
- **`office-hours` / `plan-ceo-review` / `plan-design-review` / `plan-eng-review`**: Strategic product, design, and engineering plan reviews.
- **`run-workflow`**: Orchestrate multi-agent Python workflows (`parallel`, `pipeline`, `phase`).
- **`plugin` / `automation` / `conversations`**: Manage Antigravity plugins, scheduled automations, and conversations.

---

## 3. Failed or Pending Skill Installs

| Command / Repo | Status | Reason / Next Step |
| --- | --- | --- |
| `antoniovisan/framer-motion-skill` | Failed | `[SKILLS_GIT_AUTH_FAILED]`: No public repo found at that URL. Use official `motion` package (`motion/react`, already installed in `package.json`) instead. |
| `npx motion-ai` | Pending manual run | Interactive CLI installer. Run `npx motion-ai` directly in your terminal to register the official `/motion` skill and free Motion MCP server. |
| `jeremylongshore/claude-code-plugins-plus-skills/data/svg-icon-generator` | Failed | `No skills found` (no valid `SKILL.md` with `name` and `description` at that path). Use `custom-icons` instead. |
| `ibelick/ui-skills --skill improve-ui` | Failed | `No skills found` (`SKILLS_NO_VALID_SKILLS`). Use `impeccable` + `ui-review` instead. |

---

## 4. Recommended Skill Combinations (Quick Cheat Sheet)

| Goal | Skills to Use Together |
| --- | --- |
| New landing page or redesign | `/frontend-design` + `/impeccable` + `/antislop-copywriting` + `ui-ux-pro-max` |
| Brand identity, logo & app icons | `brand-identity` + `logo-design` + `custom-icons` |
| Dashboard polish & accessibility | `ui-styling` + `ui-review` + `ui-a11y` |
| Pre-build planning & architecture | `/brainstorming` + `writing-plans` + `api-patterns` |
| Bug fixing & debugging | `systematic-debugging` + `investigate` |
| Browser & responsive testing | `/webapp-testing` + `qa` |
| Banners & pitch decks | `banner-design` + `slides` |
| Smooth animations in React/Next.js | `motion` (`motion/react`, installed) + `npx motion-ai` (optional `/motion` MCP skill) |
