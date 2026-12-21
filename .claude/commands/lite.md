---
description: Fast path for genuinely small changes — developer + reviewer only, still tests and evidence. Escalates to the full pipeline if eligibility breaks.
---

# /lite — Small change, same honesty

Input: `$ARGUMENTS` — the small change requested.

Reply in Arabic by default; code and commits in English.

## Eligibility — ALL must hold

- No database schema or migration change.
- No auth, session, permission, or tenant-isolation change.
- No billing, pricing, plan, or entitlement change.
- No architecture change (no new service, dependency, queue, or external integration).
- Small diff: roughly one concern, a handful of files, easily reviewable in one sitting.
- Behaviour change is obvious and reversible; no customer-data migration or deletion.

If any criterion fails — at the start or discovered mid-work — STOP, say which one broke, and escalate to `/new-feature` (or `/bugfix` if it's a defect). Do not stretch "lite" to fit.

## Steps

1. **Check eligibility out loud.** Restate the change and tick each criterion with evidence (files expected to change). If unsure, it is not lite.
2. **Implement.** Delegate to the `developer` agent on a branch: minimal diff, matching existing patterns, tests added or updated for the changed behaviour. UI copy/layout tweaks still respect RTL logical properties and existing design tokens — no new AI-default styling.
3. **Prove it.** Run the relevant tests plus lint/typecheck. Show real command output with exit codes. A change without runnable proof is not done, however small.
4. **Review.** Delegate to the `reviewer` agent on the diff: correctness, scope creep, missing tests. BLOCKER findings get fixed and re-proven; one fix round is normal, a second means re-check eligibility.
5. **Report.** Diff summary, test output, and the eligibility checklist as actually satisfied.

## Output contract

- Branch + diff summary (files, lines).
- Real test/lint output.
- Reviewer verdict.
- Not merged, not deployed — Omar decides.

## Anti-shortcut notes

- "Just a copy change" that touches entitlement text, pricing, or legal wording is not lite — escalate.
- Never skip tests because the diff is small; small diffs break production too.
- Do not bundle a second unrelated fix into a lite change; file it separately.
- If the fix grows beyond the eligibility box mid-way, stop and escalate rather than finishing quietly.
