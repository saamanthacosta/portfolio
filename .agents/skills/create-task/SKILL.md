---
name: create-task
description: "Create a task in TASKS.md from a request, bug, or discovery. Use when: '/create-task', 'create task', 'add a task', or when you discover work that should be tracked. Analyzes the project files to scope it and writes it with Scope + Acceptance criteria."
argument-hint: "task description (e.g., add CV download button)"
user-invocable: true
---

# Create Task — TASKS.md

Adds a task to `TASKS.md` at the repository root. `TASKS.md` is the **only** task tracker for this project.

## TASKS.md format (canonical)

Each task is a top-level checkbox with indented `Scope` and `Acceptance criteria` lists:

```md
- [ ] **<n>. <Short imperative title>**
  - Scope:
    - `<path>` — concrete change.
    - `<path>` — concrete change.
  - Acceptance criteria:
    - Verifiable outcome.
    - Edge case handled (empty / error / invalid / boundary / responsive / i18n).
```

- `<n>` is the next integer after the highest existing task number (e.g. if `4` exists, create `5`).
- Use a sub-number (`4a`) only when explicitly splitting an existing task.
- The top-level `- [ ]` is the status. Only `/validate-task` checks it.
- Preserve the existing file content and ordering; append new tasks at the end.

## When to Use
- User asks to turn something they found into a task.
- You discovered a bug or improvement during work and it should be tracked.

## Procedure
1. **Understand the request.** If the desired outcome is vague, ask 1–3 objective questions before continuing. Don't invent scope.
2. **Read `TASKS.md`** to find the highest task number and avoid duplicates.
3. **Locate the files.** Inspect the real project (`src/`, `package.json`, etc.) with read/grep. Identify exactly where the change belongs. Never cite a path you haven't confirmed.
4. **Write the task block** using the canonical format:
   - Title: imperative and specific.
   - Scope: concrete steps with real file paths.
   - Acceptance criteria: testable outcomes. For UI work include edge cases (empty state, error, invalid input, responsive breakpoints, both locales in `src/i18n/en.json` and `src/i18n/pt-BR.json`).
5. **Append** the block to `TASKS.md` with the edit/write tools. Do not reorder or rewrite existing tasks.
6. **Confirm** to the user: task number, title, and the files it will touch.

## Quality
- Title is imperative and specific.
- Scope cites real files (not generic descriptions).
- Acceptance criteria are verifiable and cover the main cases plus edge cases.
- No external identifiers; tasks are referenced only by their `TASKS.md` number and title.
- If a criterion cannot be verified, ask instead of guessing.
