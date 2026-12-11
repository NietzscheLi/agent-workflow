#!/usr/bin/env node
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

export type HostKind = "agents" | "claude" | "codex" | "cursor" | "gemini";

const HOST_SUBDIR: Record<HostKind, string> = {
  agents: ".agents/skills",
  claude: ".claude/skills",
  codex: ".codex/skills",
  cursor: ".cursor/skills",
  gemini: ".gemini/skills",
};

const SKILL_RESOURCES: Record<string, string[]> = {
  grill: ["templates/GLOSSARY.md.tmpl", "templates/adr.md.tmpl"],
  plan: ["templates/exec-plan.md.tmpl"],
  wayfind: ["templates/wayfinder-map.md.tmpl"],
  review: ["references/dual-review-rubric.md"],
  ship: ["templates/pr-body.md.tmpl"],
};

export function installSkills(
  targetRepoDir: string,
  workflowSourceDir: string,
  options: { host?: HostKind; dryRun?: boolean; only?: string[] } = {},
): { destination: string; installed: string[]; bundledResources: string[] } {
  const host = options.host ?? "agents";
  const dryRun = options.dryRun ?? false;
  const srcSkillsDir = path.join(workflowSourceDir, "skills");
  const destSkillsDir = path.join(targetRepoDir, HOST_SUBDIR[host]);

  const available = readdirSync(srcSkillsDir)
    .filter((d) => statSync(path.join(srcSkillsDir, d)).isDirectory())
    .sort();
  const selected =
    options.only && options.only.length > 0
      ? available.filter((d) => options.only!.includes(d))
      : available;

  const bundledResources: string[] = [];

  if (!dryRun) {
    mkdirSync(destSkillsDir, { recursive: true });
  }

  for (const skill of selected) {
    const destSkillDir = path.join(destSkillsDir, skill);
    if (!dryRun) {
      cpSync(path.join(srcSkillsDir, skill), destSkillDir, {
        recursive: true,
        force: true,
      });
    }
    const extraFiles = SKILL_RESOURCES[skill] ?? [];
    for (const relSrc of extraFiles) {
      const absSrc = path.join(workflowSourceDir, relSrc);
      if (!existsSync(absSrc)) continue;
      const base = path.basename(relSrc);
      const destRes = path.join(destSkillDir, "resources", base);
      if (!dryRun) {
        mkdirSync(path.dirname(destRes), { recursive: true });
        copyFileSync(absSrc, destRes);
      }
      bundledResources.push(`${skill}/resources/${base}`);
    }
  }

  return { destination: destSkillsDir, installed: selected, bundledResources };
}

function main(): void {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const hostIdx = args.indexOf("--host");
  const host = (hostIdx >= 0 ? args[hostIdx + 1] : "agents") as HostKind;
  const onlyIdx = args.indexOf("--only");
  const only = onlyIdx >= 0 && args[onlyIdx + 1] ? args[onlyIdx + 1].split(",").map((s) => s.trim()) : undefined;
  const targetArg = args.find((a, idx) => !a.startsWith("--") && idx !== hostIdx + 1 && idx !== onlyIdx + 1);

  if (!targetArg || !(host in HOST_SUBDIR)) {
    console.error("Usage: node scripts/install-skills.ts <target-repo> [--host agents|claude|codex|cursor|gemini] [--only s1,s2] [--dry-run]");
    process.exit(1);
  }

  const selfDir = path.dirname(fileURLToPath(import.meta.url));
  const sourceRoot = path.resolve(selfDir, "..");
  const targetDir = path.resolve(targetArg);
  if (!existsSync(targetDir)) {
    console.error(`Target directory does not exist: ${targetDir}`);
    process.exit(1);
  }

  const res = installSkills(targetDir, sourceRoot, { host, dryRun, only });
  console.log(
    `[install-skills] mode=${dryRun ? "dry-run" : "apply"} host=${host} dest=${res.destination} skills=${res.installed.length} resources=${res.bundledResources.length}`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
