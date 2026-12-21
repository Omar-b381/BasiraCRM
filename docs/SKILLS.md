# Skills map

## Included (`.claude/skills/`)
| Group | Skills | Who uses them | Source |
|---|---|---|---|
| Process | brainstorming, writing-plans, executing-plans, subagent-driven-development, dispatching-parallel-agents, using-git-worktrees, finishing-a-development-branch, task-decomposition | product, architect, developer, lead session | superpowers (+ own) |
| Quality | test-driven-development, systematic-debugging, verification-before-completion, requesting-code-review, receiving-code-review | developer, qa, reviewer | superpowers |
| Security | security-audit (diff review, unit review, attack classes, data isolation, supply chain, web/auth, protocols) | security, db-engineer, billing, devops | Cloudflare |
| UI craft | antislop, antislop-ui, -layoutmobile, -pixel, -copywriting, -human, -code | ux, docs, developer | anti-slop |
| UI access & RTL | ux-a11y-rtl (WCAG 2.2, ARIA, i18n/RTL, Arabic-first checklist) | ux | XIAS refs + own |
| Memory | para-memory-files | sre, lead session | Paperclip |
| Meta | writing-skills, using-superpowers, diagnosing-superpowers | maintainers | superpowers |
| Design craft | frontend-design (production-grade UI direction, complements `docs/playbooks/design-anti-ai.md`) | ux, developer | Anthropic |
| Web testing | webapp-testing (Playwright: local apps, screenshots, browser logs) | qa, developer | Anthropic |
| Integrations | mcp-builder (build MCP servers, Python/TypeScript) | developer, architect | Anthropic |
| Skill craft | skill-creator (create, evaluate, and improve skills with benchmarks) | maintainers | Anthropic |
| Documents | docx, pdf, pptx, xlsx (create/edit Office and PDF files; invoices, reports, decks, sheets) | docs, data-analyst, billing | Anthropic |
| Interrogation | grill-with-docs, grill-me (relentless pre-build questioning until the idea holds) | product, architect, lead session | Matt Pocock |
| Domain & architecture | domain-modeling (glossary/ADR formats), codebase-design, improve-codebase-architecture (deep modules) | architect, db-engineer, tech-debt | Matt Pocock |
| Delivery craft | prototype, triage, handoff, writing-for-agents | developer, sre, docs, maintainers | Matt Pocock |
| Team design | harness, harness-evolve (design domain agent teams: 6 architecture patterns, execution modes, model-tier policy, A/B verification, evolve retrospectives) | architect, product, maintainers | Harness |
| Meta platform | app-setup, whatsapp-business-integration, webhook-setup, debug-webhooks, app-review-prep, compliance-check, debug-access-token, api-health, signal-doctor (official Meta skills; run through Meta MCP servers — devtools, WhatsApp Business Tools, Ads — after OAuth connect; without the MCP connection they are guidance only) | developer, devops, sre | Meta agentic-tools |

## Optional heavy add-ons (installed separately, kept up to date by their authors)
Install them yourself, deliberately, after checking the current version and license upstream. Nothing here is auto-installed.
- **Impeccable** (Apache-2.0): design commands (critique, audit, harden, polish...) for the UI side. `npx impeccable install` from the project root.
- **UX/UI Agent Skills (XIAS)**: 52 objective gates, 34 of which open a real browser (contrast, axe, keyboard, target size). `npx ux-ui-agent-skills@3.1.1 init`. Without it, our `ux-a11y-rtl` works in guidance-only mode: it can tell you what to check but cannot measure.

## Security-audit notes (from the upstream README)
- It reads code and can run commands as you. For code you do not fully trust, run the agent in a disposable container.
- A full audit starts many agents and costs real money: our `/security-audit` command makes the agent tell you the plan and cost first and wait for your go-ahead.
- The dependency check sends public package names/versions out; it must ask first.

## Adding your own skill
Folder `.claude/skills/<name>/SKILL.md` with `name` equal to the folder name and a `description` that starts with "Use when...". Use the `writing-skills` skill to write and test it.
