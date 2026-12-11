#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface DoctorCheck {
  name: string;
  ok: boolean;
  detail: string;
}

export function runDoctor(rootDir: string): DoctorCheck[] {
  const checks: DoctorCheck[] = [];

  const [major, minor] = process.versions.node.split(".").map(Number);
  const nodeOk = major > 22 || (major === 22 && minor >= 18);
  checks.push({
    name: "node-version",
    ok: nodeOk,
    detail: `Node ${process.versions.node} (requires >=22.18.0 for native TS gates)`,
  });

  const agentsPath = path.join(rootDir, "AGENTS.md");
  const agentsExists = existsSync(agentsPath);
  const agentsLines = agentsExists ? readFileSync(agentsPath, "utf8").split(/\r?\n/).length : 0;
  checks.push({
    name: "agents-map",
    ok: agentsExists && agentsLines <= 120,
    detail: agentsExists ? `AGENTS.md (${agentsLines}/120 lines)` : "AGENTS.md missing",
  });

  const constraintsExists = existsSync(path.join(rootDir, "CONSTRAINTS.md"));
  checks.push({
    name: "constraints-contract",
    ok: constraintsExists,
    detail: constraintsExists ? "CONSTRAINTS.md present" : "CONSTRAINTS.md missing",
  });

  const plansExists = existsSync(path.join(rootDir, "docs", "plans", "active"));
  checks.push({
    name: "plans-state-source",
    ok: plansExists,
    detail: plansExists ? "docs/plans/active/ present" : "docs/plans/active/ missing",
  });

  return checks;
}

function main(): void {
  const target = process.argv[2] && !process.argv[2].startsWith("--") ? path.resolve(process.argv[2]) : process.cwd();
  const checks = runDoctor(target);
  let allOk = true;
  for (const c of checks) {
    const icon = c.ok ? "PASS" : "FAIL";
    console.log(`[doctor] ${icon} ${c.name}: ${c.detail}`);
    if (!c.ok) allOk = false;
  }
  process.exit(allOk ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
