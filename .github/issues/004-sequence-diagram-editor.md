---
title: Real sequence diagram editor (not activity reuse)
labels: ["enhancement", "gui", "P0"]
priority: P0
area: flow-editor
status: synced
github_issue: 4
---

## Summary
`sequenceDiagram` and `batchSequence` currently use `diagramType="activity"`.

## Acceptance criteria
- [ ] New sequence diagram mode (lifelines, messages, return/async, optional alt/opt)
- [ ] Dedicated toolbar + PlantUML sequence export in `toPlantUml`
- [ ] Update `fieldHints.ts` samples to match UML sequence semantics
- [ ] Switch `sequenceDiagram` / `batchSequence` fields to the new mode
