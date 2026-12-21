---
name: ux-a11y-rtl
description: Use when building or reviewing any UI - WCAG 2.2 accessibility, ARIA patterns, cognitive/vision accessibility, i18n and RTL (Arabic, Hebrew, Persian). Includes an Arabic-first checklist.
---
# UI accessibility + RTL

References (from the UX/UI Agent Skills project, MIT; read the one you need, not all):
- `references/wcag-checklist.md` - everyday AA checklist
- `references/aria-patterns.md` - widgets: dialog, tabs, combobox, menu, etc.
- `references/i18n-rtl.md` - logical properties, mirroring, bidi, text expansion, formatting
- `references/vision.md`, `references/cognitive.md` - low vision, color, reading load
- `references/wcag-aaa.md` - only when the product commits to AAA

## Arabic-first checklist (apply on top of the references)
- `<html dir="rtl" lang="ar">`; logical CSS properties only (`margin-inline-start`, `inset-inline-end`, `text-align:start`).
- Font with real Arabic coverage (e.g. Cairo, Tajawal, IBM Plex Sans Arabic); body line-height >= 1.6; NEVER add letter-spacing to Arabic text (breaks letter joining); no uppercase/italic assumptions.
- Digits: decide once (Western `0-9` vs Arabic-Indic) and format via `Intl` with the locale; keep phone numbers, emails, order numbers, URLs and code in `<bdi>` / `unicode-bidi: isolate`.
- Mirror directional icons (back, next, send, chevrons, progress); do not mirror logos, media play, checkmarks, clocks.
- No sentence building by concatenation; full translatable strings with named placeholders and ICU plurals (Arabic has 6 plural forms).
- Tables, charts, and date pickers must be tested in RTL, including chart axis direction and legend order.
- Printing/PDF/thermal receipts: verify Arabic shaping and bidi in the output itself, not only in the browser.
- Test with long strings (+40%), mixed Arabic/English, and real user names.
Report findings with criterion ID (e.g. WCAG 1.4.3), severity, location, and a concrete fix. Write "not verified" for anything you did not measure.
