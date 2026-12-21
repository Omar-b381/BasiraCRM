---
description: Full feature pipeline — spec, architecture/DB/billing ADR if structural, human approval, UX, implementation with tests, parallel review/QA/security, docs. Never merges or deploys.
---

# /new-feature — Ship a feature through every gate

Input: `$ARGUMENTS` — the feature request in Omar's words.

Reply in Arabic by default; code, specs, and commits in English. Arabic RTL is first-class in any UI work.

## Steps

1. **Spec first.** Delegate to the `product` agent: write `docs/specs/<slug>.md` from `docs/templates/spec.md` — delta requirements (ADDED/MODIFIED/REMOVED), Given/When/Then scenarios, success metric, non-goals, entitlement impact, analytics events, open questions. Resolve open questions with Omar before proceeding if they change scope or billing.
2. **Structural check.** If the feature touches architecture, database schema, auth/tenancy, or billing/entitlements: delegate to the `architect` agent (with `db-engineer` and/or `billing` agents as needed) to write an ADR from `docs/templates/adr.md`, including migration order and rollback. If none apply, state that explicitly with reasons.
3. **STOP — human gate.** Present spec (+ ADR if any) to Omar. No code, migration, or billing change before his explicit approval of scope and design. Architecture, production migration, deploy, billing, customer-data, deletion, and spending decisions always need this gate.
4. **UX (if UI).** Delegate to the `ux` agent with `docs/templates/design-brief.md`: real content (no lorem ipsum), all states (loading/empty/error/success/permission-denied), RTL with logical properties, WCAG 2.2 AA. Designs must not look AI-generated — follow the brief's brand tokens and avoid its listed AI-defaults.
5. **Implement.** Delegate to the `developer` agent on a feature branch (never directly on the default branch): smallest change that satisfies the spec, tests written with the code (unit + integration for tenant isolation and entitlement checks where relevant), no unrelated refactors.
6. **Parallel review.** Run `reviewer`, `qa`, and `security` agents in parallel on the diff. Merge findings by severity: BLOCKER > SHOULD > NIT. Security explicitly attempts cross-tenant access and entitlement bypass for the new surface.
7. **Fix loop — max 3 rounds.** Developer fixes BLOCKERs (and agreed SHOULD items), re-runs tests, reviewers re-check only what changed. If BLOCKERs remain after round 3, STOP and report honestly — do not loop forever or lower the bar.
8. **Docs.** Update user docs / changelog / runbook if behaviour, operations, or failure modes changed. Docs describe what was built, not what was planned.
9. **Final report.** Real test command output (exit codes included), files changed, migration + rollback notes if any, residual risks and open TODOs.

## Output contract

- Spec (and ADR if structural), approved before code.
- Branch name + diff summary; tests with real output, never "should pass".
- Merged review findings with verdict per agent.
- Explicit statement: not merged, not deployed — Omar merges and deploys.

## Anti-shortcut notes

- Never auto-merge or auto-deploy, even if all checks are green.
- Never skip the ADR because "it's a small schema change" — schema, auth, and billing are structural by definition.
- Never mark a scenario done without a test or a manual check whose real output is shown.
- Do not invent prices, plan names, or limits; entitlement values come from Omar or existing config.
