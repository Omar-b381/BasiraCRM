# Postmortem: <incident title>

<!-- Copy to docs/postmortems/<YYYY-MM-DD>-<slug>.md.
     Blameless: examine systems, decisions, and missing guardrails —
     never a person's worth. Facts from the incident timeline, not memory.
     No customer data, secrets, or personal details in this file. -->

- **Date of incident:** <YYYY-MM-DD>
- **Severity:** <SEV level per PROJECT.md>
- **Duration:** <start UTC> → <recovered UTC> (<total>)
- **Author:** <name/agent>
- **Status:** Draft | Reviewed by Omar on <date>

## Impact

<!-- Who was affected (all tenants / segment / plan / region), what they
     could not do, data or billing impact (none / describe), how we know
     (metrics, reports). Quantify where possible; mark estimates as estimates. -->

- **Affected:** <…>
- **User-visible effect:** <…>
- **Data/billing impact:** <none | …>
- **Detection:** <alert / customer report / internal — and how long after start>

## Timeline (UTC)

<!-- One line per event: detection, decisions, approvals, actions, verification.
     Include who approved each production action. -->

| Time (UTC) | Event |
|---|---|
| <HH:MM> | <…> |

## Root cause

<!-- The technical cause, then 5 whys down to the systemic cause.
     Stop at a cause we can act on; "human error" is a starting point,
     not a root cause — why did the system allow that error to matter? -->

**Technical cause:** <…>

1. Why? <…>
2. Why? <…>
3. Why? <…>
4. Why? <…>
5. Why? <systemic cause>

## What went well

- <detection, mitigation, communication that worked — with evidence>

## What went badly

- <delays, missing alerts/runbooks, unclear ownership, risky actions>

## Where we got lucky

<!-- Honesty section: outcomes that were fortune, not design.
     Each luck item is a candidate action item. -->

- <…>

## Action items

<!-- Each item: owner, due date, and how completion is verified.
     Prefer guardrails (tests, alerts, gates) over "be more careful".
     Track to done; review open items in /retro. -->

| # | Action | Owner | Due | Verified by |
|---|---|---|---|---|
| 1 | <…> | <name> | <YYYY-MM-DD> | <test/alert/runbook link> |
