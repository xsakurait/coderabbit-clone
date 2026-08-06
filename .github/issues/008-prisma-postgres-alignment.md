---
title: Align Prisma with Docker Postgres (drop SQLite-only path)
labels: ["tech-debt", "infra", "P1"]
priority: P1
area: database
status: synced
github_issue: 8
---

## Summary
`schema.prisma` uses `sqlite` while docker-compose expects Postgres.

## Acceptance criteria
- [ ] One supported stack documented (prefer Postgres for compose/prod)
- [ ] Migrations that CI can apply
- [ ] `.env.sample` / README updated for `DATABASE_URL`
