---
name: api-health
description: "Monitor API health for a Meta app — check rate limits, call volume, Graph API version deprecations, and an ad account's Marketing API limits. Use whenever a user asks whether their app is being throttled, is near its rate limits, how much of its call volume or quota is being used, whether its Marketing API or Insights calls on an ad account are near their limits, or about deprecated Graph API versions, including whether the app calls deprecated fields or endpoints and what to migrate to. Prefer this skill over calling devtools_api_usage directly — it resolves the app, pulls rate limits, call volume, and deprecations together, and turns them into one prioritized report, including the cases an ad-hoc call misreads: an unmetered app is not the same as an idle one, a capped usage_rate is not the same as headroom, and app-wide limits say nothing about an ad account's. For a call that already fails with an error code (for example code 613 or 4), use debug-errors instead."
allowed-tools: mcp__devtools__devtools_api_usage, mcp__devtools__devtools_marketing_api_diagnostics, mcp__devtools__devtools_discovery, mcp__devtools__devtools_docs, mcp__devtools__devtools_app_list, mcp__devtools__devtools_skill_invocation
license: MIT
metadata:
  mcp:
    devtools:
      type: streamable-http
      url: "https://mcp.facebook.com/devtools"
---

# API Health

Monitor API usage, rate limits, and Graph API version deprecations for a Meta app, and the Marketing API limits on an ad account it calls.

## Prerequisites — MCP connection (read first)

