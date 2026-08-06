---
title: Add ER diagram GUI (conceptual / logical / physical)
labels: ["enhancement", "gui", "P0"]
priority: P0
area: submit-form
status: synced
github_issue: 2
---

## Summary
`conceptualEr`, `logicalEr`, and `physicalEr` are still plain textareas while other diagrams use `FlowCanvas`.

## Acceptance criteria
- [ ] Extend `DiagramType` with an ER mode (entities, attributes, PK/FK, relationships)
- [ ] Wire the three ER fields to the GUI editor in `SubmissionForm`
- [ ] Export PlantUML / `erDiagram`-compatible text into form data
- [ ] Add ER toolbar nodes and `sampleFlow` / hints in `fieldHints.ts`
