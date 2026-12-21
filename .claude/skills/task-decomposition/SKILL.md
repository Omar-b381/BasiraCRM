---
name: task-decomposition
description: Use when turning an approved plan or spec into work items or delegating to subagents - decides what deserves its own task, owner, and dependency. Prevents over-splitting.
---
# Task decomposition

Principle (informed by the planning guidance in paperclipai/paperclip): small, cohesive work stays with ONE owner end-to-end. A plan's steps, files, and phases do not each need a task.

Create a separate task/delegate ONLY at a real boundary:
1. different owner or permission needed (e.g. DB migration needs `db-engineer`, billing needs `billing`)
2. independent output that can run in parallel
3. a true prerequisite for other work
4. independent review (reviewer/security/qa never review their own output)
5. substantial follow-up needing its own lifecycle

Rules
- Declare dependencies explicitly ("T3 blocked by T1"); nesting or prose order does not enforce anything. Independent tasks start now; dependent tasks wait.
- Give every delegate: goal, context links (spec/ADR paths, not pasted walls), exact deliverable, files it may touch, and the verification command to run.
- Reviewers record their verdict (including an adverse one) in their own report, self-contained, addressed to the owner who must act.
- Decomposition never creates or skips an approval gate: AGENTS.md human gates still apply.
- Before delegating, check which agents exist in `.claude/agents/` and pick by role, not by habit.
