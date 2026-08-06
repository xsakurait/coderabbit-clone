---
title: Expand automated tests for flow editor and current SubmissionData
labels: ["testing", "P1"]
priority: P1
area: tests
status: synced
github_issue: 10
---

## Summary
Only two mocked action tests exist; evaluation test uses obsolete fields; no `toPlantUml` / canvas coverage.

## Acceptance criteria
- [ ] Update `evaluation.test.ts` to current `SubmissionData` shape
- [ ] Unit tests for PlantUML export per diagram type
- [ ] Cover API-failure fallback path in evaluation
- [ ] Optional: component smoke tests for toolbar / hint apply
