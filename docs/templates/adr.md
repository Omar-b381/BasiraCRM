# ADR-<NNNN>: <decision title>

<!-- Copy to docs/adr/<NNNN>-<slug>.md. One decision per ADR.
     Required before structural work: architecture, tenancy, auth, schema,
     billing provider/model, service split. Omar approves before implementation.
     Short and honest beats long and impressive. -->

- **Status:** Proposed | Accepted by Omar on <date> | Superseded by ADR-<NNNN> | Rejected
- **Date:** <YYYY-MM-DD>
- **Deciders:** Omar + <agents/people consulted>

## Context

<!-- The forces at play: problem, constraints, scale, budget, deadlines,
     existing system shape. Facts with evidence; mark assumptions as assumptions.
     Include what happens if we do nothing. -->

<…>

## Decision

<!-- The choice, stated plainly in a few sentences. Then the concrete shape:
     components, data model sketch, tenancy/billing implications, migration order.
     Money in integer minor units; new tables ship RLS + GRANTs together. -->

We will <decision>.

- **Shape:** <…>
- **Migration order:** <expand → migrate → contract, or N/A>
- **Human gates involved:** <architecture / prod migration / billing / …>

## Alternatives considered

<!-- Real alternatives, including "do nothing". Why each lost — evidence,
     not strawmen. If an alternative was never seriously considered, say so. -->

| Alternative | Pros | Cons | Why not |
|---|---|---|---|
| <option> | <…> | <…> | <…> |
| Do nothing | <…> | <…> | <…> |

## Consequences

### Positive

- <what gets easier/better>

### Negative

- <what gets harder, costlier, or riskier — include ongoing operational cost>

### Neutral / follow-ups

- <new obligations: monitoring, docs, runbook, revisit date>

## Rollback

<!-- How we undo this if it goes wrong, step by step. Name the point of
     no return honestly (e.g. after destructive migration, rollback = restore
     from backup taken at <step>). "Revert the PR" is not a data rollback plan. -->

1. <step>
2. <step>

- **Point of no return:** <… or "none">
- **Backup required before:** <step or N/A>
