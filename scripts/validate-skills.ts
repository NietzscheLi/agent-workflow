#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface SkillValidationIssue {
  skill: string;
  code: string;
  message: string;
}

const EXPLICIT_L2_SKILLS = new Set([
  "grill",
  "wayfind",
  "plan",
  "implement",
  "review",
  "ship",
  "retro",
]);

function parseFrontmatter(content: string): Record<string, string> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match) return {};
  const result: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx > 0 && !line.startsWith(" ") && !line.startsWith("-")) {
      result[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return result;
}

export function validateSkillsDir(skillsDir: string): SkillValidationIssue[] {
  const issues: SkillValidationIssue[] = [];
  if (!existsSync(skillsDir) || !statSync(skillsDir).isDirectory()) {
    return [{ skill: "<root>", code: "missing-skills-dir", message: "skills/ directory not found." }];
  }

  for (const dirName of readdirSync(skillsDir).sort()) {
    const dirPath = path.join(skillsDir, dirName);
    if (!statSync(dirPath).isDirectory()) continue;
    const skillPath = path.join(dirPath, "SKILL.md");
    if (!existsSync(skillPath)) {
      issues.push({ skill: dirName, code: "missing-skill-md", message: "Missing SKILL.md." });
      continue;
    }

    const content = readFileSync(skillPath, "utf8");
    const fm = parseFrontmatter(content);
    if (fm.name !== dirName) {
      issues.push({
        skill: dirName,
        code: "name-mismatch",
        message: `Frontmatter name "${fm.name ?? ""}" does not match directory "${dirName}".`,
      });
    }
    if (!fm.description || fm.description.length < 20) {
      issues.push({
        skill: dirName,
        code: "weak-description",
        message: "Frontmatter description is missing or too short (< 20 chars).",
      });
    }

    const isExplicit = fm["disable-model-invocation"] === "true";
    if (EXPLICIT_L2_SKILLS.has(dirName) && !isExplicit) {
      issues.push({
        skill: dirName,
        code: "l2-must-be-explicit",
        message: "L2 lifecycle skill must set disable-model-invocation: true.",
      });
    }
    if (!EXPLICIT_L2_SKILLS.has(dirName) && isExplicit) {
      issues.push({
        skill: dirName,
        code: "non-l2-should-be-invocable",
        message: "L1/L3 skill should not set disable-model-invocation: true.",
      });
    }
  }

  return issues;
}

function main(): void {
  const rootDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const issues = validateSkillsDir(path.join(rootDir, "skills"));
  if (issues.length === 0) {
    console.log("[validate-skills] OK: all SKILL.md files pass L1/L2/L3 schema & invocation checks.");
    process.exit(0);
  }
  console.error(`[validate-skills] Found ${issues.length} issue(s):`);
  for (const i of issues) {
    console.error(`  - ${i.skill} (${i.code}): ${i.message}`);
  }
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
