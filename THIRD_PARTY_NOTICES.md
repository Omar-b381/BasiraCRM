# Third-party notices

This kit vendors and adapts open-source agent skills. Each keeps its original license (full texts in `THIRD_PARTY/licenses/`; `antislop-ui` also keeps its own `LICENSE-web-quality-skills` inside its folder).

| Project | License | Pinned commit | What is included | Changes made |
|---|---|---|---|---|
| [obra/superpowers](https://github.com/obra/superpowers) © Jesse Vincent | MIT | 522986dabe61 | 15 skills in `.claude/skills/` (brainstorming, TDD, systematic-debugging, verification-before-completion, writing-plans, executing-plans, subagent-driven-development, requesting/receiving-code-review, git worktrees, finishing-a-development-branch, parallel agents, writing-skills, using-superpowers, diagnosing-superpowers) | Plugin namespace prefix `superpowers:` removed from cross-references so they resolve as project skills |
| [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) © 2026 Miqdad Badjuber | MIT | 37bbd153a9b4 | 7 skills: `antislop`, `-code`, `-copywriting`, `-human`, `-layoutmobile`, `-pixel`, `-ui` | none |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) © 2025-2026 Cloudflare, Inc. | MIT | ff8913ca9000 | `security-audit` skill with workflows, attack-class references and helper scripts | `*.test.cjs` files and `examples/` folders removed to reduce size |
| [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) © 2026 Thientan Soparat | MIT | d0ee2fa38ede | Six accessibility/i18n reference documents under `.claude/skills/ux-a11y-rtl/references/` | Wrapped by our own `SKILL.md` (the Arabic-first checklist is original). The full kit with its 52 gates is NOT included; see `docs/SKILLS.md` (optional add-ons) |
| [paperclipai/paperclip](https://github.com/paperclipai/paperclip) © 2025 Paperclip AI | MIT | 580053082684 | `para-memory-files` skill | none |
| [anthropics/skills](https://github.com/anthropics/skills) © Anthropic | Apache-2.0 | c82f95bc9d46 | 8 skills: `frontend-design`, `webapp-testing`, `mcp-builder`, `skill-creator`, `docx`, `pdf`, `pptx`, `xlsx` (each keeps its own `LICENSE.txt`) | none |
| [mattpocock/skills](https://github.com/mattpocock/skills) © 2026 Matt Pocock | MIT | 6634aff3416b | 9 skills: `grill-with-docs`, `grill-me`, `domain-modeling`, `codebase-design`, `improve-codebase-architecture`, `prototype`, `triage`, `handoff`, `writing-for-agents` | none |
| [revfactory/harness](https://github.com/revfactory/harness) | Apache-2.0 | 3d02ed34bc0b | 2 skills: `harness`, `harness-evolve` (upstream `evolve`, renamed per upstream install guidance) | skill name `evolve` renamed to `harness-evolve` |
| [meta/agentic-tools](https://github.com/meta/agentic-tools) © Meta Platforms, Inc. | MIT | d69127104456 | 9 skills: `app-setup`, `whatsapp-business-integration`, `webhook-setup`, `debug-webhooks`, `app-review-prep`, `compliance-check`, `debug-access-token` (with its token-probe script), `api-health`, `signal-doctor` | none |
| paperclipai/paperclip (planning guidance) | MIT | 580053082684 | Not copied. `task-decomposition` is original text informed by its plan-to-task guidance | n/a |

Referenced but **not** included (install separately, see `docs/SKILLS.md`): [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0), the full XIAS kit, [andrewyng/openworker](https://github.com/andrewyng/openworker) (MIT), and the Paperclip platform.

Upstream projects release updates often. The pinned commits above are the versions this kit was built from; review upstream changes before updating.
