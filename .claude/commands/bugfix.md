---
description: Fix a bug honestly — reproduce with evidence first, root cause, minimal fix, regression test, verdict VERIFIED / PARTIAL / FAILED.
---

# /bugfix — Reproduce first, then fix

Input: `$ARGUMENTS` — bug report: symptom, where seen, who is affected.

Reply in Arabic by default; code, tests, and commits in English.

## Steps

1. **Reproduce before touching code.** Delegate to the `developer` agent (with `qa` if reproduction needs test data): produce the failure with evidence — failing test, command output, log excerpt, or screenshot. Record exact steps, environment, and inputs. If it cannot be reproduced, say so, list what was tried, and STOP for more information from Omar instead of guessing a fix.
2. **Root cause, not symptom.** Trace to the actual cause and state it in one or two sentences with file/line evidence. Check whether the same cause affects other paths (especially other tenants, plans, or locales/RTL).
3. **Human gate if the fix is structural.** If the real fix needs schema, auth/tenancy, billing, architecture, customer-data changes, or deletion: STOP and get Omar's approval (an ADR via `/new-feature` may be required). A workaround that avoids the gate must be labelled as a workaround.
4. **Minimal fix.** Smallest change that addresses the root cause, on a branch. No drive-by refactors; note unrelated issues separately.
5. **Regression test.** Add a test that fails on the old code and passes on the fix — show both runs' real output. Run the surrounding test suite to check for collateral damage.
6. **Review.** Delegate to the `reviewer` agent; add `security` if the bug touched auth, tenancy, billing, or data exposure.
7. **Verdict — honest reporting.** Exactly one of:
   - `VERIFIED` — reproduced, fixed, regression test + suite green with output shown.
   - `PARTIAL` — fixed for the reproduced case but known gaps remain (list them).
   - `FAILED` — not reproduced, fix incomplete, or tests still red (show the output).

## Output contract

- Reproduction evidence (before) and proof (after), real output both times.
- Root-cause statement, files changed, regression test name.
- Verdict line with reasons. Not merged, not deployed.

## Anti-shortcut notes

- Never claim "fixed" from reading the code alone; proof is a run, not an opinion.
- Never weaken, skip, or delete a failing test to make the suite green.
- Do not hide a PARTIAL behind VERIFIED wording, and do not bury a FAILED verdict.
- No production data edits, deletions, or hotfixes to prod without Omar's explicit approval.
