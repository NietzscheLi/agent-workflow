#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";

export interface SecretFinding {
  file: string;
  line: number;
  rule: string;
}

const SECRET_RULES: Array<{ id: string; pattern: RegExp }> = [
  { id: "github-pat", pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
  { id: "github-fine-pat", pattern: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { id: "aws-access-key", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: "private-key-header", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { id: "openai-key", pattern: /\bsk-[A-Za-z0-9]{24,}\b/ },
];

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "test-results"]);
const SKIP_FILES = new Set(["secret-scan.ts", "gates.test.ts"]);

export function scanTextForSecrets(text: string, relFile: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    for (const rule of SECRET_RULES) {
      if (rule.pattern.test(lines[i])) {
        findings.push({ file: relFile, line: i + 1, rule: rule.id });
      }
    }
  }
  return findings;
}

export function scanDirectoryForSecrets(rootDir: string): SecretFinding[] {
  const findings: SecretFinding[] = [];

  function walk(dir: string): void {
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry)) continue;
      const full = path.join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile() && stat.size < 1_000_000) {
        if (SKIP_FILES.has(entry)) continue;
        const rel = path.relative(rootDir, full);
        const content = readFileSync(full, "utf8");
        findings.push(...scanTextForSecrets(content, rel));
      }
    }
  }

  if (existsSync(rootDir)) walk(rootDir);
  return findings;
}

function main(): void {
  const target = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const findings = scanDirectoryForSecrets(target);
  if (findings.length === 0) {
    console.log("[secret-scan] OK: no plaintext secrets detected.");
    process.exit(0);
  }
  console.error(`[secret-scan] Found ${findings.length} potential secret(s):`);
  for (const f of findings) {
    console.error(`  - ${f.file}:${f.line} (${f.rule})`);
  }
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
