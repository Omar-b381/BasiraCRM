# Threat Model: <product / feature>

<!-- Copy to docs/threat-model.md (or docs/threat-models/<slug>.md).
     Reviewed by the security agent; Omar approves residual risk.
     Update when architecture, tenancy, auth, or billing changes.
     No secrets, tokens, or customer data in this file. -->

- **Scope:** <system/feature covered>
- **Author / date:** <…> / <YYYY-MM-DD>
- **Review date:** <YYYY-MM-DD> <!-- revisit at least on major change -->
- **Status:** Draft | Accepted by Omar on <date>

## Assets

<!-- What an attacker wants and what it costs us/users if lost.
     Rank by impact, not by how interesting they are technically. -->

| Asset | Impact if compromised | Where it lives |
|---|---|---|
| Tenant customer data | <…> | <store> |
| Billing/subscription state | <…> | <…> |
| Auth credentials / sessions | <…> | <…> |
| <asset> | <…> | <…> |

## Actors

<!-- Who might attack or misuse, including insiders and accidents.
     Capabilities assumed for each. -->

| Actor | Motivation | Capability assumed |
|---|---|---|
| Malicious tenant user | Reach other tenants / free entitlements | Valid account, API access |
| External attacker | Data, money, disruption | No account, internet access |
| Compromised admin/support | Broad data access | Elevated role |
| Careless insider | Accidental exposure/deletion | Legitimate access |

## Trust boundaries

<!-- Where data crosses from less-trusted to more-trusted: browser→API,
     webhook→handler, tenant→shared tables, service→service, admin→prod.
     For each: what is verified at the crossing (auth, tenant scope,
     signature, validation). A diagram link is welcome. -->

| Boundary | Crossing data | Verified at crossing |
|---|---|---|
| Browser → API | <…> | Identity, tenant, role, input validation |
| Payment webhook → handler | <…> | Signature, replay window, idempotency |
| <boundary> | <…> | <…> |

## Threats (STRIDE-style)

<!-- Spoofing, Tampering, Repudiation, Information disclosure,
     Denial of service, Elevation of privilege. One row per concrete
     threat: scenario, not category name alone. -->

| # | Category | Threat scenario | Affected asset | Severity |
|---|---|---|---|---|
| T1 | Information disclosure | <…> | <…> | High |
| T2 | Elevation of privilege | <…> | <…> | <…> |

## Tenant-isolation threats

<!-- The SaaS-specific core. Each must have a test proving denial. -->

- [ ] ID guessing / direct object reference across tenants (read, write, delete, export)
- [ ] List/search/report queries missing tenant scope
- [ ] Cache keys or background jobs shared across tenants
- [ ] Error messages or timing leaking another tenant's existence/data
- [ ] File storage paths predictable or unauthenticated
- [ ] Entitlement bypass: free/lower plan reaching paid features server-side
- [ ] Admin/support tooling acting on the wrong tenant
- [ ] Analytics/KPI views inferring a single tenant's data

## Mitigations

<!-- Per threat: control in place (with evidence: file/test), or planned
     (owner + date). "Framework handles it" needs a named mechanism.
     Remember: RLS + GRANTs together, server-side authorization,
     webhook signature + idempotency, money in integer minor units. -->

| Threat | Mitigation | Evidence | Status |
|---|---|---|---|
| T1 | <control> | <file:line / test name> | In place / Planned <date> |

## Residual risk

<!-- What remains after mitigations, stated plainly. Omar accepts,
     mitigates further, or descopes — agents do not accept risk for him. -->

- <risk> — accepted by Omar on <date> | TODO(omar): decision needed
