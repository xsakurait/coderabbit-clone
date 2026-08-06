# Backlog issues (file-backed)

Issue drafts live in `.github/issues/*.md` so they stay in git and can be implemented later even before GitHub Issues exist.

## Workflow

1. Add or edit a markdown file under `.github/issues/` with YAML frontmatter (`title`, `labels`, `priority`, `area`).
2. Sync to GitHub (creates remote issues + writes `github_issue` back into frontmatter):

```bash
node scripts/sync-github-issues.cjs
```

Requires [GitHub CLI](https://cli.github.com/) (`gh`) authenticated (`gh auth login`).

3. Implement by picking a file (or the linked GitHub issue). Prefer lowest `priority` (`P0` ↁE`P1` ↁE`P2`) and unchecked acceptance criteria.
4. When done: check off criteria, set `status: done` in frontmatter, close the GitHub issue.

## Status values

| status | meaning |
|--------|---------|
| `open` | Not done; ready to implement |
| `synced` | Also created on GitHub (`github_issue` set) |
| `done` | Implemented / closed |

Agents: read `.cursor/rules/backlog-issues.mdc` when asked to work from the backlog.
