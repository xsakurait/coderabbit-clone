---
title: Stop tracking SQLite DB and ignore local artifacts
labels: ["tech-debt", "P0"]
priority: P0
area: hygiene
status: synced
github_issue: 1
---

## Summary
`prisma/dev.db` is tracked in git and local training materials under `tsuchinuma_thumansystem_com/` should not be committed.

## Acceptance criteria
- [ ] Add `*.db`, `prisma/*.db` (and related) to `.gitignore`
- [ ] Remove `prisma/dev.db` from the git index (keep file locally if needed)
- [ ] Document seed / migrate instead of committing binary DB state
- [ ] Ensure CI does not rely on a committed SQLite file
