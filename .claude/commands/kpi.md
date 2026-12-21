---
description: Define product KPIs and their SQL views with the data-analyst agent, security-checked for tenant isolation.
---

# /kpi — Numbers Omar can trust, queries that can't leak

Input: `$ARGUMENTS` — product area or question (e.g. `/kpi activation`, `/kpi churn by plan`).

Reply in Arabic by default; KPI definitions and SQL in English.

## Steps

1. **Start from decisions.** Delegate to the `data-analyst` agent: what decision will each KPI inform, who looks at it, how often, and what action follows a move up or down? A metric with no decision attached is dashboard decoration — cut it.
2. **Define precisely.** For each KPI: name, plain-language definition (Arabic + English), formula, grain (per tenant / per user / per day), source tables/events, inclusion/exclusion rules (test accounts, internal tenants, refunds, trials), and known caveats (late webhooks, timezone — state UTC vs. Africa/Cairo explicitly). No invented targets or benchmarks; targets come from Omar or are marked `TODO`.
3. **Write SQL views.** Read-only views/queries implementing the definitions exactly, with comments tying each clause to the definition. Prefer views over ad-hoc queries so every dashboard shows the same number. No writes, no DDL against production from this command — view creation in prod is a migration and needs Omar's approval.
4. **Security check — tenant isolation.** Delegate to the `security` agent: every query is tenant-scoped or intentionally aggregate-only; no view lets one tenant (or a dashboard user) infer another tenant's data; small-cell aggregates that could identify a single tenant are flagged; access to raw views is restricted to the right roles. Attempt a cross-tenant read in a test environment and show the result.
5. **Prove the numbers.** Run the queries against test/seed data (or read-only replica if Omar approves) and show real output; sanity-check against a hand-computed case. A KPI that has never returned a checked number is a draft.
6. **STOP — human gate.** Omar approves definitions and any production view creation. Dashboard building/spending on BI tools is a separate, approved step.

## Output contract

- KPI definitions table (name, definition, formula, grain, caveats, decision it informs).
- SQL view files (e.g. `docs/kpis/<slug>.sql` or the repo's migrations folder as a proposal) with comments.
- Security verdict on tenant isolation + proof-run output.
- Explicit unknowns: missing events/instrumentation needed, as TODOs for `/new-feature`.

## Anti-shortcut notes

- Never present a vanity metric (total signups) without its decision-relevant counterpart (activated, paying, retained).
- Do not query production customer data for exploration; aggregates and test data only, unless Omar explicitly approves otherwise.
- Averages hide tenants: show distribution or segment by plan where it matters, and say when a number is too small to trust.
- Do not invent prices, targets, or industry benchmarks to fill the table.
