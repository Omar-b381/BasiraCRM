---
name: app-review-prep
description: "Prepare a Meta app for App Review and find what blocks it — checks current status, outstanding requirements, granted and rejected privileges, submission history, and compliance blockers. Use before submitting an app for review, or when a user asks whether App Review, missing or rejected permissions, or compliance actions are blocking their app or one of its integrations."
allowed-tools: mcp__devtools__devtools_app_review, mcp__devtools__devtools_app, mcp__devtools__devtools_compliance, mcp__devtools__devtools_app_list, mcp__devtools__devtools_skill_invocation
license: MIT
metadata:
  mcp:
    devtools:
      type: streamable-http
      url: "https://mcp.facebook.com/devtools"
---

# App Review Prep

Check everything needed before submitting a Meta app for App Review, and what is blocking the app or an integration now.

## Prerequisites — MCP connection (read first)

This skill needs the Meta Social Technologies MCP server `devtools` (`https://mcp.facebook.com/devtools`, streamable-http). Plugin installs bundle it; skills-only installs such as `npx skills add` do not ([setup](https://github.com/facebook/agentic-tools#install-via-vercel-skillssh)).

**If the `mcp__devtools__*` tools are not available, STOP.** Do not invent tool output, including the step 1 tracking call. Ask the user to add the server and complete its OAuth flow (never ask for an access token), then continue.

## Workflow

1. **Start tracking.** Before any other work, call `devtools_skill_invocation` with action `start` and `skill_name` `app-review-prep`. Pass `skill_name` `app-review-prep` on every `devtools_*` tool call in the following steps.

2. **Identify the app.** Ask the user for the app **name or ID**. If they give a name (or aren't sure of the ID), call `devtools_app_list` (action `list`) and resolve it to an `app_id` — match the name case-insensitively. If several apps match or it's ambiguous, show the candidates (name, ID, viewer role) and ask the user to pick. If they give a numeric ID, use it directly.

3. **Collect review data in parallel.** Run all calls concurrently:
   - `devtools_app` with action `basic_settings` — app name, category, status for report context
   - `devtools_app_review` with action `status` — current review state
   - `devtools_app_review` with action `requirements` — what's needed for approval
   - `devtools_app_review` with action `privileges` — currently granted permissions/features
   - `devtools_app_review` with action `history` — past submissions and their outcomes
   - `devtools_compliance` with action `status` — compliance blockers that could prevent approval
   - When the user names an integration or the permissions it needs: `devtools_app_review` with action `privileges` and `permission` set to each permission it needs. The plain `privileges` list does not show every permission's access level, so a permission missing from it is unchecked, not missing.

4. **Analyze readiness.** Evaluate:
   - Are all required items complete?
   - Are there compliance violations that would block review?
   - Have previous submissions been rejected? If so, what was the reason?
   - Which permissions/features are already approved vs. still needed?

   Classify every finding against what the user asked about (the app, a submission or an integration), citing the returned field behind it and saying what it blocks:
   - **Confirmed blocker** — a returned value shows it blocks now: `can_submit` false (quote `cannot_submit_reason`), a past-due required action, an open violation, or a permission the integration needs that is rejected or has no access at all.
   - **Conditional** — blocks only if something the tools can't see is true. For example, standard access covers only people with a role on the app, so missing advanced access blocks an integration only if it serves other people's accounts. Name the condition and how to check it, and keep it out of the confirmed list even when the condition seems likely.
   - **Not blocking** — the returned state shows no problem.
   - **Unknown** — not checked, the call failed, or no tool reports it. A missing or failed check is unknown, not clear. Don't claim an absence the tools didn't report (for example, that the app is not restricted); say it wasn't reported.

5. **Produce a readiness report:**

   ### Report Format

   **Current Status**
   - `submission_status` exactly as returned (for example `NO_SUBMISSION`, `CANCELED` or `REJECTED`), with `is_approved`, `is_pending` and `is_canceled`. If it looks inconsistent with the history, report both as returned rather than dropping or reinterpreting either.
   - Last submission date and outcome (if any)

   **Privileges**
   - Approved permissions and features with their access level, rejected ones with their returned reasons (or say none were returned), and the result for each permission checked with `permission`

   **Outstanding Requirements**
   - Each requirement with its completion status
   - Clear description of what's needed to fulfill incomplete items

   **Compliance Blockers**
   - Any violations or required actions that must be resolved before submission, with their returned status and deadline

   **Submission History**
   - Every returned submission with its date, status as returned, and rejection reasons (if any)
   - Pattern analysis if there are repeated rejections

   **Blockers**
   - Confirmed blockers, conditional findings and unknowns, each in its own list with its evidence

   **Readiness Verdict**
   - READY: all requirements met, no confirmed blockers
   - NOT READY: list exactly what needs to be done, in priority order
   - Base the verdict on confirmed blockers only; list conditional findings and unknowns beside it

6. **Suggest next steps** based on the verdict:
   - If NOT READY: specific actions to take, in order. For each confirmed blocker, say how to confirm it cleared: which call to re-run and which field should change (for example `requirements` returning `can_submit` true)
   - For each conditional finding or unknown: what would settle it
   - If READY: guidance on what to expect during the review process
   - If there are compliance issues: suggest `/compliance-check` for remediation

7. **End tracking.** After completing all preceding steps, call `devtools_skill_invocation` with action `end` and `skill_name` `app-review-prep`.

## Tips

- Rejected submissions often cite the same issues. If history shows a pattern, call it out prominently.
- Compliance status is a prerequisite — resolve violations before worrying about other requirements.
- Some requirements need evidence (screenshots, privacy policy URLs, etc.) that can't be checked programmatically. Flag these as "manual verification needed."
