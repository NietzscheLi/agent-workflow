#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface BoundaryIssue {
  file: string;
  code: string;
  message: string;
}

const MAX_AGENTS_LINES = 120;
const REQUIRED_PLAN_SECTIONS = [
  "## Spec & 边界",
  "## 垂直切片 DAG",
  "## 关键决策",
  "## Handoff",
];

function parseFrontmatter(content: string): Record<string, string> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match) return {};
  const result: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx > 0 && !line.startsWith(" ") && !line.startsWith("-")) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      result[key] = val;
    }
  }
  return result;
}

function loadReadonlyRepos(workspaceRoot: string, cliReadonly: string[]): string[] {
  const set = new Set<string>(cliReadonly.filter(Boolean));
  const cfgPath = path.join(workspaceRoot, "workflow", "readonly-repos.txt");
  if (existsSync(cfgPath)) {
    for (const line of readFileSync(cfgPath, "utf8").split(/\r?\n/)) {
      const clean = line.trim();
      if (clean && !clean.startsWith("#")) set.add(clean);
    }
  }
  return [...set];
}

function checkPlansRoot(workspaceRoot: string, plansRoot: string, seenIds: Map<string, string>, issues: BoundaryIssue[]): void {
  const states = ["active", "completed", "deferred", "superseded"] as const;
  for (const state of states) {
    const dir = path.join(plansRoot, state);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) continue;

    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".md")) continue;
      const abs = path.join(dir, file);
      const rel = path.relative(workspaceRoot, abs);
      const content = readFileSync(abs, "utf8");
      const fm = parseFrontmatter(content);

      if (fm.id) {
        if (seenIds.has(fm.id)) {
          issues.push({
            file: rel,
            code: "duplicate-plan-id",
            message: `Duplicate plan id "${fm.id}" already used by ${seenIds.get(fm.id)}.`,
          });
        } else {
          seenIds.set(fm.id, rel);
        }
      }

      if (state === "active" && fm.type !== "wayfinder-map") {
        for (const section of REQUIRED_PLAN_SECTIONS) {
          if (!content.includes(section)) {
            issues.push({
              file: rel,
              code: "missing-plan-section",
              message: `Active plan is missing required section "${section}".`,
            });
          }
        }
      }

      if (state === "deferred" && !fm.resume_when) {
        issues.push({
          file: rel,
          code: "deferred-missing-resume-when",
          message: "Deferred plan must specify resume_when in frontmatter.",
        });
      }

      if (state === "superseded" && (!fm.superseded_by || fm.superseded_by === fm.id)) {
        issues.push({
          file: rel,
          code: "superseded-missing-successor",
          message: "Superseded plan must specify a valid non-self superseded_by in frontmatter.",
        });
      }
    }
  }
}

export function checkWorkspaceBoundary(
  workspaceRoot: string,
  options: { readonlyRepos?: string[] } = {},
): BoundaryIssue[] {
  const issues: BoundaryIssue[] = [];

  // 1. Check AGENTS.md line budget
  const agentsPath = path.join(workspaceRoot, "AGENTS.md");
  if (existsSync(agentsPath)) {
    const lines = readFileSync(agentsPath, "utf8").split(/\r?\n/).length;
    if (lines > MAX_AGENTS_LINES) {
      issues.push({
        file: "AGENTS.md",
        code: "agents-too-long",
        message: `AGENTS.md has ${lines} lines (limit: ${MAX_AGENTS_LINES}). Keep it as a concise map.`,
      });
    }
  }

  // 2. Check skills/*/SKILL.md frontmatter if skills/ exists
  const skillsDir = path.join(workspaceRoot, "skills");
  if (existsSync(skillsDir) && statSync(skillsDir).isDirectory()) {
    for (const entry of readdirSync(skillsDir)) {
      const skillFile = path.join(skillsDir, entry, "SKILL.md");
      if (!existsSync(skillFile)) continue;
      const content = readFileSync(skillFile, "utf8");
      const fm = parseFrontmatter(content);
      if (!fm.name || !fm.description) {
        issues.push({
          file: path.relative(workspaceRoot, skillFile),
          code: "invalid-skill-frontmatter",
          message: "SKILL.md frontmatter must declare both name and description.",
        });
      }
    }
  }

  // 3. Check single-repo docs/plans/ and workspace docs/workspace/plans/
  const seenIds = new Map<string, string>();
  checkPlansRoot(workspaceRoot, path.join(workspaceRoot, "docs", "plans"), seenIds, issues);
  checkPlansRoot(workspaceRoot, path.join(workspaceRoot, "docs", "workspace", "plans"), seenIds, issues);

  // 4. Check multi-repo readonly subrepos under projects/<name>/
  const readonlyRepos = loadReadonlyRepos(workspaceRoot, options.readonlyRepos ?? []);
  for (const repoName of readonlyRepos) {
    const repoDir = path.join(workspaceRoot, "projects", repoName);
    if (!existsSync(repoDir) || !existsSync(path.join(repoDir, ".git"))) continue;
    try {
      const status = execFileSync("git", ["status", "--porcelain"], {
        cwd: repoDir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();
      if (status.length > 0) {
        issues.push({
          file: path.join("projects", repoName),
          code: "readonly-repo-dirty",
          message: `Read-only subrepo "${repoName}" has uncommitted modifications.`,
        });
      }
    } catch {
      // Ignore non-git or inaccessible subrepo errors
    }
  }

  return issues;
}

function main(): void {
  const args = process.argv.slice(2);
  const roIdx = args.indexOf("--readonly");
  const readonlyRepos = roIdx >= 0 && args[roIdx + 1] ? args[roIdx + 1].split(",").map((s) => s.trim()) : [];
  const targetArg = args.find((a, idx) => !a.startsWith("--") && idx !== roIdx + 1);
  const target = targetArg ? path.resolve(targetArg) : process.cwd();

  const issues = checkWorkspaceBoundary(target, { readonlyRepos });
  if (issues.length === 0) {
    console.log("[check-boundary] OK: AGENTS.md, skills frontmatter, plans, and readonly boundaries verified.");
    process.exit(0);
  }
  console.error(`[check-boundary] Found ${issues.length} issue(s):`);
  for (const issue of issues) {
    console.error(`  - ${issue.file} (${issue.code}): ${issue.message}`);
  }
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
