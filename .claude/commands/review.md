---
description: Parallel reviewer + security + QA review of a diff, merged BLOCKER > SHOULD > NIT, with a clear verdict.
---

# /review — Three lenses, two modes

Input: `$ARGUMENTS` — branch, PR number, commit range, or paths. Default: current branch vs. default branch.

**Mode 1 — diff-vs-spec (default):** a PR/branch/range claiming to
implement an approved spec. A spec is required; without one, stop and
route to product instead of reviewing taste.
**Mode 2 — repo-audit:** a whole existing repo, no spec and no diff
(kit trial/install, inherited code, pre-launch/pre-pilot health check).
Say which mode is running in the report. Audit output shape: scoped
verdict (blockers before the named use — never `APPROVE`), blockers
with `file:line`, evidence present vs missing, what is genuinely
strong, and a mandatory spec-gap note — without a spec, completeness
claims ("feature X is missing") are guesses inferred from code/UI/docs,
and the report must say so.

Reply in Arabic by default; findings may quote code in English.

## Steps

1. **Pick the mode and scope it.** Diff mode: show files changed and line counts, read the linked spec/issue, review against it not taste; a diff mixing unrelated concerns is a SHOULD before anything else. Audit mode: state the repo, the use being audited for, and the areas covered/not covered.
   **Filter checklists by project type** from `PROJECT.md`: sections that do not apply yet (e.g. webhooks, entitlements, analytics for an internal MVP CRM) are marked **N/A with a stated reason**, not reported as noise findings. If `PROJECT.md` is blank or still template text, that is itself a **BLOCKER** — run `/onboard` first; do not guess the project type and proceed.
2. **Run in parallel:**
   - `reviewer` — correctness, edge cases, error handling, consistency with codebase patterns, test quality (do tests assert behaviour or just execute code?).
   - `security` — auth/permission checks on every new path, tenant isolation (can tenant A reach tenant B's data?), entitlement/billing bypass, input validation, secrets in code/logs, unsafe dependencies.
   - `qa` — acceptance criteria coverage, missing states (empty/error/loading/denied), RTL/Arabic rendering if UI, regression risk in touched areas; run the test suite and report real output.

   **Evidence sequence:** developer/qa run the commands (typecheck, tests, lint, build, screenshots for UI — exact commands from `PROJECT.md`) and paste the fresh output; `reviewer` and `security` are read-only and **never run commands** — they read the pasted evidence. Missing, stale, or paraphrased evidence is a finding, never an assumed pass. In audit mode, absent tests/lint/CI or unrecorded live-apply checks are findings about the repo.
3. **Merge findings.** Deduplicate across agents; order BLOCKER > SHOULD > NIT. Each finding: location (file:line), what breaks, evidence or reproduction, suggested fix direction. No finding without a concrete failure mode — style preferences are NITs at most.
4. **Check proof.** Tests claimed in the PR must exist and pass in a real run shown in the report. "CI will catch it" is not proof.
5. **Verdict.** Diff mode, one of: `APPROVE` (no BLOCKERs), `REQUEST CHANGES` (BLOCKERs listed), or `NEEDS OMAR` (decision only Omar can make: scope, billing, data, deletion, spending). Audit mode: scoped audit verdict (`AUDIT: N blockers before <use>`) + spec-gap note; no merge verdict exists to give. This command never merges, approves on Omar's behalf in the hosting UI, or deploys.

## Output contract

- Mode + scope summary (diff scope, or repo + audited use) + test run output.
- Merged findings table: severity, location, issue, evidence.
- Evidence present vs missing; checklist sections marked N/A with reasons.
- Verdict line with the shortest path to green (audit mode: + spec-gap note and what is genuinely strong).

## Anti-shortcut notes

- Do not rubber-stamp because the author agent says tests pass — run or cite real output.
- Do not inflate NITs into BLOCKERs, and never downgrade a tenant-isolation or billing bypass to a SHOULD.
- Review the diff that exists, not the feature as described; missing pieces are findings.
- No auto-fix inside review: report first, fixing is `/bugfix` or the feature's fix loop.
- Do not run the full SaaS checklist unfiltered on every project type — N/A-with-reason beats noise; and never silently skip a section either.
- In audit mode do not present completeness guesses as spec violations — label them inferred.
