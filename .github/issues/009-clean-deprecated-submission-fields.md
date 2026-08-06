---
title: Clean deprecated Submission columns and types
labels: ["tech-debt", "P1"]
priority: P1
area: data-model
status: synced
github_issue: 9
---

## Summary
Schema and `SubmissionData` still carry legacy fields (`functionList`, `networkDiagram`, etc.) alongside the new RD/BD/DD set.

## Acceptance criteria
- [ ] Migrate or remove unused columns
- [ ] Align `SubmissionData` / `submitAndEvaluate` with live form fields
- [ ] Fix tests that still pass only legacy payloads
