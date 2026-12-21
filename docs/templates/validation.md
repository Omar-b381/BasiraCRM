# Validation: <idea name>

<!-- Copy to docs/validation/<slug>.md. Filled by /validate before any spec/build.
     Empty evidence sections stay empty and visible — that IS the finding.
     No invented market sizes, prices, or conversion rates. -->

- **Date:** <YYYY-MM-DD>
- **Status:** Draft | Verdict given | Superseded
- **Review date:** <YYYY-MM-DD> <!-- when kill criteria are checked -->

## The bet

<!-- One sentence: who has what painful problem, and what they would pay
     to remove it. -->

<…>

## Customer and payer

<!-- User ≠ payer often. Name both, the budget owner, and a reachable
     segment — a channel Omar actually has, not "the internet". -->

- **User:** <segment, specific>
- **Payer:** <segment / budget owner>
- **Reachable via:** <channel Omar can actually use>
- **Current workaround:** <what they do today>
- **Workaround cost:** <time/money, with source or TODO>

## Evidence log

<!-- Strength: Observed (we saw it) > Reported (someone credible said it)
     > Assumed (we hope). Assumed counts for nothing in the verdict.
     Compliments are not evidence. -->

| # | Evidence | Source | Date | Strength |
|---|---|---|---|---|
| E1 | <what was observed/said> | <interview/ticket/data> | <date> | Observed / Reported / Assumed |

## Willingness-to-pay signals

<!-- Costly signals only: already paying for a workaround, prepayment,
     signed pilot, budget line, repeated manual effort.
     No price is invented here; any figure cites its source or Omar. -->

| Signal | Who | Strength | Source |
|---|---|---|---|
| <signal> | <segment/person> | Strong / Weak | <…> |

- **Cheapest real test:** <paid pilot offer / deposit / concierge delivery>
- **Test needs Omar's approval for:** <contacting people / spending — human gate>

## Smallest paid slice

<!-- Thinnest end-to-end slice someone pays for on day one.
     Manual steps behind the scenes are allowed and listed.
     Note if billing/multi-tenancy/integrations are required to sell it. -->

- **Slice:** <one workflow>
- **Manual behind the scenes:** <…>
- **Explicit non-goals:** <…>
- **Required machinery:** <billing? tenancy? integrations? — cost of the bet>

## Kill criteria

<!-- Falsifiable thresholds written BEFORE building. If hit, we kill or
     pivot — no "build a small MVP anyway". -->

- Kill if <measurable condition> by <date>.
- Kill if <measurable condition> by <date>.
- **Checked on:** <review date>

## Verdict

<!-- Exactly one, with reasons tied to evidence IDs above.
     No spec or build before an explicit GO from Omar. -->

**Verdict:** GO | CLARIFY | KILL

- **Reasons:** <tied to E-numbers and signals>
- **If CLARIFY, questions that would flip it:** <exact questions>
- **Decided by Omar:** <date + decision>
