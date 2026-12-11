# Agent Workflow (3-in-1)

工具无关（Host-Agnostic）、平台无关（Tracker-Agnostic）的个人工程 Agent Workflow 技能包，融合了 `harness-workflow`、`addyosmani/agent-skills` 与 `mattpocock/skills` 三家长处。

## 核心原则

1. **代码事实优先**：`当前代码/测试/实测 > 仓库内本地 Markdown > 历史记录`。
2. **工具无关**：不绑定特定 IDE 或 CLI，支持 Gemini Task、`agy` CLI、Claude Code、Codex、Cursor 等多端通过仓库内四区块计划与指针接力。
3. **三层分离与原生自包含**：L1 仓库底座锁边界，L2 显式主流程控节奏，L3 按需专才零常驻上下文税；每个技能所需的原始 `.md` 文档直接放在对应技能目录下，无独立 `templates/` 维护负担。
4. **机械防降标**：用 `CONSTRAINTS.md` + 零依赖 Node 22+ TypeScript 门禁替代脆弱的 shell hooks。

## 目录结构

```text
agent-workflow/
├── AGENTS.md           # <= 120 行仓库地图
├── CONSTRAINTS.md      # 质量底线与反降标契约
├── plugin.json         # 插件发现清单
├── .github/workflows/  # GitHub Actions 门禁 CI
├── references/         # 多宿主安装指南
├── scripts/            # 零依赖 Node 22+ TS 门禁、审计与安装脚本
└── skills/             # 19 个自包含技能目录（SKILL.md + 对应原始 .md 规范/核对表）
```

## 快速开始

详细的多宿主安装说明见 [references/host-setup.md](references/host-setup.md)，双轴评审核对表见 [skills/review/dual-review-rubric.md](skills/review/dual-review-rubric.md)。

### 1. 安装技能到目标仓库或宿主

```bash
node scripts/install-skills.ts /path/to/target-repo --host agents
```

### 2. 初始化目标项目的 L1 底座（支持单仓与多仓工作区）

```bash
node scripts/bootstrap.ts /path/to/target-repo --dry-run
node scripts/bootstrap.ts /path/to/target-repo --mode single-repo
node scripts/bootstrap.ts /path/to/workspace --mode workspace
```

### 3. 日常机械门禁与健康度审计

```bash
npm test
npm run check
npm run check:constraints
node scripts/harness-audit.ts --html test-results/harness-audit.html
```
