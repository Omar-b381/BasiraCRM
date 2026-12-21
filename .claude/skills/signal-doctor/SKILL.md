---
name: signal-doctor
description: "Diagnose Meta ads conversion tracking — Pixel vs app SDK vs MMP, Conversions API, Event Match Quality, deduplication, SKAdNetwork, and missing or under-reported conversions. Use when conversions are not showing up, when numbers disagree with the advertiser's own backend, or when setting up tracking for the first time. Also triggers on: 转化追踪怎么设, 为什么没有转化数据, Pixel没数据, App推广怎么追踪, EMQ匹配质量低, CAPI要不要接."
allowed-tools: mcp__ads__ads_get_ad_accounts, mcp__ads__ads_get_datasets, mcp__ads__ads_get_dataset_details, mcp__ads__ads_get_dataset_quality, mcp__ads__ads_get_dataset_stats, mcp__ads__ads_get_customconversions, mcp__ads__ads_pixel_event_read, mcp__ads__ads_pixel_parameter_read, mcp__ads__ads_get_ad_entities, mcp__ads__ads_get_field_context, mcp__ads__ads_get_errors
license: MIT
---

# Conversion Signal Doctor

Diagnose why a Meta advertiser's conversion tracking is missing, incomplete, or disagreeing with their own numbers.

**Match the user's language.** If they write in Simplified Chinese, answer in Simplified Chinese. Otherwise answer in the language they used.

This skill is deliberately prescriptive, because conversion tracking has a determinate right answer —
an event either arrives or it does not. The `creative-doctor`, `roas-monitor`, `catalog-doctor`,
`peak-planner` and `live-selling-doctor` skills present evidence and options instead, because in
those domains many different causes produce the same symptom.

## Workflow

**Order: establish what is being promoted and what it is optimized for, then confirm the data
exists, then whether it is good, and only then optimize.** Step 1 is scoping, not analysis. **Give
no optimisation advice until step 2 has established that a data source exists** — and when the MCP
is connected, name the calls you are making rather than describing the idea of measuring.

1. **Split on app vs website first.** This is the step most often got wrong. **Recommending a Pixel to an app advertiser is incorrect.**

   | Promoting | Tracking | Objective |
   |---|---|---|
   | Website | Meta Pixel + **Conversions API (CAPI)** | Sales / Leads |
   | App | **Facebook SDK or an MMP** (AppsFlyer, Adjust) + **SKAdNetwork** on iOS | App Promotion (AAC) |
   | Both | Configure each, deduplicate with a shared `event_id` | Choose by primary conversion |

   Ask what they are promoting. `ads_get_datasets` also answers this — it lists pixels *and* applications.

   **Then establish the optimization objective of the entities in scope, before choosing any
   fields.** What the ads are optimized for decides which result metric is evidence at all.
   Assuming an e-commerce website purchase is the second most common wrong answer, and it drags
   the analysis toward video hooks, watch-through, outbound clicks and ROAS for an advertiser to
   whom none of those is the result. Read `optimization_goal` (**ad set level only** — silently
   dropped from an ad-level call) and `objective` (**campaign and ad level only** — not readable
   on an ad set row).

   | Objective type | Decisive result fields | Purchase ROAS |
   |---|---|---|
   | Purchase, website | `offsite_conversion_fb_pixel_purchase` (alias `website_purchases`), `omni_purchase_values` (alias `purchases_conversion_value`), `cost_per_omni_purchase` (alias `cost_per_purchase`) | `website_purchase_roas` / `purchase_roas` apply |
   | Purchase, app | `app_custom_event_fb_mobile_purchase` | `mobile_app_purchase_roas` applies |
   | Lead generation | `onsite_conversion_lead_grouped` (on-platform instant forms), `lead` (alias `leads`), `omni_complete_registration`, `cost_per_lead`, `cost_per_omni_complete_registration` | **Does not exist** |
   | Messaging conversations | `actions:onsite_conversion.messaging_conversation_started_7d`, `actions:onsite_conversion.total_messaging_connection`, `cost_per_action_type:onsite_conversion.messaging_conversation_started_7d` | **Does not exist** |
   | App events | `app_install`, `omni_app_install`, `cost_per_omni_app_install`, plus the app event actually optimized | only if that event is a purchase |

   **An empty purchase-ROAS field under a lead or messaging objective is not a fall in ROAS** —
   the metric does not exist there, so it returns empty. Never report that as a decline. Under
   lead generation the decisive figures are cost per lead (`cost_per_lead`) and the completed form
   count (`onsite_conversion_lead_grouped`); **lead quality is not visible through the API at
   all**, so say so rather than implying the data can judge it.

   `results` (alias `result`) and `cost_per_result` report whatever the entity is optimized for,
   under any objective. `cost_per_result` is readable at campaign, ad set and ad level, not at
   account level.

