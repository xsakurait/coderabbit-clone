#!/usr/bin/env node
/**
 * Sync .github/issues/*.md drafts to GitHub Issues via `gh`.
 * Creates missing issues and writes github_issue + status: synced into frontmatter.
 */
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync, spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const ISSUES_DIR = path.join(ROOT, ".github", "issues");
const GH = process.env.GH_BIN || "gh";

function ensureGh() {
  const r = spawnSync(GH, ["--version"], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error("GitHub CLI (gh) is required. Install: https://cli.github.com/");
    process.exit(1);
  }
}

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) {
    return { meta: {}, body: raw };
  }
  const end = raw.indexOf("\n---", 4);
  if (end === -1) return { meta: {}, body: raw };
  const fm = raw.slice(4, end).replace(/\r/g, "");
  const body = raw.slice(end + 4).replace(/^\r?\n/, "");
  const meta = {};
  for (const line of fm.split("\n")) {
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      val = val
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      val = val.replace(/^["']|["']$/g, "");
    }
    meta[key] = val;
  }
  return { meta, body };
}

function serialize(meta, body) {
  const order = ["title", "labels", "priority", "area", "status", "github_issue"];
  const keys = [
    ...order.filter((k) => meta[k] !== undefined),
    ...Object.keys(meta).filter((k) => !order.includes(k)),
  ];
  const lines = ["---"];
  for (const k of keys) {
    const v = meta[k];
    if (Array.isArray(v)) {
      lines.push(`${k}: [${v.map((x) => `"${x}"`).join(", ")}]`);
    } else {
      lines.push(`${k}: ${v}`);
    }
  }
  lines.push("---", "", body.replace(/^\r?\n/, ""));
  return lines.join("\n");
}

function listIssueFiles() {
  return fs
    .readdirSync(ISSUES_DIR)
    .filter((f) => /^\d+-.*\.md$/.test(f))
    .sort()
    .map((f) => path.join(ISSUES_DIR, f));
}

function createIssue(title, body, labels) {
  const bodyFile = path.join(os.tmpdir(), `gh-issue-body-${process.pid}-${Date.now()}.md`);
  fs.writeFileSync(bodyFile, body, "utf8");
  try {
    const args = ["issue", "create", "--title", title, "--body-file", bodyFile];
    for (const l of labels || []) {
      args.push("--label", l);
    }
    const out = execFileSync(GH, args, {
      cwd: ROOT,
      encoding: "utf8",
    }).trim();
    const m = out.match(/\/issues\/(\d+)/);
    if (!m) throw new Error(`Could not parse issue number from: ${out}`);
    return { url: out, number: Number(m[1]) };
  } finally {
    try {
      fs.unlinkSync(bodyFile);
    } catch {
      /* ignore */
    }
  }
}

function ensureLabels(labels) {
  for (const label of labels) {
    spawnSync(GH, ["label", "create", label, "--force"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: "ignore",
    });
  }
}

function main() {
  ensureGh();
  let created = 0;
  let skipped = 0;

  for (const file of listIssueFiles()) {
    const raw = fs.readFileSync(file, "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const status = meta.status || "open";
    const name = path.basename(file);

    if (status === "done") {
      console.log(`skip (done): ${name}`);
      skipped++;
      continue;
    }
    if (meta.github_issue) {
      console.log(`skip (already #${meta.github_issue}): ${name}`);
      skipped++;
      continue;
    }
    if (!meta.title) {
      console.warn(`skip (no title): ${name}`);
      skipped++;
      continue;
    }

    const labels = Array.isArray(meta.labels)
      ? meta.labels
      : meta.labels
        ? [meta.labels]
        : [];
    if (labels.length) ensureLabels(labels);

    const issueBody = [
      body.trim(),
      "",
      "---",
      `_Synced from \`.github/issues/${name}\`_`,
    ].join("\n");

    console.log(`creating: ${meta.title}`);
    try {
      const { number, url } = createIssue(meta.title, issueBody, labels);
      meta.github_issue = number;
      meta.status = "synced";
      fs.writeFileSync(file, serialize(meta, body), "utf8");
      console.log(`  -> #${number} ${url}`);
      created++;
    } catch (err) {
      if (!labels.length) throw err;
      console.warn(`  retry without labels: ${err.message}`);
      const { number, url } = createIssue(meta.title, issueBody, []);
      meta.github_issue = number;
      meta.status = "synced";
      fs.writeFileSync(file, serialize(meta, body), "utf8");
      console.log(`  -> #${number} ${url}`);
      created++;
    }
  }

  console.log(`\nDone. created=${created} skipped=${skipped}`);
}

main();
