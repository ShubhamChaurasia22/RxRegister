# Membership FAQs

## Mission
Create implementation-ready, token-driven UI guidance for Membership FAQs that is optimized for consistency, accessibility, and fast delivery across marketing site.

## Brand
- Product/brand: Membership FAQs
- URL: https://superpower.com/faqs
- Audience: readers and knowledge seekers
- Product surface: marketing site

## Style Foundations
- Visual style: clean, functional, implementation-oriented
- Main font style: `font.family.primary=Nb international pro webfont`, `font.family.stack=Nb international pro webfont, Arial, sans-serif`, `font.size.base=15.7311px`, `font.weight.base=400`, `font.lineHeight.base=22.0235px`
- Typography scale: `font.size.xs=13.76px`, `font.size.sm=15.73px`, `font.size.md=23.6px`, `font.size.lg=58.99px`
- Color palette: `color.text.primary=#18181b`, `color.text.secondary=#666666`, `color.text.tertiary=#71717a`, `color.surface.muted=#ffffff`, `color.surface.base=#000000`, `color.surface.raised=#fafafa`
- Spacing scale: `space.1=3.93px`, `space.2=4px`, `space.3=7.87px`, `space.4=8px`, `space.5=9.83px`, `space.6=11.8px`, `space.7=12px`, `space.8=15.73px`
- Radius/shadow/motion tokens: `radius.xs=11.8px`, `radius.sm=78.66px`, `radius.md=99px`, `radius.lg=9830.96px` | `shadow.1=rgba(0, 0, 0, 0.1) -1px -1px 2px 0px` | `motion.duration.instant=150ms`, `motion.duration.fast=200ms`, `motion.duration.normal=250ms`, `motion.duration.slow=400ms`, `motion.duration.slower=500ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: links (99), buttons (43), cards (27), inputs (7), lists (2).


## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.
