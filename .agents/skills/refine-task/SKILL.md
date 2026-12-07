---
name: refine-task
description: "Refine an existing task in TASKS.md by cross-checking its scope against the current code. Use when: '/refine-task <n>', 'refine/update the task', or when the code changed and the task description became outdated. Updates Scope + Acceptance criteria based on the real files."
argument-hint: "task number or title (e.g., 3 or 'Correct professional title')"
user-invocable: true
---

# Refine Task — TASKS.md

Rewrites a task in `TASKS.md` at the repository root so its `Scope` and `Acceptance criteria` match the **current** code. The file is the **only** task tracker for this project.

## When to Use
- Before executing a task, to make sure the scope still matches the code.
- When the task sat idle and the code evolved underneath it.

## Procedure
1. **Fetch the task.** Read `TASKS.md` and locate the block by number or title. Note its checkbox state, title, current Scope, and Acceptance criteria.
2. **Read the current code.** Open the files named in the Scope plus anything they import or render. Understand how it works NOW, not what the task assumes.
3. **Re-derive the scope from the code.** Don't trust the old list. For each step decide what is needed now and record the concrete file path(s) plus an action: **edit** (change existing), **check** (verify, no change expected), **create** (new file), or **delete** (remove dead/obsolete code).
4. **Diagnose divergences** between the task and reality:
   - Files renamed or moved.
   - Steps already done or no longer making sense.
   - Acceptance criteria that became inaccurate.
5. **Ask the user** if anything is unclear. Don't invent behavior; use the question tool.
6. **Rewrite the task block in place**, keeping the canonical format and the title/checkbox:
   - `Scope:` with re-derived steps and real paths.
   - `Acceptance criteria:` with testable outcomes (including edge cases; both `src/i18n/en.json` and `src/i18n/pt-BR.json` for text changes).
   - Remove stale `Execution notes` / `Pending validation` bullets that no longer apply.
7. **Report** what was outdated and what was fixed. If the task is now impossible or invalid, ask the user before deleting it from `TASKS.md`.

## Quality
- Never invent behavior — every scope step must correspond to something verifiable in the code.
- Scope items carry real file paths and an action (edit / check / create / delete).
- Acceptance criteria stay testable and specific.
- If unsure about a point, ask before saving.
