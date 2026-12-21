---
description: Production incident — SRE stabilizes first, human approval before any prod action, blameless postmortem after.
---

# /incident — Stabilize first, explain after

Input: `$ARGUMENTS` — symptom, alert text, or affected service.

Reply in Arabic by default, short and factual during the incident; the postmortem file is in English.

## Steps

1. **Declare and scope.** Delegate to the `sre` agent: what is broken, since when (UTC), who is affected (all tenants / one tenant / one plan / one region), severity, and what is still working. Separate confirmed facts from guesses, labelled as such.
2. **Stabilize before root-causing.** Prefer the safest reversible mitigation: rollback to last known good, disable the feature flag, shed load, fail over — in that order of reversibility. Root-cause hunting waits until users stop bleeding.
3. **STOP — human gate for production.** No production action (deploy, rollback, migration, config change, data edit/deletion, billing change, customer communication, spending) without Omar's explicit approval of the exact action. Present: proposed action, expected effect, risk, rollback of the action itself. Read-only investigation needs no gate.
4. **Communicate.** Draft status updates for Omar to approve and send — agents never message customers directly. Say what is known, what is being done, next update time. No invented ETAs.
5. **Verify recovery with evidence.** Real checks: health endpoints, error rates, a synthetic end-to-end action (login, core workflow, billing webhook if relevant) with output shown. "Deploy finished" is not "recovered".
6. **Timeline as you go.** Record timestamps (UTC), decisions, who approved what, and command outputs. This becomes the postmortem skeleton; reconstructing from memory later is how facts get lost.
7. **Postmortem after.** Once stable, delegate to `sre` + `developer`: fill `docs/templates/postmortem.md` — impact, timeline, root cause (5 whys), what went well/badly/luck, action items with owner + due date. Blameless: systems and decisions, never a person's worth.

## Output contract

- During: severity, impact, current mitigation, next action awaiting Omar's approval.
- After: recovery evidence + postmortem file path + action items.
- Explicit list of any production actions taken and who approved each.

## Anti-shortcut notes

- Never "just quickly" edit production data or run a migration mid-incident without the gate.
- Do not declare resolved on a green dashboard alone; prove the user path works.
- Do not skip the postmortem because the fix was obvious — obvious fixes hide systemic causes.
- No blame, no heroics narrative; luck is named as luck.
