---
description: Retrospective on recent work — commits/PRs/bugs, what worked and what hurt, rule edits proposed as diffs and applied only with approval.
---

# /retro — Learn from the last stretch, change one rule at a time

Input: `$ARGUMENTS` — optional period or theme (e.g. `/retro last 2 weeks`, `/retro billing`). Default: since the last retro or the last 20 commits, whichever is shorter.

Reply in Arabic by default; proposed rule text follows the file it edits (usually English).

## Steps

1. **Gather evidence, not impressions.** Recent commits/PRs, merged and abandoned branches, bugfixes (`/bugfix` verdicts), incidents/postmortems, review BLOCKER themes, reverted changes. Quote real examples with links/hashes; a retro without artefacts is a mood.
2. **What worked.** Practices that demonstrably helped: a gate that caught a bug, a test that prevented a regression, a spec that removed ambiguity. Name the evidence.
3. **What hurt.** Recurring friction: repeated review findings, flaky tests, spec gaps found late, RTL bugs, tenant-isolation near-misses, slow loops. Count occurrences where possible — three repeats is a system problem, not bad luck.
4. **Root patterns.** Delegate to the `architect` agent if patterns are technical, `product` if process/scope. Distinguish: missing rule, rule exists but unenforced, rule enforced but wrong, tooling gap.
5. **Propose rule edits as diffs.** For each proposed change to agent instructions, commands, templates, or checklists: show the exact diff, the evidence that motivates it, and the expected effect. Prefer the smallest edit that addresses the pattern; propose at most three changes per retro.
6. **STOP — human gate.** Omar approves, edits, or rejects each diff. Apply only approved diffs, exactly as approved. Unapproved proposals are recorded in the retro note, not silently applied later.

## Output contract

- Retro note (e.g. `docs/retros/<YYYY-MM-DD>.md`): period, evidence summary, worked/hurt, patterns.
- Proposed diffs with rationale; applied diffs listed separately after approval.
- Follow-up check: how we'll know next retro whether each change helped.

## Anti-shortcut notes

- Blameless: critique systems, rules, and decisions — never people or agents as characters.
- Do not propose rules for one-off incidents; patterns only.
- Do not rewrite the whole kit in a retro; small, evidenced edits compound.
- Never apply a rule edit that weakens a human gate (architecture/prod/billing/data/deletion/spending) without Omar explicitly asking for that.