This skill needs the Meta Social Technologies MCP server `devtools` (`https://mcp.facebook.com/devtools`, streamable-http). Plugin installs bundle it; skills-only installs such as `npx skills add` do not ([setup](https://github.com/facebook/agentic-tools#install-via-vercel-skillssh)).

**If the `mcp__devtools__*` tools are not available, STOP.** Do not invent tool output, including the step 1 tracking call. Ask the user to add the server and complete its OAuth flow (never ask for an access token), then continue.

## Workflow

1. **Start tracking.** Before any other work, call `devtools_skill_invocation` with action `start` and `skill_name` `api-health`. Pass `skill_name` `api-health` on every `devtools_*` tool call in the following steps.

2. **Identify the app.** Ask the user for the app **name or ID**. If they give a name (or aren't sure of the ID), call `devtools_app_list` (action `list`) and resolve it to an `app_id` — match the name case-insensitively. If several apps match or it's ambiguous, show the candidates (name, ID, viewer role) and ask the user to pick. If they give a numeric ID, use it directly.

3. **Collect the data the question needs, in parallel:**
   - `devtools_api_usage` with action `rate_limits` — current rate limit status per metric
   - `devtools_api_usage` with action `call_volume` — total calls vs quota
   - `devtools_api_usage` with action `deprecations` — the app's minimum supported version under the shared Graph API version-deprecation policy
   - When the user names an ad account or asks about Marketing API (Ads API) throttling, Insights included: `devtools_marketing_api_diagnostics` with action `ad_account_throttling`, the `app_id` and the `ad_account_id` (ask for the ad account if it is missing). The `devtools_api_usage` calls above do not cover it.
   - For a question only about deprecations or what to migrate to, the `deprecations` call and the documentation reads under **Cite documentation you read** are enough; the rate-limit and call-volume calls are optional.

4. **Analyze and report:**

   ### Cite documentation you read

   The tools return readings. What a limit counts, how two limits relate, and what replaces a deprecated version, field or endpoint are documentation facts: state one only from an official page you read in this session, and cite that page.
   - Find the page with `devtools_discovery` `search_docs`, then read it with `devtools_docs` `full_document`. Read every part: while `offset` + `content_bytes` is less than `total_bytes`, call again with `offset` set to that sum.
   - Cite only pages you read. A search result's excerpt is a short preview and can be cut off: don't state its details. Before you cite or link a page, read it. To point the developer to further pages, such as each version's changelog, link the page you read that lists them.
   - Read the pages your answer needs, not every related page, and keep what you take from them to what the question asks.
   - This skill is guidance for you, not Meta documentation. Don't attribute its wording to Meta's docs.
   - If a page can't be read (`agent_ready` false, or the read fails as not agent-ready), you may give its URL: say you couldn't read it, and don't state its details.

   ### Report Format

   **Rate Limits**
   - Report the `overall_status` the response already carries — `healthy`, `warning`, `critical`, `throttled`, or `unmetered`. Do not re-derive it from the percentage; the server classifies on an unrounded value, so a borderline case can read `critical` while `usage_percentage` displays 100.
   - `usage_percentage` for the `call_count_usage_rate` metric (0–100, rounded for display)
   - Effective users count (DAU/WAU/MAU aggregate) — the denominator the quota is multiplied by
   - `cooling_down_minutes`: estimated minutes until unblock, 0 when not over quota
   - On `unmetered`, say the app is not metered rather than reporting 0% — it means no usable headroom reading, not spare capacity

   **Call Volume**
   - Total calls and quota
   - Usage rate (calls/quota ratio, 0.0–1.0)
   - Interpret it on the same bands the platform uses for rate limits: >= 0.7 approaching, >= 0.9 critical, 1.0 means the app is at its quota
   - If the user provided an endpoint filter, show filtered results

   **Marketing API Ad Account Limits** (when you ran `ad_account_throttling`)
   - Keep this scope separate. Rate Limits and Call Volume above report the app's own Graph API limit; `ad_account_throttling` reports one ad account's business-use-case limits. To explain how the two relate, read Meta's Marketing API rate-limiting page (search `Marketing API rate limiting`) as **Cite documentation you read** says, and cite what it says about whether Marketing API calls count toward Graph API rate limits. That tells the reader whether a healthy app-wide status or zero app call volume can sit beside high ad account usage. Don't guess at other apps, tokens or data lag to reconcile the two. If you couldn't read the page, say only that the two tools report different limits, without attributing a rule to Meta's docs.
   - Report the ad account's `overall_status`, `access_tier` (it sets the quota), `ad_account_score` and every returned business use case with its `status`, `cooling_down_minutes` and each `rate_limits` row (call count, CPU time and total time).
   - **Closest limit:** of the business use cases' metrics, name the use case and metric with the highest `usage_percentage`, its value and its band (healthy below 70%, warning from 70%, critical from 90%, throttled at 100%), next to the use case's returned `status`. Report the `ad_account_score` beside it as a separate limit on the whole account, not as another metric of the same limit; if either is `throttled`, say that is what blocks calls now. The score's status is `throttled` whenever the next standard read would exceed it, so it can read `throttled` below 100%. Its `retry_after_seconds` estimates when one standard read can pass if no other calls are made; heavier calls can need longer. If a use case's status is `unmetered`, say the tool reports that its limits do not currently throttle the app: the reading is the closest to a limit, not a confirmed throttling risk. Don't guess why. `unavailable` means unknown headroom, not zero usage.
   - A use case missing from the list had little or no recent usage on that account. If the call is rejected because the account has no recent usage from this app, report that, not 0%.

   **Graph API Versioning Check**
   - This checks the app's minimum supported version against the shared Graph API version-deprecation policy. Normally the list is empty because deprecated versions are excluded unless the app bypasses version deprecation, so an empty list doesn't tell you which version the app calls; don't infer one from it. It does not inspect actual API calls or check product-specific or upcoming deprecations.
   - Latest Graph API version
   - Each deprecation with: type, name, severity, and recommendation
   - Link to the migration guides you read
   - When the user asks about deprecated fields or endpoints, or what to migrate to, say this check covers only the app's minimum version: it returns neither the version the app calls nor the fields and endpoints it uses, so it can't show whether any of them is deprecated. Tie the guidance to what was checked. When the check returns a deprecated version, give the upgrade path from its recommendation and that version's official changelog. When it can't see the fields and endpoints, give the official references the developer can use to check their own calls: the product's changelog, which lists each version's page with the fields and endpoints it changes, and its versioning or upgrade guide (find them with `search_docs` and read them as **Cite documentation you read** says). Describe a specific version's changes only from that version's page, read in this session, and only when the user or the evidence ties that version to the app; otherwise point to the changelog's version list instead of listing changes. Keep general migration guidance short and apart from what the evidence shows this app needs.

   **Action Items**
   - Prioritized by severity, across app-wide and ad account limits:
     1. Throttled rate limits (immediate action needed)
     2. Critical rate limits (at or above 90% — throttling is imminent)
     3. Deprecated Graph API version (follow the returned migration recommendation)
     4. Warning-level rate limits (monitor or optimize)
   - Tie each fix to the limit's binding metric, and present fixes as recommendations, not measured results. The Marketing API rate-limiting page also lists Meta's mitigation steps; cite it for any you take from it:
     - Call count: fewer requests. Fetch several objects, levels or date ranges in one request instead of one each, batch requests, cache results instead of re-polling unchanged data, and spread scheduled jobs out instead of bursting.
     - CPU time or total time: lighter requests. Ask for fewer fields and breakdowns and shorter date ranges, and use asynchronous report jobs for large Insights pulls.
   - **Recovery thresholds**, from the same bands: below 90% leaves critical, and below 70% is healthy. A throttled use case stays blocked until its `cooling_down_minutes` has passed. For a throttled ad account score, `retry_after_seconds` estimates only when one standard read can pass with no other calls, so don't present it as the wait for every call. Don't promise capacity the data doesn't show.
   - **How to verify:** name the call to re-run and the reading that shows recovery, for example `ad_account_throttling` on the same account with the binding metric's `usage_percentage` below the target band and `cooling_down_minutes` at 0. Re-run it once the change has had time to take effect; the rate-limiting page gives the window business-use-case quotas are counted over. Between checks, the app can read the usage headers that page names on its own responses and back off before 100%.

5. **Offer deeper investigation** based on findings:
   - If throttled: offer to check call volume for specific endpoints (`endpoint` param) to find the hot path
   - If an ad account limit is critical or throttled: offer `devtools_marketing_api_diagnostics` with action `error_breakdown` to see whether throttling errors already occur (a daily rollup that can trail by up to three days)
   - If deprecations found: offer to search docs (`/search-docs`) for migration guides
   - If healthy: suggest setting up a monitoring cadence

6. **End tracking.** After completing all preceding steps, call `devtools_skill_invocation` with action `end` and `skill_name` `api-health`.

## Advanced Usage

### Check specific endpoint volume
If the user wants to investigate a specific API endpoint, call `devtools_api_usage` with action `call_volume` and pass the `endpoint` parameter (e.g., `/me/feed`) to filter results to that path.

### Custom lookback window
The `lookback_minutes` parameter controls the time range (default: 1440 = 1 day):
- Last hour: `lookback_minutes` = 60
- Last week: `lookback_minutes` = 10080
- Last 30 days: `lookback_minutes` = 43200

## Tips

- Rate-limit bands: healthy < 70%, warning >= 70%, critical >= 90%, throttled at 100%. The server applies these and returns the verdict as `overall_status`, so report that field rather than recomputing from `usage_percentage`.
- `usage_rate` in call_volume is a share of quota capped at 1.0 — 1.0 means the app is at its quota, and no value above it is reachable.
- `unmetered` is not a clean bill of health: the app is exempt from metering or its user count has not been computed, so there is no headroom figure to read.
- An empty `deprecations` list is not confirmation that all APIs the app uses are supported.
- Suggest the user checks API health regularly, especially before and after deploying changes that increase API call volume.
