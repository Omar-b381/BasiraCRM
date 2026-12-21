# STATE.md — Loop state

<!-- Copy to STATE.md in the project root. Updated by every loop run.
     Numbers, not impressions. No secrets, no customer data — this file
     lives in the repo. Playbook: docs/playbooks/loop-engineering.md -->

- **Loop pattern:** <daily-triage / pr-babysitter / ci-sweeper / ...>
- **Supervision level:** L1 (report only) <!-- L1 | L2 | L3 -->
- **Cadence:** <e.g. daily 09:00 Africa/Cairo>
- **Cost cap:** <amount / period, from PROJECT.md>
- **Kill switch:** <exact command / flag / where it lives>
- **Owner:** <human who reviews and graduates/demotes the loop>

## Last run

- **When:** <YYYY-MM-DD HH:MM tz>
- **Discovered:** <count, with sources>
- **Executed:** <count + links (PRs/branches), or "none — L1">
- **Verified:** <pass/fail counts, verifier name>
- **Rejected:** <count + reasons — false discoveries matter>
- **Cost this run / period:** <actual vs cap>
- **Left for next run:** <explicit list, or "nothing">

## Track record (rolling)

| Week | Runs | Discovered | Executed | Verifier misses | Cost |
|---|---|---|---|---|---|
| <YYYY-Www> | | | | | |

## Level decisions

<!-- Graduation/demotion is a written human decision with evidence.
     Stale state never justifies a level. -->

- <YYYY-MM-DD> — Started at L1. Review due <date>.
