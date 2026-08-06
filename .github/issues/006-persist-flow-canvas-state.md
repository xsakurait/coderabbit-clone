---
title: Persist editable canvas state, not only PlantUML strings
labels: ["enhancement", "P1"]
priority: P1
area: flow-editor
status: synced
github_issue: 6
---

## Summary
`FlowCanvas` only syncs PlantUML text; JSON graph state is lost on remount/reload.

## Acceptance criteria
- [ ] Store `FlowEditorState` (or equivalent) per diagram field
- [ ] Restore into `FlowEditorProvider` on load / tab return
- [ ] Keep PlantUML as derived export for AI evaluation
