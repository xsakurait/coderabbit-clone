---
title: Wire review UX to persisted evaluation pages
labels: ["enhancement", "ux", "P2"]
priority: P2
area: evaluation
status: synced
github_issue: 13
---

## Summary
`submitAndEvaluate` returns `evaluationId` and `/evaluation/[id]` exists, but `ReviewSummary` does not navigate there; errors use `alert()`.

## Acceptance criteria
- [ ] After submit, link or redirect to `/evaluation/[id]`
- [ ] Inline error UI instead of `alert()`
- [ ] Optional: progress / timeout UX for long OpenRouter calls
