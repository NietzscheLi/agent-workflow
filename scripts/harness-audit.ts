#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export type MaturityLevel = "none" | "static" | "unit" | "e2e" | "contract";

export interface SubsystemScore {
  name: string;
  score: number;
  max: number;
  detail: string;
}

export interface HarnessAuditReport {
  root: string;
  skeletonScore: number;
  skeletonMax: number;
  weakestSubsystem: string;
  maturity: MaturityLevel;
  subsystems: SubsystemScore[];
}

function isPlaceholderScript(cmd: string | undefined): boolean {
  if (!cmd) return true;
  const trimmed = cmd.trim();
  return trimmed.length === 0 || /no test specified/i.test(trimmed) || /^exit\s+1\b/.test(trimmed);
}

export function detectMaturity(rootDir: string): MaturityLevel {
  const casesPath = path.join(rootDir, "docs", "test-cases", "cases.json");
  if (existsSync(casesPath)) return "contract";

  const pkgPath = path.join(rootDir, "package.json");
  if (!existsSync(pkgPath)) return "none";

  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { scripts?: Record<string, string> };
    const scripts = pkg.scripts ?? {};
    const hasE2e = !isPlaceholderScript(scripts["test:e2e"] ?? scripts.e2e);
    if (hasE2e) return "e2e";
    const hasUnit = !isPlaceholderScript(scripts.test ?? scripts["test:unit"]);
    if (hasUnit) return "unit";
    const hasStatic = !isPlaceholderScript(scripts.lint ?? scripts.typecheck ?? scripts.build ?? scripts.check);
    if (hasStatic) return "static";
    return "none";
  } catch {
    return "none";
  }
}

export function auditHarness(rootDir: string): HarnessAuditReport {
  const subsystems: SubsystemScore[] = [];

  // 1. Entry
  const agentsPath = path.join(rootDir, "AGENTS.md");
  const agentsExists = existsSync(agentsPath);
  const agentsLines = agentsExists ? readFileSync(agentsPath, "utf8").split(/\r?\n/).length : 0;
  const entryScore = agentsExists ? (agentsLines <= 120 ? 20 : 10) : 0;
  subsystems.push({
    name: "entry",
    score: entryScore,
    max: 20,
    detail: agentsExists ? `AGENTS.md (${agentsLines}/120 lines)` : "AGENTS.md missing",
  });

  // 2. State
  const hasSinglePlans = existsSync(path.join(rootDir, "docs", "plans", "active"));
  const hasWsPlans = existsSync(path.join(rootDir, "docs", "workspace", "plans", "active"));
  const stateScore = hasSinglePlans || hasWsPlans ? 20 : 0;
  subsystems.push({
    name: "state",
    score: stateScore,
    max: 20,
    detail: hasSinglePlans || hasWsPlans ? "active plans directory present" : "plans/active missing",
  });

  // 3. Quality Bar
  const hasConstraints = existsSync(path.join(rootDir, "CONSTRAINTS.md"));
  const barScore = hasConstraints ? 20 : 0;
  subsystems.push({
    name: "quality-bar",
    score: barScore,
    max: 20,
    detail: hasConstraints ? "CONSTRAINTS.md present" : "CONSTRAINTS.md missing",
  });

  // 4. Mechanical Gates
  const gateDirs = [path.join(rootDir, "workflow", "scripts"), path.join(rootDir, "scripts")];
  const gateFiles = ["doctor.ts", "check-boundary.ts", "check-constraints.ts", "secret-scan.ts"];
  const foundGates = gateFiles.filter((f) => gateDirs.some((d) => existsSync(path.join(d, f))));
  const gatesScore = Math.round((foundGates.length / gateFiles.length) * 20);
  subsystems.push({
    name: "gates",
    score: gatesScore,
    max: 20,
    detail: `${foundGates.length}/${gateFiles.length} core TS gates present`,
  });

  // 5. Verification Maturity
  const maturity = detectMaturity(rootDir);
  const maturityScoreMap: Record<MaturityLevel, number> = {
    none: 0,
    static: 8,
    unit: 14,
    e2e: 18,
    contract: 20,
  };
  subsystems.push({
    name: "verification",
    score: maturityScoreMap[maturity],
    max: 20,
    detail: `maturity=${maturity}`,
  });

  const skeletonScore = subsystems.reduce((sum, s) => sum + s.score, 0);
  const skeletonMax = subsystems.reduce((sum, s) => sum + s.max, 0);
  const weakest = [...subsystems].sort((a, b) => a.score / a.max - b.score / b.max)[0];

  return {
    root: rootDir,
    skeletonScore,
    skeletonMax,
    weakestSubsystem: weakest.name,
    maturity,
    subsystems,
  };
}

export function renderAuditHtml(report: HarnessAuditReport): string {
  const rows = report.subsystems
    .map(
      (s) =>
        `<tr><td>${s.name}</td><td>${s.score} / ${s.max}</td><td>${s.detail}</td></tr>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Harness Audit Report</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #111; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
  th, td { border: 1px solid #ddd; padding: 0.6rem; text-align: left; }
  th { background: #f5f5f5; }
  .kpi { display: flex; gap: 1.5rem; margin: 1rem 0; }
  .card { border: 1px solid #ddd; border-radius: 8px; padding: 0.8rem 1rem; }
</style>
</head>
<body>
  <h1>Harness Audit Report</h1>
  <div class="kpi">
    <div class="card"><strong>Skeleton Score</strong><div>${report.skeletonScore} / ${report.skeletonMax}</div></div>
    <div class="card"><strong>Verification Maturity</strong><div>${report.maturity}</div></div>
    <div class="card"><strong>Weakest Subsystem</strong><div>${report.weakestSubsystem}</div></div>
  </div>
  <table>
    <thead><tr><th>Subsystem</th><th>Score</th><th>Detail</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function main(): void {
  const args = process.argv.slice(2);
  const jsonMode = args.includes("--json");
  const htmlIdx = args.indexOf("--html");
  const htmlOut = htmlIdx >= 0 ? args[htmlIdx + 1] : undefined;
  const targetArg = args.find((a, idx) => !a.startsWith("--") && idx !== htmlIdx + 1);
  const rootDir = targetArg ? path.resolve(targetArg) : process.cwd();

  const report = auditHarness(rootDir);
  if (htmlOut) {
    const absHtml = path.resolve(htmlOut);
    mkdirSync(path.dirname(absHtml), { recursive: true });
    writeFileSync(absHtml, renderAuditHtml(report), "utf8");
  }

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[harness-audit] skeleton=${report.skeletonScore}/${report.skeletonMax} maturity=${report.maturity} weakest=${report.weakestSubsystem}`,
    );
    for (const s of report.subsystems) {
      console.log(`  - ${s.name}: ${s.score}/${s.max} (${s.detail})`);
    }
    if (htmlOut) console.log(`[harness-audit] HTML report written to ${htmlOut}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
