---
name: ui-audit
description: Audit the running dashboard against the web-design-standards skill and produce a prioritised UI fix plan, then apply it
---

# UI Audit

1. Adopt the `web-design-standards` skill and read its `SKILL.md` fully before doing anything else.
2. Target URL: use `http://localhost:5173/dashboard` unless the user names a different page. If the dev server is not running, start it with the project's dev script (check `package.json`) and wait until the URL responds.
3. Complete Phase 0 (discover the project) and Phase 1 (observe the live page) from the skill. Capture screenshots at 1440, 1024, 768 and 390 px and save them as artifacts.
4. Complete Phase 2: write the audit as a task list grouped P0, P1, P2, with file and component references. Present it as an implementation plan.
5. Apply Phases 3 and 4 in order: tokens first, then structure, layout, typography, colour, components and states, motion, copy.
6. Complete Phase 5: re-capture the same screenshots, run lint and build, and confirm the Definition of done checklist.
7. Finish with the Phase 6 report: summary of changes, files touched, before and after screenshots, items left for the user to decide.
