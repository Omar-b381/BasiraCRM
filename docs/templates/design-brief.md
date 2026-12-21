# Design Brief: <product / surface>

<!-- Copy to docs/design/<slug>-brief.md. Filled before UI work, reviewed by
     /design-review after. Goal: a design that could only belong to this
     product — never generic AI-generated SaaS filler.
     Arabic RTL is first-class, not a mirror pass at the end. -->

- **Surface:** <page/flow/component>
- **Status:** Draft | Approved by Omar on <date>
- **Related spec:** <link>

## Subject and world

<!-- What this product actually is, its domain, its materials and metaphors.
     The visual language should grow from this world, not from a template. -->

- **Product in one line:** <…>
- **Domain world:** <objects, places, vocabulary, rituals of this field>
- **Feeling to earn:** <e.g. calm control, workshop precision — specific, not "modern">>

## Audience

<!-- Who uses this, in what context (desk/phone, hurry/calm, Arabic-first?),
     expertise level, what they compare it against. -->

- **Primary user:** <…>
- **Context of use:** <…>
- **Language order:** Arabic-first RTL | English-first with full Arabic RTL parity

## Brand tokens

<!-- Concrete values, sourced from PROJECT.md / existing design system.
     One-off values in implementation are defects. -->

| Token group | Values |
|---|---|
| Colour | <name: hex — background, surface, ink, accent, success/warn/danger> |
| Typography | <Arabic typeface + Latin typeface, scale, weights; Arabic line-height> |
| Layout | <grid, spacing scale, density, max width> |
| Shape | <radius scale, border treatment, shadow policy> |
| Iconography | <set/style; which icons mirror in RTL, which never do> |
| Motion | <duration/easing policy, reduced-motion behaviour> |

## Signature

<!-- The one memorable, product-specific element: a layout move, a detail,
     a typographic voice. If the logo were covered, this is how you'd know. -->

<…>

## AI-defaults to avoid for this product

<!-- Name the generic clusters banned here, so reviewers can flag them.
     Adjust per product; defaults below are the usual suspects. -->

- [ ] Purple/blue gradient hero, glassmorphism cards, decorative blobs/orbs
- [ ] Uniform large radius + identical soft shadow on every card
- [ ] Emoji as icons; generic 3-column feature grid with vague superlatives
  ("supercharge", "seamless", "revolutionize")
- [ ] Centred-everything layout with no hierarchy or density decision
- [ ] Stock-photo people / abstract 3D shapes unrelated to the domain
- [ ] <product-specific default to avoid>

## Real content inventory

<!-- The actual copy and data the design must survive: longest names,
     real Arabic strings, real numbers/currency, awkward edge content.
     No lorem ipsum, no invented prices/testimonials/metrics. -->

| Content | Real example | Worst case |
|---|---|---|
| <heading/label/row> | <real text> | <longest/emptiest> |

## States

<!-- Every state designed, not improvised in code. -->

- [ ] Loading (skeleton/spinner policy)
- [ ] Empty (first-run vs. filtered-empty — different copy)
- [ ] Error (what failed, what to do, retry path)
- [ ] Success / confirmation
- [ ] Permission denied / plan-limit reached (entitlement messaging)
- [ ] Long content, overflow, many rows; offline/partial data if applicable

## RTL notes

<!-- Logical properties only (margin-inline-start, padding-inline,
     inset-inline, text-align: start). Bidi-tested mixed strings.
     Locale formatting for numbers/dates/currency stated explicitly. -->

- **Direction:** `dir` handling: <…>
- **Mirroring:** icons/charts that flip: <…>; never flip: <…>
- **Numbers/dates/currency:** <locale + format, e.g. ar-EG, EGP minor units displayed as …>
- **Bidi risks:** <mixed Arabic/Latin strings to test>

## Accessibility

<!-- WCAG 2.2 AA: contrast pairs measured, focus order/visibility,
     target sizes, labels, keyboard path, reduced motion. -->

- <contrast pairs + ratios>
- <keyboard/focus notes>

## Screenshot critique log

<!-- Filled during /design-review: date, screenshot, first thing the eye
     hits, hierarchy/alignment issues, what to remove, verdict.
     Keep history — taste decisions need a trail. -->

| Date | Screenshot | Critique | Action |
|---|---|---|---|
| <YYYY-MM-DD> | <path> | <specific observations> | <fix / accepted by Omar> |
