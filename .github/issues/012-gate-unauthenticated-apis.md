---
title: Gate unauthenticated AI and evaluation APIs
labels: ["security", "P0"]
priority: P0
area: security
status: synced
github_issue: 12
---

## Summary
Server actions and evaluation pages lack auth; `/api/me` returns a hardcoded user; OpenRouter quota can be burned anonymously.

## Acceptance criteria
- [ ] Protect generate-assignment / evaluate routes (session or signed token)
- [ ] Restrict `/evaluation/[id]` access appropriately
- [ ] Replace or remove mock `/api/me`
