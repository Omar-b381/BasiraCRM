---
description: Prepare a release — reviewer/QA green check, changelog and release notes, migration order and rollback plan, explicit go-ahead. Never deploys itself.
---

# /release — Ready to ship is a claim that needs proof

Input: `$ARGUMENTS` — version, branch, or scope (e.g. `/release v1.4.0`).

Reply in Arabic by default; changelog and release notes in English (plus Arabic notes if the product ships Arabic UI).

## Steps

1. **Freeze the scope.** List what is in this release (commits/PRs since last release) and what is explicitly not. Anything half-finished is either finished, feature-flagged off, or removed from the release — say which.
2. **Green check with evidence.** Delegate to `reviewer` and `qa` in parallel: full test suite run with real output, open BLOCKER findings = zero, acceptance criteria for included features met, security check on new surfaces (tenant isolation, entitlements). A red or unrun suite stops the release here.
3. **Changelog + release notes.** Delegate to the `docs` agent: changelog entry (added/changed/fixed/removed, breaking changes called out), user-facing release notes in plain language, Arabic version if applicable. No invented features, metrics, or prices; only what actually shipped.
4. **Migration order + rollback plan.** If schema/data migrations are included, delegate to `db-engineer` + `architect`: exact order (expand → migrate → contract where possible), backward compatibility with the currently-running version, estimated lock/downtime behaviour, backup taken first, and the rollback path for both code and data — including the point of no return, named honestly. Billing/plan changes list their own order relative to deploy.
5. **Pre-flight checklist.** Env/config changes needed, feature flags and their default states, third-party webhook/config updates, monitoring/alerts for the new code, runbook updates.
6. **STOP — explicit go-ahead.** Present the full package to Omar: scope, proof, notes, migration/rollback plan, risks. Wait for his explicit go-ahead. This command never deploys, merges, tags-and-pushes to production, runs production migrations, or changes billing — Omar (or his chosen pipeline, triggered by him) does that.
7. **Post-release verification plan.** Hand Omar the exact checks to run after deploy (health, core workflow, error rates, billing webhook) and the rollback trigger thresholds, so "shipped" becomes "verified".

## Output contract

- Release scope list, green-check evidence (real output), changelog + release notes drafts.
- Migration order + rollback plan, or an explicit "no migrations" statement.
- Go/no-go summary awaiting Omar's word.

## Anti-shortcut notes

- Never treat "tests passed earlier" as today's proof; run them for this release candidate.
- Never bury a breaking change or irreversible migration in a bullet list.
- Do not write release notes for features that are flagged off or unfinished.
- A deadline is not a go-ahead; only Omar's explicit word is.
