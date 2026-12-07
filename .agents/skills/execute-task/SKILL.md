---
name: execute-task
description: "Execute a task from TASKS.md by actually editing the code. Use when: '/execute-task <n>', 'execute/implement the task'. Reads the task's Scope, implements it in the repository, runs typecheck/build, and leaves it ready for /validate-task."
argument-hint: "task number or title (e.g., 2 or 'Sync site content with the CV')"
user-invocable: true
---

# Execute Task — TASKS.md

Implements a task listed in `TASKS.md` at the repository root, which is the **only** task tracker for this project.

## Task context
- Read `TASKS.md` and locate the task by its number or title.
- The top-level checkbox is the status: **leave it `- [ ]`**. Only `/validate-task` checks it.
- If the block contains `Execution notes:` or `Pending validation:`, read those first — they define caveats and unfinished items from earlier cycles.

## When to Use
- User wants you to implement the code of an already-scoped task.

## Procedure
1. **Fetch the task.** Read `TASKS.md`, find the matching block, and quote its `Scope` and `Acceptance criteria` back to yourself before editing.
2. **Read the code before touching it.** Open every file named in the Scope plus closely related files. Understand the real context; don't edit blindly.
3. **Implement step by step** following the `Scope`:
   - Make surgical edits with the edit tool; use write only for new files or full replacements.
   - Keep the existing patterns: Vue 3 SFCs under `src/components/`, composables in `src/composables/`, data in `src/data/`, translations in `src/i18n/`, styles in `src/assets/styles/`.
   - For user-facing text, update both `src/i18n/en.json` and `src/i18n/pt-BR.json`.
4. **Verification** (the project's real scripts — see `package.json`):
   - Typecheck: `npm run typecheck`
   - Build: `npm run build` (runs `vue-tsc --noEmit` then `vite build`)
   - There is no lint or test script in this project; don't invent one.
   - Fix any TypeScript/build errors before reporting.
5. **Record caveats in `TASKS.md`** only when `/validate-task` needs them: append `- Execution notes: <what to check or watch for>` under the task block. Keep it short.
6. **Report** to the user: files changed, typecheck/build result, and the next step → run `/validate-task <n>`.
   - **Do not check the box or mark the task done.** Validation owns that.

## Rules
- If the Scope is ambiguous or no longer matches the code, STOP and suggest `/refine-task <n>` before continuing.
- Prefer minimal changes that follow the project's existing patterns.
- Don't commit unless the user asks.
- Keep all task state in `TASKS.md`.
