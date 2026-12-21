---
description: Assess a SaaS idea before any spec or build — who pays, evidence, willingness to pay, smallest paid slice, kill criteria. Verdict GO / CLARIFY / KILL.
---

# /validate — Is this worth building at all?

Input: `$ARGUMENTS` — the idea in Omar's words (product, niche, or feature bet).

Reply in Arabic by default; the written validation file is in English unless Omar asks otherwise.

## Steps

1. **Restate the bet.** One sentence: who has what painful problem, and what they would pay to remove it. If `$ARGUMENTS` is vague, ask at most three clarifying questions, then proceed with stated assumptions.
2. **Who pays.** Delegate to the `product` agent: name the payer (not just the user), their budget owner, current workaround, and what that workaround costs them in time or money. "Everyone / small businesses" is not an answer — narrow until a reachable segment exists.
3. **Problem evidence.** Separate evidence into: observed (interviews, support tickets, churn reasons, Omar's client work), reported (third-party claims), and assumed. Assumed evidence is labelled as such and counts for nothing in the verdict. No invented market sizes, prices, or competitor numbers — cite a source or mark `TODO`.
4. **Willingness to pay.** Look for costly signals: already paying for a workaround, prepayment, signed pilot, budget line, repeated manual effort. Compliments and "great idea" are not signals. Define the cheapest real test (e.g. paid pilot offer, deposit, concierge delivery) — but do not contact anyone or spend money without Omar's explicit approval.
5. **Smallest paid slice.** Define the thinnest end-to-end slice someone would pay for on day one: one workflow, manual steps allowed behind the scenes, explicit non-goals. If the slice needs billing, multi-tenancy, or integrations to be sellable, say so — that changes the cost of the bet.
6. **Kill criteria.** Write falsifiable thresholds *before* building: e.g. "fewer than N of M interviewed payers agree to a paid pilot by <date> → kill", "no payer reachable through a channel Omar actually has → kill". Include a review date.
7. **Verdict — STOP, human gate.** Present `GO` / `CLARIFY` / `KILL` with reasons tied to the evidence above. Omar decides. No spec, architecture, or code starts before an explicit GO from Omar; CLARIFY returns the exact questions whose answers would flip the verdict.

## Output contract

- `docs/validation/<slug>.md` from `docs/templates/validation.md`, filled honestly (empty evidence sections stay empty and visible).
- Verdict line first, then: payer, evidence summary by strength, willingness-to-pay signals, smallest paid slice, kill criteria + review date.
- Explicit list of what is assumed vs. verified.

## Anti-shortcut notes

- Do not launder enthusiasm into evidence. A plausible story is not a payer.
- Do not invent prices, conversion rates, or market figures to make the math work.
- Do not soften a KILL into "build a small MVP anyway" — if the evidence says kill, say kill and why.
- Validation is not a spec: no schemas, screens, or stack choices here.
