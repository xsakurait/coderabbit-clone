---
title: Client draft autosave for long submission forms
labels: ["enhancement", "ux", "P1"]
priority: P1
area: submit-form
status: synced
github_issue: 7
---

## Summary
Form state lives only in `SubmissionProvider` memory; refresh loses work across tabs.

## Acceptance criteria
- [ ] Autosave drafts (e.g. `localStorage` keyed by `assignmentId`)
- [ ] Restore on load with clear UX
- [ ] Clear draft after successful submit
