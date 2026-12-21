---
description: Anti-AI-slop design audit — brand/token test, AI-default clusters, real content, all states, RTL logical properties, WCAG 2.2 AA, screenshot critique, scored rubric.
---

# /design-review — Would a human designer ship this?

Input: `$ARGUMENTS` — page/component/route or screenshot paths. If a design brief exists (`docs/templates/design-brief.md`), review against it.

Reply in Arabic by default; the scored report may keep token names and code references in English.

## Steps

1. **Get real screenshots.** Delegate to the `ux` agent: render the actual UI (**mobile + desktop, Arabic RTL** + English LTR if shipped) with realistic data. Reviewing code alone is not a design review and **cannot claim a visual pass**: if rendering is impossible, say so and mark the whole verdict **unverified-visually** (source-level findings like placeholder nav/dev chrome may still be reported, scores may not be awarded as if seen).
2. **Hard gate first — product maturity.** Any placeholder / "هيكل فقط" / coming-soon screen in **primary navigation**, or **dev chrome visible to users** (internal status text like "Supabase مهيأ", dev notes, config/environment state in the topbar) = product-immaturity **FAILURE that cannot pass regardless of the AI-slop score**. Check this before scoring anything else.
3. **Token/brand test.** Are colours, type, spacing, and radius from the product's design tokens — or ad-hoc values? An Arabic webfont actually loaded (not system-font fallback) and tokens actually applied are maturity requirements, not polish. Cover the logo/name: could this screen belong to any SaaS, or only this product, for this audience, in this world? Generic = fail.
4. **AI-default clusters.** Flag the tell-tale combinations: purple/blue gradient hero, glassmorphism cards, uniform rounded-2xl everything, emoji-as-icons, stock 3-column feature grid, vague superlative copy ("supercharge", "seamless", "revolutionize"), decorative blobs/orbs, identical card shadows, centred-everything layouts. One cluster member is a choice; the whole cluster is slop.
5. **Real content test.** Real Arabic and English copy, real-length names, real numbers, long words, empty data. Lorem ipsum, "John Doe", or perfectly-sized demo data hides breakage — flag it.
6. **All states.** Loading (skeletons matching layout, not loading text), empty, error, success, permission-denied, offline/partial, long-content overflow. Missing states are findings, not polish.
7. **RTL audit.** Logical properties (`margin-inline-start`, `padding-inline`, `inset-inline`, `text-align: start`) instead of physical left/right; icons that must mirror (arrows, progress) vs. those that must not (media controls, logos); numbers/dates/currency formatting in Arabic; no broken bidi in mixed Arabic/English strings. Check the numeral system is one documented decision in `PROJECT.md` — Western digits for prices/phones/codes (usually clearest in Egypt) vs ar-EG Eastern Arabic numerals — applied consistently, never mixed between screens.
8. **Accessibility — WCAG 2.2 AA.** Contrast ratios (measure, don't eyeball), **designed focus-visible** (token-based ring on every interactive element, not browser default or removed) and logical order, touch targets, labels for inputs, keyboard path for every action, motion respects `prefers-reduced-motion`.
9. **Screenshot critique.** Per screenshot: first thing the eye hits, hierarchy, alignment/spacing inconsistencies, what to remove. Specific and visual — "make it pop" is banned language.

## Instant-fail items (any one = overall FAIL regardless of score)

- **Hard gate:** placeholder/"هيكل فقط"/coming-soon screen in primary navigation, or dev chrome visible to users (internal status text like "Supabase مهيأ", dev notes, config state in topbar) — product-immaturity FAILURE, cannot pass at any AI-slop score.
- Lorem ipsum or placeholder content presented as finished.
- RTL broken: mirrored layout errors, physical-property hacks, unreadable bidi.
- Contrast below AA on body text or primary actions.
- Missing error or empty state on a data surface.
- The full AI-default cluster with no product-specific signature.
- Invented prices, testimonials, logos, or metrics on the page.

## Output contract

**Two verdicts, scored separately:** AI-slop and product maturity. Low slop can still be low maturity — the scaffold look (system font, no tokens, no signature element, placeholder nav) is not AI-generated-looking and not shippable either; name both, never let one stand in for the other.
Scored rubric (0–5 each, evidence per score): Brand identity · Typography · Colour/tokens · Layout/hierarchy · Real content · States · RTL · Accessibility · Signature/detail · **Product maturity** (hard gate + webfont/tokens/signature present). Then: hard-gate + instant-fail check, top 5 fixes ordered by impact, verdict `SHIP` / `FIX FIRST` / `REDESIGN` — a hard-gate hit caps the verdict at `FIX FIRST` at best. No screenshots → verdict marked **unverified-visually**, no visual pass claimed. Fixes are proposals — Omar approves direction before redesign work starts; nothing is auto-applied or deployed.

## Anti-shortcut notes

- Do not praise generic polish; "clean and modern" without specifics is a non-review.
- Do not suggest adding gradients, glass, or emoji to "improve" a flat design.
- Scores need evidence (screenshot, measured ratio, token name) — vibes are not scores.
- "Low slop" is not "ready": report the maturity verdict beside it, every time.
- Placeholder nav and dev chrome are not "temporary, ignore" — hard gate until built/removed or stripped.
