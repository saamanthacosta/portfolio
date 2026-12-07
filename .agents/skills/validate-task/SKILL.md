---
name: validate-task
description: "Validate a task from TASKS.md by checking acceptance criteria, typecheck/build, and the visual flow in the browser. Use when: '/validate-task <n>', 'validate/confirm the task'. If it passes, checks the task off; if it fails, records the pending items in TASKS.md."
argument-hint: "task number or title (e.g., 1a or 'Add CV download')"
user-invocable: true
---

# Validate Task — TASKS.md

Checks whether the implementation satisfies the task's **Acceptance criteria** in three layers: (1) criteria item by item, (2) typecheck/build, (3) visual flow in the browser. The file is the **only** task tracker for this project.

## When to Use
- After `/execute-task`, to confirm the task is ready.

## Procedure
1. **Fetch the task.** Read `TASKS.md` and locate the block by number or title. Extract `Scope`, `Acceptance criteria`, and any `Execution notes`.
   - If the block has no explicit acceptance criteria, derive them from the Scope and say so in your report.
2. **Layer 1 — Acceptance item by item:**
   - Verify each criterion in the code and/or behavior.
   - Mark ✅/❌ per item.
3. **Layer 2 — Typecheck + build** (the project's real scripts):
   - `npm run typecheck`
   - `npm run build`
   - There is no lint or test suite; don't invent one.
   - Record failures with the exact error.
4. **Layer 3 — Browser (visual flow):**
   - Start the dev server in the background: `npm run dev` (Vite, default `http://localhost:5173`; use the URL Vite prints if the port differs).
   - Use the `chrome-devtools` MCP tools to open the app and verify the criteria on the real screen. Prefer a visible (non-headless) browser.
   - Check the relevant viewport(s) and both locales (`en` / `pt-BR`) when the task changes text or layout.
   - Capture a snapshot or screenshot as evidence when useful.
   - Stop the dev server when finished.
5. **Decision — update `TASKS.md`:**
   - **All ✅ + typecheck/build green** → change the task's `- [ ]` to `- [x]`, remove any `Pending validation:` bullets, and keep the block otherwise intact.
   - **Any ❌** → keep `- [ ]` and add (or replace) a `- Pending validation:` bullet under the task listing exactly what failed, for `/execute-task` to resume.
6. **Report** to the user: checklist of criteria (passed/failed), typecheck/build result, visual evidence, and the task's final state in `TASKS.md`.
7. If the task passed, offer to commit the result if the user wants.

## Rules
- Only check the box when ALL criteria pass AND typecheck/build are green.
- Don't "fix" code here — this skill validates. If something fails, record it and return it to execution.
- Be objective: use concrete evidence (screen state, build output) instead of "it should be fine".
- Keep all task state in `TASKS.md`.