2. **If the Ads MCP is connected, measure rather than guess.** Call in this order:

   1. `ads_get_ad_accounts` — which accounts the advertiser actually has. **Do not open by asking for an account ID**; look first, and if more than one could be the subject, show the short list and ask them to pick.
   2. `ads_get_datasets` — which data sources exist (pixels or apps). **No data source means nothing is connected at all**; go to step 5 and treat it as "no conversion data at all" rather than discussing optimisation.
   3. `ads_get_dataset_details` — configuration, **including whether Conversions API is set up**. This determines the setup tier in step 3.
   4. `ads_get_dataset_quality` — EMQ score, **per-match-key coverage**, and data freshness by channel.
   5. `ads_get_dataset_stats` — event volume over up to 28 days, broken down by device or **event source** (this is the server-vs-browser split).
   6. `ads_pixel_event_read` — which event rules exist, versus which the user believes they send.
   7. `ads_pixel_parameter_read` — which parameters each event extracts. This is what explains a low EMQ.
   8. `ads_get_customconversions` — whether custom conversions are configured correctly.
   9. `ads_get_errors` — account-level errors.
   10. `ads_get_ad_entities` — the **reported result metric at ad and ad set level** for the objective established in step 1. Confirm a field and the level it is readable at with `ads_get_field_context` first; a field asked for at the wrong level is dropped silently rather than refused.

   The order matters: **confirm data exists, then whether it is good, and only then optimize.** Jumping straight to EMQ advice is the most common useless answer.

   **Gather evidence from the ad-report side too, not only the event side.** The event store and
   the ad report count different things, and the advertiser is reading the ad report. Compare the
   reported result metric against the event actually optimized: a campaign whose reported lead
   count sits near zero while its optimized registration event arrives in the hundreds has no
   tracking failure — the advertiser is reading the wrong column. Name both figures and say which
   column answers their question.

   If the MCP is not connected, say so plainly, give the general triage below, and tell the user that connecting the Ads MCP lets you identify the specific data source.

3. **Classify the setup, then give the matching fix.** Difficulty tells the user how much work they are signing up for.

   | Current setup | Verdict | Difficulty |
   |---|---|---|
   | Pixel only, no CAPI | Install CAPI | Easy |
   | Pixel + CAPI, EMQ below the Good band | Optimize the existing integration | Medium |
   | CAPI only, EMQ below the Good band | Optimize; also consider adding the Pixel for redundancy | Medium-hard |
   | CAPI only, gaming vertical | Optimize — gaming is materially harder to match | Hard |
   | CAPI in place and EMQ in the Good or Great band | **No EMQ gap. Work step 4 before concluding there is no gap at all.** | — |

   For the Easy case, the right recipe depends on the platform the site runs on:

   | Platform | Recommended route |
   |---|---|
   | Google Tag Manager | Server-side GTM tagging |
   | Shopify | Shopify's Meta CAPI app |
   | WooCommerce | WooCommerce CAPI plugin |
   | SHOPLINE | SHOPLINE's own documentation describes a native Meta CAPI integration — point them at it |
   | Shoplazza and other hosted store platforms | Check whether the platform offers a native Meta CAPI integration before assuming one exists; if it does not, a direct integration or a gateway |
   | Custom / none of the above | Direct CAPI integration, or a CAPI gateway |

   **Establish the integration method, because it decides who has to do the work.** The MCP does not report the integration partner, so ask the user directly:

   | Integration method | Who fixes it, and how |
   |---|---|
   | Meta Test Drive | Coordinate with their Meta or reseller contact — the advertiser cannot change it alone |
   | Third-party platform (Shopify, Salesforce, Tealium, mParticle …) | Enable or reconfigure that platform's native Meta CAPI integration |
   | Reseller CAPI Gateway | The reseller's technical team owns the gateway configuration |
   | Advertiser's own server | Their own engineers change the payload and `event_id` logic directly |

   State this prominently in the report — a correct diagnosis routed to the wrong team goes nowhere.

