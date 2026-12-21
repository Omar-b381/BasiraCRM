---
description: Scan an existing repo and fill PROJECT.md with verified facts only, then show the diff for human approval.
---

# /onboard — Learn this repo before touching it

Input: `$ARGUMENTS` — optional path or focus area (e.g. `/onboard apps/web`). Default: repo root.

Reply to Omar in Arabic by default; code, file contents, and commit messages in English.

**Mandatory first step.** `/onboard` runs immediately after install,
before any other command. No other command or agent work starts until
`PROJECT.md` is filled with verified facts — a blank or placeholder
`PROJECT.md` starves every agent of project context and invalidates
reviews (Brand CRM trial, 2026-12-19: agents ran against an unfilled
`PROJECT.md` and their findings had to be discounted). If any other
command is invoked while `PROJECT.md` still contains `<fill: ...>`
placeholders, it stops and sends Omar here first (see `AGENTS.md`,
Working Agreements).

## Steps

1. **Inventory (read-only).** List top-level structure, manifests (`package.json`, `pyproject.toml`, etc.), lockfiles, CI config, env *example* files (names only — never read secret values), README, and existing `PROJECT.md` / `docs/`.
2. **Detect, don't assume.** Identify stack, package manager, test/build/lint commands from manifests and CI — not from filenames alone. Note monorepo layout and entry points.
3. **Verify by running.** Delegate to the `developer` agent to run the cheapest safe proof commands (install check is NOT safe by default — ask first if it downloads or mutates). Prefer: version prints, `lint --help`-style checks, existing test suite if fast, typecheck. Capture real output verbatim; a command not run is "unverified", never "passing".
4. **Map the SaaS surface.** Note auth, tenancy model (how tenant isolation is enforced), billing provider and plan/entitlement source of truth, database + migration tool, background jobs, and deploy target — each only if found in code/config, with file paths as evidence.
5. **Draft PROJECT.md.** Fill only verified facts, each with its evidence (file path or command output). Anything unknown becomes `TODO(omar): <question>` — never invent prices, plans, URLs, or architecture. Preserve any existing human-written sections.
6. **STOP — human gate.** Show the full diff of `PROJECT.md` (and any other file you propose) and wait for Omar's approval before writing. No other files are created or changed in this command.

## Output contract

- Proposed `PROJECT.md` diff, shown before applying.
- Verification log: each command run + real output (trimmed, exit code kept).
- Unknowns list: every `TODO(omar)` as a short question list in Arabic.
- Nothing merged, deployed, installed, or migrated.

## Anti-shortcut notes

- Do not copy README claims into PROJECT.md without checking them against code or a run.
- Do not guess the test command from convention; read it from the manifest/CI, then run it.
- Do not read `.env` values, tokens, or customer data to "understand the project". Variable *names* from example files are enough.
- If the repo contradicts its docs, report the contradiction; do not silently pick one.
