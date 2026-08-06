---
title: Harden CI: lint, deterministic DB, fewer secret hard-deps
labels: ["ci", "P1"]
priority: P1
area: ci
status: synced
github_issue: 11
---

## Summary
CI runs generate/test/build but not lint; build depends on private `DATABASE_URL` secret.

## Acceptance criteria
- [ ] Add lint step (`npm run lint`)
- [ ] Use a CI-local DB URL (or documented dummy) for `prisma generate` / build
- [ ] PRs fail on type/lint/test without unnecessary secrets where possible
