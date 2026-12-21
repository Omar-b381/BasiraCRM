# Spec: <feature name>

<!-- Copy to docs/specs/<slug>.md. Fill every section or write "None — because …".
     Unknowns stay as TODO(omar): questions. Never invent prices, limits, or metrics.
     This spec is approved by Omar before implementation (human gate). -->

- **Status:** Draft | Approved by Omar on <date> | Implemented
- **Author / date:** <agent or human> / <YYYY-MM-DD>
- **Related:** <ADR link, validation link, issue link>

## Problem and who

<!-- Who hurts, in what situation, how often, what they do today instead.
     Name the payer if different from the user. Evidence, not adjectives. -->

- **User:** <role/segment>
- **Payer (if different):** <role/segment>
- **Problem:** <one or two sentences>
- **Current workaround:** <what happens today>
- **Evidence:** <interview / ticket / data / assumption — label which>

## Success metric

<!-- One primary metric, how it is measured, baseline if known, review date.
     "Users love it" is not a metric. -->

- **Primary:** <metric + definition>
- **Baseline:** <value or TODO>
- **Review date:** <YYYY-MM-DD>

## Non-goals

<!-- Explicitly out of scope for this slice. Protects the build from creep. -->

- <non-goal>

## Requirements (delta)

<!-- Delta against current behaviour. ADDED = new, MODIFIED = changed existing,
     REMOVED = deleted existing (deletion needs Omar's approval).
     Each requirement is testable; vague verbs ("support", "handle") are banned
     unless the scenario below pins them down. -->

### ADDED

- **R1:** The system shall <observable behaviour>.

### MODIFIED

- **R2:** <requirement> changes from <old behaviour> to <new behaviour>.

### REMOVED

- **R3:** <behaviour> is removed. Migration/communication plan: <…>

## Scenarios

<!-- Given/When/Then per requirement. Cover: happy path, permission denied,
     cross-tenant attempt, entitlement limit hit, empty/error states,
     Arabic RTL rendering if UI. -->

### Scenario: <name> (R1)

- **Given** <precondition, incl. tenant and plan>
- **When** <action>
- **Then** <observable result>

### Scenario: cross-tenant access is denied (R1)

- **Given** tenant A and tenant B both exist
- **When** a user from tenant A requests tenant B's resource by ID
- **Then** the request is denied and no tenant B data is exposed, including in errors

## Entitlement impact

<!-- Which plans get this, limits, what happens at the limit (block, warn, upsell?).
     Values come from Omar / PROJECT.md — never invented here.
     Entitlements derive from the single source of truth; note where checked server-side. -->

- **Plans affected:** <…>
- **Limits:** <… or None>
- **At-limit behaviour:** <…>
- **Billing change required:** Yes (human gate + ADR) | No

## Data and privacy

<!-- New data collected, tenant scoping, RLS + GRANTs for new tables,
     export/deletion impact, retention. Money = integer minor units. -->

- <…>

## Analytics events

<!-- Event name, trigger, properties (no customer PII, no secrets).
     Only events someone will actually read. -->

| Event | Trigger | Properties |
|---|---|---|
| `<event_name>` | <when> | <props> |

## UX / RTL / accessibility notes

<!-- Link the design brief if UI. States: loading/empty/error/success/denied.
     RTL logical properties, WCAG 2.2 AA, real Arabic + English copy. -->

- <… or "No UI change">

## Open questions

<!-- Each question blocks or does not block implementation — say which. -->

- [ ] TODO(omar): <question> (blocking: yes/no)