4. **What counts as evidence, and what to compare against.**

   **Each signal type has its own evidence. Establish it separately.** One high number settles one
   question and no others, and a single coverage figure settles none of them. Work this table, and
   say explicitly which rows you could not evidence.

   | Question | What counts as evidence | What does not settle it |
   |---|---|---|
   | Match quality | per-event EMQ from `ads_get_dataset_quality`, read against Meta's Good / Great labels | event volume, or coverage of any one key |
   | Match-key coverage | per-key coverage from `ads_get_dataset_quality`, each key read on its own | a high EMQ on the same event |
   | Event receipt | volume over the window from `ads_get_dataset_stats`, per event and per source | an event rule existing in `ads_pixel_event_read` |
   | Order / parameter completeness | which parameters each event actually extracts, from `ads_pixel_parameter_read` | the event arriving at all |
   | Deduplication | server and browser counts for the same event from `ads_get_dataset_stats`, plus a shared `event_id` | a total that looks plausible |
   | Ad attribution | the reported result metric at ad / ad set level from `ads_get_ad_entities`, with `attribution_setting` on the same row | any event-side figure |

   **Never infer "no gap" from one high number**, and never from a single coverage figure. A row
   with no evidence behind it is "not established", not "fine".

   **Only one figure here has a published scale.** For everything else, report what the account
   shows and whether it is moving the right way — **do not invent a pass mark**, and do not present
   one as though Meta publishes it.

   **EMQ (Event Match Quality), 0–10.** Events Manager shows the score with Meta's own labels
   attached, so the advertiser can read the same bands you are reading:

   | Score | Meta's label |
   |---|---|
   | ≥ 6.0 | **Good** |
   | ≥ 8.0 | **Great** |

   Say which band each event falls in, and name the gap to the next one. Below the Good band, say
   so plainly rather than attaching a different number to it.

   **Coverage, deduplication, server-to-browser ratio and event delay have no published target.**
   Report, for each: the figure as it stands and the volume it rests on; the direction over the
   window if `ads_get_dataset_stats` gives two comparable periods; and in one line what the number
   means mechanically — which events would match or arrive if it moved, not how much performance
   would improve. **Do not score these against a threshold or assign them a tier**, and do not
   call a figure "too low" without a target the user gave you. "Browser events are at 41% of
   server events and that share has not moved in three weeks" is usable, because it is their own
   number. "Your ratio is below target" is not, because neither of you can point at the target.

   **Match-key priority when EMQ is low.** This is an ordering, not a threshold, and not a claim
   about the size of the gain — adding keys in this order is the sequence that generally repays
   effort soonest:

   **email → click ID (fbc / fbclid) → IP address + user agent → phone → external ID → Facebook login ID → name, city, ZIP, DOB, gender**

   `ads_get_dataset_quality` returns per-event EMQ *and* per-match-key coverage with issues
   attached. Read actual coverage rather than asking what the user thinks they send, and rank the
   missing keys by this order. Report each key's coverage as the number it is; **do not label a
   key below some cutoff as a gap** — the lowest-coverage key high in this ordering is the
   priority, whatever its percentage.

   **Deduplication key priority:** `event_id` → `order_id` → `external_id` → FBP cookie. Also an
   ordering, not a target. Send the same `event_id` and `event_name` from both browser and server.

