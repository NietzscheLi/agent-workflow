#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface ConstraintViolation {
  file: string;
  line: number;
  rule: string;
  severity: "error" | "human-gate";
  snippet: string;
}

interface RuleDef {
  id: string;
  pattern: RegExp;
  severity: "error" | "human-gate";
}

const WAIVER_MARKER = "constraint-waiver:";

const RULES: RuleDef[] = [
  {
    id: "ts-suppression",
    pattern: /@ts-(?:ignore|expect-error|nocheck)\b/,
    severity: "error",
  },
  {
    id: "lint-suppression",
    pattern: /\b(?:eslint-disable(?:-next-line|-line)?|biome-ignore|oxlint-disable|nolint|noqa)\b/,
    severity: "error",
  },
  {
    id: "skipped-test",
    pattern: /\b(?:it|test|describe)\.skip\s*\(|\b(?:xit|xdescribe)\s*\(|\btest\.todo\s*\(|@pytest\.mark\.skip\b/,
    severity: "error",
  },
  {
    id: "unimplemented-stub",
    pattern: /throw\s+new\s+Error\s*\(\s*["'`]\s*not\s+implemented\b|TODO:\s*implement\b/i,
    severity: "error",
  },
];

const IGNORED_PATH_RE = /(?:^|\/)(?:check-constraints\.ts|gates\.test\.ts|CONSTRAINTS\.md|templates\/.*\.tmpl|skills\/.*\/SKILL\.md|README\.md)$/;

export function scanDiffForConstraints(diffText: string): ConstraintViolation[] {
  const violations: ConstraintViolation[] = [];
  let currentFile = "";
  let currentLine = 0;

  for (const rawLine of diffText.split(/\r?\n/)) {
    if (rawLine.startsWith("+++ b/")) {
      currentFile = rawLine.slice(6).trim();
      if (currentFile === "CONSTRAINTS.md" || currentFile.endsWith("/CONSTRAINTS.md")) {
        violations.push({
          file: currentFile,
          line: 1,
          rule: "constraints-file-modified",
          severity: "human-gate",
          snippet: "CONSTRAINTS.md modified — requires explicit Human Gate approval",
        });
      }
      continue;
    }

    if (rawLine.startsWith("@@ ")) {
      const match = /\+(\d+)/.exec(rawLine);
      currentLine = match ? Number(match[1]) - 1 : 0;
      continue;
    }

    if (rawLine.startsWith("+") && !rawLine.startsWith("+++")) {
      currentLine += 1;
      if (!currentFile || IGNORED_PATH_RE.test(currentFile)) {
        continue;
      }
      const added = rawLine.slice(1);
      if (added.includes(WAIVER_MARKER)) {
        continue;
      }
      for (const rule of RULES) {
        if (rule.pattern.test(added)) {
          violations.push({
            file: currentFile,
            line: currentLine,
            rule: rule.id,
            severity: rule.severity,
            snippet: added.trim().slice(0, 120),
          });
        }
      }
    } else if (!rawLine.startsWith("-")) {
      currentLine += 1;
    }
  }

  return violations;
}

function getGitDiff(cwd: string, baseRef?: string): string {
  const args = baseRef ? ["diff", "--unified=0", `${baseRef}...HEAD`] : ["diff", "--unified=0", "HEAD"];
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch {
    // Fallback for repos without HEAD commit yet: inspect staged diff
    try {
      return execFileSync("git", ["diff", "--cached", "--unified=0"], {
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch {
      return "";
    }
  }
}

function main(): void {
  const args = process.argv.slice(2);
  const jsonMode = args.includes("--json");
  const baseIdx = args.indexOf("--base");
  const baseRef = baseIdx >= 0 ? args[baseIdx + 1] : undefined;
  const cwd = process.cwd();

  const diff = getGitDiff(cwd, baseRef);
  const violations = scanDiffForConstraints(diff);

  if (jsonMode) {
    console.log(JSON.stringify({ ok: violations.length === 0, violations }, null, 2));
  } else if (violations.length === 0) {
    console.log("[check-constraints] OK: no silent quality-bar weakening detected.");
  } else {
    console.error(`[check-constraints] Found ${violations.length} violation(s):`);
    for (const v of violations) {
      console.error(`  - [${v.severity}] ${v.file}:${v.line} (${v.rule}) -> ${v.snippet}`);
    }
  }

  process.exit(violations.length === 0 ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
