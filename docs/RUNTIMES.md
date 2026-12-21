# Running the agents beyond a single Claude Code session

The kit is built for Claude Code (subagents + slash commands). Two open-source projects solve a different problem: running many agents as an ongoing team. They are **not** bundled and **not tested with this kit**; their role is to host agents, while the roles and rules stay in this kit.

## Google Antigravity (generated format included)
Antigravity reads `AGENTS.md` (the kit constitution, unchanged) and `GEMINI.md` as always-on rules, discovers skills in `.agents/skills/<name>/SKILL.md`, custom agents in `.agents/agents/`, modular rules in `.agents/rules/` (frontmatter `trigger`), and slash workflows in `.agents/workflows/`. The kit generates all of it from the `.claude/` source: `python3 scripts/sync-antigravity.py` (`--check` for drift). Playbooks surface as light model-decision rules pointing at `docs/playbooks/`, so they do not eat the always-on token budget. Arabic guide: `docs/ANTIGRAVITY-AR.md`. Generated and install-tested; first run inside Antigravity itself is the real verification.

## VS Code Copilot (generated format included)
`python3 scripts/sync-copilot.py` generates `.github/agents/*.agent.md`, `.github/prompts/*.prompt.md`, `.github/skills/`, and `.github/muse-instructions.md` from the same `.claude/` source.

## Paperclip (github.com/paperclipai/paperclip, MIT)
Self-hosted control plane that models agents as an org chart with goals, budgets, approvals and a task board; per its README, anything that can receive a heartbeat can be "hired". Needs Node.js 24.11+; follow its official quickstart (docs.paperclip.ing).
Use it when you want: spending limits per agent, approval workflows, audit trail, agents that run on schedules while you are away.
Mapping idea: each file in `.claude/agents/` becomes an agent role (its text is the role prompt); the Human gates in `AGENTS.md` become approval steps.

## OpenWorker / WorkerBots (github.com/andrewyng/openworker, MIT)
Desktop app, harness SDK, and a terminal team CLI (`owteams`): a Lead splits work into tickets, workers run in parallel in separate git checkouts, and a work board shows who does what. Supports many model providers, including local models. Per its README, local agents run commands with your permissions, so use a trusted folder.
Use it when you want a visual board, multi-provider models, or a local-model setup.

## Which should I pick?
- Solo or small team, interactive work: Claude Code with this kit (default).
- Long-running, budgeted, auditable agent team: Paperclip.
- Visual ticket board with mixed/local models: OpenWorker teams.
In all cases keep one source of truth (repo + task board + ADRs), keep reviewer/security independent from authors, and keep the production deploy behind a human.