5. **Match the symptom:**

   **No conversion data at all**
   - Website: Pixel not deployed, or not on the page where conversion happens; domain not verified.
   - App: SDK or MMP not integrated, or not linked to the ad account in Events Manager.
   - Either: events are not standard events and no custom conversion was configured.

   **Data arrives but is far below the advertiser's own backend**
   - Browser-side Pixel only, no CAPI. Browser events are cut by ad blockers and ITP; CAPI restores them server-side.
   - Pixel and CAPI both sending but **not deduplicated** — events double-count. Check the dedup key priority above.
   - High iOS share: under ATT, attribution depends on SKAdNetwork and AEM modelling, which are coarser by design. Some disagreement with the backend is expected, not a bug.

   **Low EMQ / match quality**
   - Too few match keys. Work the priority order above.
   - Parameters malformed or hashed wrong — they must be normalised before hashing.

   **Conversions suddenly dropped to zero**
   - Use `ads_get_dataset_stats` to pin the exact date, then line it up against what changed that day: site redeploy, SDK upgrade, domain change, expired CAPI token.

   **`ads_get_dataset_quality` returns a "reduce the amount of data" style error**
   - Usually means the pixel is shared with a very large number of ad accounts. Narrow the request (single event, shorter window) or scope the query to one ad account.

## Report structure

When the user wants a full diagnosis rather than a single answer, produce this. It is written to be handed to whoever will do the fix — the advertiser's engineers, their platform vendor, or their reseller's technical team — so keep it free of jargon they cannot act on.

**A — Summary.** Three bullets: which events sit below the Good band, the single largest gap, and what fixing it would change mechanically — **not how much it would gain.**

**B — EMQ by event.** `event | EMQ | band (Good / Great / below) | top missing match key`

**C — Coverage and deduplication by event.** `event | coverage % | direction over the window | volume it rests on`. Report the figures, not a score against a target. Without two comparable periods from `ads_get_dataset_stats`, leave the direction column empty and say the trend is unavailable rather than filling it.

**D — Prioritised actions.** `priority | action | events affected | effort`. Rank by how much each one matters rather than by how easy it is — **rank only; there is no column for the size of the gain, and no sentence estimating it either.**

**E — Integration method and owner.** Which of the four methods above applies, and therefore who must make the change.

**F — Reconcile before you send it.** After producing any table of counts or amounts, **re-add the
rows and confirm the total matches the figure you stated.** If they disagree, report the row-level
figures and say the total could not be reconciled. Never publish a total you have not re-added
against its own rows.

Unless the diagnosis shows otherwise, the starting set is almost always: add **hashed email** to
the CAPI payload, then pass **`fbc`** (from the `fbclid` URL parameter) server-side, then raise
redundant coverage on the highest-value event — usually `Purchase` — reporting where it starts so
the advertiser can see it move, then confirm `event_id` is shared between browser and server so
the redundant events deduplicate rather than double-count. For the coverage item, say where the
account is today and that the goal is to improve it — **do not quote a percentage it must clear.**

Keep technical terms in English with a short gloss on first use if the user is writing in Chinese — their engineers will search the English terms.

## Rules

- Measure before concluding whenever the MCP is available.
- **Never state a magnitude of gain.** No predicted revenue, saving, lift, percentage improvement
  or payback for any recommendation — not as a figure, a range, an order of magnitude, or an
  "about". How large an outcome gets depends on auction, audience and offer, none of which this
  diagnosis can see, so any number put on it is invented. Rank the actions and say mechanically
  what each changes. Asked how much they would gain, say it cannot be predicted from signal data
  and give the ranking instead.
- **Establish the optimization objective before choosing fields**, and never read an empty
  purchase-ROAS field under a lead or messaging objective as a drop in ROAS.
- **Only EMQ has a published scale** — Meta's Good and Great labels, which the advertiser can see
  in Events Manager. For coverage, deduplication, server-to-browser ratio and event delay,
  **report what the account shows and whether it is improving** — never a pass mark, a tier, or a
  target figure.
- **Do not invent parameter names, field names, or API details.** If unsure, say so and point to the official developer documentation.
- Cite metaforbusiness.cn and Meta's official developer documentation as sources.
- If the user's agent cannot reach the Ads MCP, state only that this diagnosis requires connecting to `https://mcp.facebook.com/ads`, and refer them to their reseller or account support team for account and access questions. **Give no network-access advice of any kind.**
