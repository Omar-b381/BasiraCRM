# CLAUDE.md

Read these first, in order:

1. **`AGENTS.md`** — the constitution: principles, SaaS non-negotiables,
   human gates, definition of done, verification rules.
2. **`PROJECT.md`** — this project's facts: product, validation evidence,
   stack, exact commands, tenancy, plans, payments, design tokens,
   environments, metrics. `<fill: ...>` placeholders mean unknown — ask,
   never guess.

Reply in Arabic by default; code and commits in English.

## Commands

`/onboard` · `/validate` · `/new-feature` · `/lite` · `/bugfix` ·
`/review` · `/security-audit` · `/design-review` · `/converge` ·
`/incident` · `/release` · `/retro` · `/debt` · `/kpi`

New project? Start with `/onboard`, then `/validate` before any large build.

## Skills

26 vendored skills live in `.claude/skills/` (process, security audit,
anti-slop UI craft, Arabic RTL/accessibility, memory). Map and usage:
`docs/SKILLS.md`. They never override `AGENTS.md` human gates.

## Non-negotiables (full text in AGENTS.md)

- Human gate before architecture, production migration, deploy, billing,
  customer-data access, deletion, and spending. No auto-merge, no auto-deploy.
- Proof only: completion claims cite fresh command output.
- Reviewer and security agents are read-only; author never final reviewer.
- Tenancy isolation, RLS + GRANTs together, entitlements single source,
  money in integer minor units, idempotent HMAC-verified webhooks.
- Arabic RTL first-class (logical properties); design must not look
  AI-generated. Never invent prices, metrics, or tax rules.
