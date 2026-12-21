---
description: Tech-debt sweep — inventory and rank debt, update the backlog, fix at most ONE top item as a small PR.
---

# /debt — See the debt, pay one instalment

Input: `$ARGUMENTS` — optional area (e.g. `/debt billing`). Default: whole repo.

Reply in Arabic by default; backlog and code in English.

## Steps

1. **Sweep with evidence.** Delegate to the `tech-debt` agent (with `architect` for structural items): TODO/FIXME/HACK markers with age, duplicated logic, dead code, outdated dependencies, missing tests on critical paths (auth, tenancy, billing), flaky tests, inconsistent patterns, RTL/accessibility debt in UI. Each item: location, evidence, blast radius.
2. **Rank by risk × drag.** Score by: chance it causes an incident or security/billing bug, how often it slows feature work, and cost to fix. A scary-looking but untouched module ranks below a small flaw on the checkout path. State the ranking logic, not just the order.
3. **Update the backlog.** Write/update `docs/tech-debt.md`: items with severity, evidence, estimated size (S/M/L), and date found. Remove items already fixed (verify, don't assume). Omar approves the backlog diff if it deletes or reprioritises existing items.
4. **Pick at most ONE top item.** The highest-ranked item that fits a small, reviewable PR. If the top item is structural (schema, auth/tenancy, billing, architecture), STOP — it needs an ADR and Omar's approval via `/new-feature`, so pick the next eligible item or none.
5. **Fix it properly.** Branch, minimal change, tests proving behaviour is preserved (or intentionally improved, stated), real test output. Delegate to `reviewer` for the diff; add `security` if the item touched a sensitive path.
6. **Report.** Backlog summary (counts by severity, top 5), the one item fixed with proof, and what remains deliberately unpaid.

## Output contract

- Updated `docs/tech-debt.md` (diff shown).
- At most one fix branch/PR-ready diff with real test output and reviewer verdict.
- Not merged, not deployed.

## Anti-shortcut notes

- Never fix "just one more" item in the same PR; scope creep is how debt work creates incidents.
- Do not refactor for taste; every item needs a risk or drag argument.
- Deleting code/data as debt cleanup still needs proof it's unused — and Omar's approval if it touches customer data or billing history.
- Do not inflate the backlog with style nits to look thorough.
