#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

export interface BootstrapResult {
  created: string[];
  skipped: string[];
}

export function bootstrapRepo(
  targetDir: string,
  workflowSourceDir: string,
  options: { dryRun?: boolean; force?: boolean; projectName?: string; mode?: "single-repo" | "workspace" } = {},
): BootstrapResult {
  const dryRun = options.dryRun ?? false;
  const force = options.force ?? false;
  const mode = options.mode ?? "single-repo";
  const projectName = options.projectName ?? path.basename(path.resolve(targetDir));
  const created: string[] = [];
  const skipped: string[] = [];

  const plansPrefix = mode === "workspace" ? "docs/workspace/plans" : "docs/plans";
  const dirs = [
    `${plansPrefix}/active`,
    `${plansPrefix}/completed`,
    `${plansPrefix}/deferred`,
    `${plansPrefix}/superseded`,
    "workflow/scripts",
  ];
  if (mode === "workspace") dirs.push("projects");

  for (const relDir of dirs) {
    const absDir = path.join(targetDir, relDir);
    if (!existsSync(absDir)) {
      if (!dryRun) mkdirSync(absDir, { recursive: true });
      created.push(`${relDir}/`);
    }
  }

  const rootDocs: Array<[string, string]> = [
    ["skills/core-workflow/AGENTS.md", "AGENTS.md"],
    ["skills/core-workflow/CONSTRAINTS.md", "CONSTRAINTS.md"],
  ];
  if (mode === "workspace") {
    rootDocs.push(["skills/core-workflow/GLOSSARY-MAP.md", "GLOSSARY-MAP.md"]);
  }

  for (const [srcRel, dstRel] of rootDocs) {
    const dstAbs = path.join(targetDir, dstRel);
    if (existsSync(dstAbs) && !force) {
      skipped.push(dstRel);
      continue;
    }
    const raw = readFileSync(path.join(workflowSourceDir, srcRel), "utf8");
    const rendered = raw.replaceAll("{{PROJECT_NAME}}", projectName);
    if (!dryRun) {
      mkdirSync(path.dirname(dstAbs), { recursive: true });
      writeFileSync(dstAbs, rendered, "utf8");
    }
    created.push(dstRel);
  }

  const gateScripts = [
    "doctor.ts",
    "check-boundary.ts",
    "check-constraints.ts",
    "docs-workflow.ts",
    "secret-scan.ts",
    "harness-audit.ts",
  ];

  for (const file of gateScripts) {
    const dstRel = path.join("workflow", "scripts", file);
    const dstAbs = path.join(targetDir, dstRel);
    if (existsSync(dstAbs) && !force) {
      skipped.push(dstRel);
      continue;
    }
    if (!dryRun) {
      mkdirSync(path.dirname(dstAbs), { recursive: true });
      copyFileSync(path.join(workflowSourceDir, "scripts", file), dstAbs);
    }
    created.push(dstRel);
  }

  return { created, skipped };
}

function main(): void {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const force = args.includes("--force");
  const modeIdx = args.indexOf("--mode");
  const mode = (modeIdx >= 0 ? args[modeIdx + 1] : "single-repo") as "single-repo" | "workspace";
  const targetArg = args.find((a, idx) => !a.startsWith("--") && idx !== modeIdx + 1);
  if (!targetArg || (mode !== "single-repo" && mode !== "workspace")) {
    console.error("Usage: node scripts/bootstrap.ts <target-repo-dir> [--mode single-repo|workspace] [--dry-run] [--force]");
    process.exit(1);
  }

  const selfDir = path.dirname(fileURLToPath(import.meta.url));
  const sourceRoot = path.resolve(selfDir, "..");
  const targetDir = path.resolve(targetArg);
  const result = bootstrapRepo(targetDir, sourceRoot, { dryRun, force, mode });

  console.log(`[bootstrap] mode=${mode} dryRun=${dryRun} target=${targetDir}`);
  for (const c of result.created) console.log(`  + ${c}`);
  for (const s of result.skipped) console.log(`  = skip (exists): ${s}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
