import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { scanDiffForConstraints } from "./check-constraints.ts";
import { checkWorkspaceBoundary } from "./check-boundary.ts";
import { scanTextForSecrets } from "./secret-scan.ts";
import { bootstrapRepo } from "./bootstrap.ts";
import { checkMarkdownLinks, searchDocs } from "./docs-workflow.ts";
import { validateSkillsDir } from "./validate-skills.ts";
import { installSkills } from "./install-skills.ts";
import { auditHarness, renderAuditHtml } from "./harness-audit.ts";

const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("check-constraints flags silent suppressions and skipped tests", () => {
  const diff = [
    "+++ b/src/app.ts",
    "@@ -1,0 +1,4 @@",
    "+// @ts-ignore",
    "+// eslint-disable-next-line no-explicit-any",
    "+it.skip('flaky', () => {});",
    "+throw new Error('not implemented');",
  ].join("\n");

  const violations = scanDiffForConstraints(diff);
  const rules = violations.map((v) => v.rule).sort();
  assert.deepEqual(rules, [
    "lint-suppression",
    "skipped-test",
    "ts-suppression",
    "unimplemented-stub",
  ]);
});

test("check-constraints allows explicit constraint-waiver and flags CONSTRAINTS.md edits as human-gate", () => {
  const diff = [
    "+++ b/src/app.ts",
    "@@ -1,0 +1,1 @@",
    "+// @ts-expect-error constraint-waiver: upstream type bug #123",
    "+++ b/CONSTRAINTS.md",
    "@@ -1,0 +1,1 @@",
    "+relaxed bar",
  ].join("\n");

  const violations = scanDiffForConstraints(diff);
  assert.equal(violations.length, 1);
  assert.equal(violations[0].rule, "constraints-file-modified");
  assert.equal(violations[0].severity, "human-gate");
});

test("check-boundary validates AGENTS.md length, active plans, and dirty readonly subrepos", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "aw-boundary-"));
  try {
    writeFileSync(path.join(tmp, "AGENTS.md"), "line\n".repeat(130), "utf8");
    mkdirSync(path.join(tmp, "docs/plans/active"), { recursive: true });
    writeFileSync(
      path.join(tmp, "docs/plans/active/2026-12-11-demo.md"),
      "---\nid: demo\nstatus: active\n---\n# Demo\n## Spec & 边界\n",
      "utf8",
    );

    const roRepo = path.join(tmp, "projects", "legacy-ref");
    mkdirSync(roRepo, { recursive: true });
    execFileSync("git", ["init"], { cwd: roRepo, stdio: "ignore" });
    writeFileSync(path.join(roRepo, "dirty.txt"), "oops\n", "utf8");

    const issues = checkWorkspaceBoundary(tmp, { readonlyRepos: ["legacy-ref"] });
    const codes = new Set(issues.map((i) => i.code));
    assert.ok(codes.has("agents-too-long"));
    assert.ok(codes.has("missing-plan-section"));
    assert.ok(codes.has("readonly-repo-dirty"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("secret-scan catches GitHub PAT and private keys", () => {
  const fakePat = "ghp_" + "A1b2C3d4E5f6G7h8I9j0K1L2";
  const findings = scanTextForSecrets(`TOKEN=${fakePat}\n`, "config.env");
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "github-pat");
});

test("bootstrap supports single-repo and workspace modes with full templates and references", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "aw-boot-"));
  try {
    writeFileSync(path.join(tmp, "AGENTS.md"), "# Existing\n", "utf8");
    const res = bootstrapRepo(tmp, SOURCE_ROOT, {
      dryRun: false,
      projectName: "demo-ws",
      mode: "workspace",
    });
    assert.ok(res.skipped.includes("AGENTS.md"));
    assert.ok(res.created.includes("CONSTRAINTS.md"));
    assert.ok(res.created.includes("GLOSSARY-MAP.md"));
    assert.ok(existsSync(path.join(tmp, "workflow/scripts/harness-audit.ts")));
    assert.ok(existsSync(path.join(tmp, "workflow/templates/adr.md.tmpl")));
    assert.ok(existsSync(path.join(tmp, "workflow/references/dual-review-rubric.md")));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("docs-workflow detects broken relative links and searches markdown content", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "aw-docs-"));
  try {
    writeFileSync(path.join(tmp, "README.md"), "# Hi\nSee [Missing](./nope.md) and unique-token-xyz.\n", "utf8");
    const issues = checkMarkdownLinks(tmp);
    assert.equal(issues.length, 1);
    assert.equal(issues[0].target, "./nope.md");

    const hits = searchDocs(tmp, "unique-token-xyz");
    assert.equal(hits.length, 1);
    assert.equal(hits[0].file, "README.md");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("validate-skills verifies all 19 bundled skills pass L1/L2/L3 invocation rules", () => {
  const issues = validateSkillsDir(path.join(SOURCE_ROOT, "skills"));
  assert.deepEqual(issues, []);
});

test("install-skills bundles required templates and references into standalone skill resources/", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "aw-install-"));
  try {
    const res = installSkills(tmp, SOURCE_ROOT, { host: "agents", only: ["plan", "review", "frontend-auditor"] });
    assert.deepEqual(res.installed, ["frontend-auditor", "plan", "review"]);
    assert.ok(existsSync(path.join(tmp, ".agents/skills/plan/resources/exec-plan.md.tmpl")));
    assert.ok(existsSync(path.join(tmp, ".agents/skills/review/resources/dual-review-rubric.md")));
    assert.ok(existsSync(path.join(tmp, ".agents/skills/frontend-auditor/SKILL.md")));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("harness-audit computes skeleton score, maturity tier, and HTML report", () => {
  const report = auditHarness(SOURCE_ROOT);
  assert.equal(report.skeletonScore, 94);
  assert.equal(report.maturity, "unit");
  const html = renderAuditHtml(report);
  assert.ok(html.includes("Harness Audit Report"));
  assert.ok(html.includes("94 / 100"));
});
