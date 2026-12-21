---
description: Whole-repo security audit — dependency audit, cross-tenant access attempts, false-positive check, dated report in docs/.
---

# /security-audit — Assume the tenant boundary is the product

Input: `$ARGUMENTS` — optional focus area (e.g. `billing`, `api`). Default: whole repo.

Reply in Arabic by default; the report file is in English.

## Steps

1. **Map the trust boundaries.** Delegate to the `security` agent: auth entry points, session/token handling, tenant-isolation mechanism (row-level security, scoped queries, middleware), entitlement checks, admin surfaces, webhooks, file uploads, background jobs. Evidence = file paths, not assumptions. If `docs/threat-model.md` exists, audit against it; if not, recommend creating one from `docs/templates/threat-model.md`.
2. **Dependency audit.** Run the ecosystem's real audit command (e.g. `npm audit`, `pip-audit`) and capture output. Separate exploitable-in-this-app findings from noise; note fix availability. Do not auto-upgrade anything.
3. **Cross-tenant attempts.** In a local/test environment only — never against production or real customer data — attempt: reading another tenant's records by ID, listing without tenant scope, cache/search leakage, export/report leakage, webhook replay, entitlement bypass (free plan reaching paid feature), privilege escalation (member → admin). Each attempt: method, result, evidence.
4. **Code sweep.** Secrets in repo/history (report locations, never print values), injection sinks, unsafe deserialization, SSRF, open redirects, missing rate limits on auth/billing endpoints, sensitive data in logs, error messages leaking internals.
5. **False-positive check.** Re-verify every candidate finding: is the path reachable, is the check really missing, does a framework control already cover it? Downgrade or drop findings that don't survive, and say why — an audit full of noise gets ignored.
6. **STOP — human gate for fixes.** This command reports; it does not patch, rotate secrets, change auth/billing, or touch production. Fixes go through `/bugfix` or `/new-feature` with Omar's approval, prioritised by severity.

## Output contract

- Report at `docs/security-audit-<YYYY-MM-DD>.md`: scope, method, findings by severity (critical/high/medium/low) with location, evidence, impact, fix direction; cross-tenant attempt log; dependency audit summary; false positives dismissed with reasons.
- Arabic summary to Omar: top risks first, what needs his decision.
- No secret values, tokens, or customer data anywhere in the report.

## Anti-shortcut notes

- Never test against production or real tenants to "prove" a hole; local/test proof is enough.
- Do not copy a scanner's raw output as findings — every item is verified or labelled unverified.
- Absence of findings must state what was actually checked; "looks secure" is not an audit.
- Do not invent compliance claims (SOC 2, GDPR, etc.) — report controls that exist, name gaps plainly.
