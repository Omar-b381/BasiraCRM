# Runbook: <service / failure mode>

<!-- Copy to docs/runbooks/<slug>.md. Written for a tired human at 3 a.m.:
     short steps, exact commands, no prose walls. Test the steps before
     trusting them. Production actions still need Omar's approval. -->

- **Service:** <name>
- **Owner:** <name>
- **Last tested:** <YYYY-MM-DD> by <name>
- **Related:** <ADR, postmortems, dashboards>

## Symptoms

<!-- How this failure presents: alerts that fire, error messages,
     user reports, metric shapes. Include how to tell it apart from
     similar failures. -->

- **Alert:** <name / threshold>
- **Users see:** <…>
- **Not this runbook if:** <distinguishing sign> → see <other runbook>

## Dashboards and checks

<!-- Links/names only — no credentials. The first three things to look at. -->

| Check | Where | Healthy looks like |
|---|---|---|
| <metric/log> | <link> | <value/shape> |

- **Health endpoint:** <url/path>
- **Logs query:** <saved query name; filter by request ID / tenant ID>

## Immediate mitigation

<!-- Stabilize first, root-cause later. Steps in order, safest first.
     Mark each step: read-only | reversible | needs Omar's approval. -->

1. <step> — <exact command/action> — [read-only]
2. <step> — [reversible]
3. <step> — [STOP: Omar's approval required — prod/billing/data/deletion]

## Diagnosis

<!-- Branching checks once stable: if X then cause A, if Y then cause B.
     Include tenant scope: one tenant or all? one plan or all? -->

- If <observation> → likely <cause>, go to <step>
- If <observation> → likely <cause>, go to <step>

## Rollback

<!-- Exact rollback for the most recent change class (deploy, migration,
     config, flag). Point of no return named. Backup location named,
     never its credentials. -->

1. <step>
- **Point of no return:** <… or none>
- **Backup:** <where, taken when>

## Verification

<!-- Prove recovery on the user path, not just green dashboards:
     login, core workflow, billing webhook if relevant. Show real output. -->

- [ ] <check + expected result>
- [ ] Error rate back to <baseline> for <duration>

## Escalation

<!-- Who, when, how. External communication to customers is drafted by
     agents and sent only with Omar's approval. -->

- **Escalate to Omar when:** <condition>
- **Provider support:** <provider + how to reach, no account secrets>
- **Customer update:** draft → Omar approves → send; next update every <interval>
