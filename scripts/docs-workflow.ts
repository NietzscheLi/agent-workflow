#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface DocLinkIssue {
  file: string;
  line: number;
  target: string;
  reason: string;
}

export interface SearchHit {
  file: string;
  line: number;
  text: string;
}

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "test-results"]);

function collectMarkdownFiles(rootDir: string): string[] {
  const results: string[] = [];
  function walk(dir: string): void {
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry)) continue;
      const full = path.join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile() && (entry.endsWith(".md") || entry.endsWith(".tmpl"))) {
        results.push(full);
      }
    }
  }
  if (existsSync(rootDir)) walk(rootDir);
  return results.sort();
}

export function checkMarkdownLinks(rootDir: string): DocLinkIssue[] {
  const issues: DocLinkIssue[] = [];
  const mdFiles = collectMarkdownFiles(rootDir);
  const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;

  for (const absFile of mdFiles) {
    const relFile = path.relative(rootDir, absFile);
    const lines = readFileSync(absFile, "utf8").split(/\r?\n/);
    let inFence = false;

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;

      for (const match of line.matchAll(linkRe)) {
        const rawTarget = match[1].trim();
        if (
          rawTarget.startsWith("http://") ||
          rawTarget.startsWith("https://") ||
          rawTarget.startsWith("mailto:") ||
          rawTarget.startsWith("#") ||
          rawTarget.includes("<")
        ) {
          continue;
        }
        const targetPath = rawTarget.split("#")[0].split("?")[0];
        if (!targetPath) continue;
        const resolved = path.resolve(path.dirname(absFile), targetPath);
        if (!existsSync(resolved)) {
          issues.push({
            file: relFile,
            line: i + 1,
            target: rawTarget,
            reason: "broken relative link",
          });
        }
      }
    }
  }

  return issues;
}

export function searchDocs(rootDir: string, query: string): SearchHit[] {
  const needle = query.toLowerCase();
  const hits: SearchHit[] = [];
  for (const absFile of collectMarkdownFiles(rootDir)) {
    const relFile = path.relative(rootDir, absFile);
    const lines = readFileSync(absFile, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].toLowerCase().includes(needle)) {
        hits.push({ file: relFile, line: i + 1, text: lines[i].trim().slice(0, 140) });
      }
    }
  }
  return hits;
}

export function gardenDocs(rootDir: string): { linkIssues: DocLinkIssue[]; activePlans: string[] } {
  const linkIssues = checkMarkdownLinks(rootDir);
  const activeDir = path.join(rootDir, "docs", "plans", "active");
  const activePlans =
    existsSync(activeDir) && statSync(activeDir).isDirectory()
      ? readdirSync(activeDir).filter((f) => f.endsWith(".md"))
      : [];
  return { linkIssues, activePlans };
}

function main(): void {
  const [cmd, ...rest] = process.argv.slice(2);
  const workspaceIdx = rest.indexOf("--workspace");
  const rootDir = workspaceIdx >= 0 && rest[workspaceIdx + 1] ? path.resolve(rest[workspaceIdx + 1]) : process.cwd();

  if (cmd === "check") {
    const issues = checkMarkdownLinks(rootDir);
    if (issues.length === 0) {
      console.log("[docs-workflow] OK: all relative markdown links verified.");
      process.exit(0);
    }
    console.error(`[docs-workflow] Found ${issues.length} broken link(s):`);
    for (const i of issues) {
      console.error(`  - ${i.file}:${i.line} -> ${i.target} (${i.reason})`);
    }
    process.exit(1);
  }

  if (cmd === "search") {
    const query = rest.find((a) => !a.startsWith("--"));
    if (!query) {
      console.error("Usage: node scripts/docs-workflow.ts search <query> [--workspace <dir>]");
      process.exit(1);
    }
    const hits = searchDocs(rootDir, query);
    console.log(`[docs-workflow] ${hits.length} match(es) for "${query}":`);
    for (const h of hits.slice(0, 50)) {
      console.log(`  - ${h.file}:${h.line}: ${h.text}`);
    }
    process.exit(0);
  }

  if (cmd === "garden") {
    const res = gardenDocs(rootDir);
    console.log(`[docs-workflow] garden: activePlans=${res.activePlans.length}, brokenLinks=${res.linkIssues.length}`);
    for (const i of res.linkIssues) {
      console.error(`  - ERROR ${i.file}:${i.line} -> ${i.target}`);
    }
    process.exit(res.linkIssues.length === 0 ? 0 : 1);
  }

  console.error("Usage: node scripts/docs-workflow.ts <check|search|garden> [args]");
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
