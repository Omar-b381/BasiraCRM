---
description: Spec-vs-code convergence loop — list gaps between spec/acceptance criteria and implementation, fix smallest first, re-check until converged or max rounds, report residual gaps honestly.
---

# /converge — Does the code match the spec yet?

Input: `$ARGUMENTS` — spec path or feature slug (e.g. `/converge docs/specs/invoicing.md`).

Reply in Arabic by default; gap lists and code references in English where precise.

## No spec? (fallback — read before grading anything)

If no spec exists, the README may serve as the contract: extract the
checklist from it and label the source as README, not spec. Under this
fallback:

- Every item is graded `PARTIAL` **at best** — implemented is not
  verified, and a README describes intent, not acceptance criteria.
- The completeness verdict is `NOT CONVERGED` by default, regardless of
  how much code exists.
- The first action item in the report is **write the spec**, ahead of
  any code fix.
- Never grade an item `MET` on code existence alone, here or anywhere
  in this command: `MET` requires run/test evidence, not a file that
  looks right.

## Steps

1. **Extract the contract.** Delegate to the `product` agent: list every requirement and Given/When/Then scenario from the spec as a checklist, including non-goals, entitlement rules, analytics events, and RTL/accessibility requirements. Ambiguous criteria are flagged for Omar, not interpreted silently.
2. **Check implementation against each item.** Delegate to `qa` (behaviour + tests) and `developer` (code paths) in parallel. Each item gets: `MET` (evidence: test name + real run output, or file:line), `PARTIAL` (what's missing), `MISSING`, or `CONTRADICTS` (code does something else). Non-goals are checked too — built-but-not-asked is a gap.
3. **Order the gaps.** Smallest/safest fix first, but BLOCKER gaps (wrong billing, tenant leakage, data loss) jump the queue and are reported to Omar immediately.
4. **STOP — human gate if closing a gap is structural.** Schema, auth/tenancy, billing, architecture, customer-data, or deletion changes need Omar's approval before fixing, however small the gap looks.
5. **Fix loop — max 3 rounds.** `developer` fixes gaps in order on the feature branch, adding tests per closed gap; `qa` re-checks the full checklist each round (fixes can break previously-met items). Stop early if a round closes nothing — that means the spec or the approach needs Omar, not more loops.
6. **Convergence verdict.** `CONVERGED` only when every item is MET with evidence. Otherwise `NOT CONVERGED` with the residual gap list, why each remains (blocked, descoped by Omar, needs decision), and what closing it would take.

## Output contract

- Checklist table: requirement → status → evidence.
- Per-round summary: gaps closed, gaps remaining, real test output.
- Residual gaps stated plainly; spec edits proposed as diffs if the spec itself was wrong — applied only with Omar's approval.
- Not merged, not deployed.

## Anti-shortcut notes

- Never edit the spec down to match the code and call it convergence; spec changes are Omar's decision, shown as diffs.
- "Implemented" without a test or run output is `PARTIAL` at best.
  Code existence alone is never `MET` evidence.
- No spec means the fallback above applies in full: README as contract,
  `PARTIAL` ceiling, `NOT CONVERGED` by default, spec-writing as the
  first action item. Do not quietly grade a README like a spec.
- Do not declare convergence with open BLOCKER gaps re-labelled as follow-ups.
- Re-check the whole list each round, not only the items just fixed.
