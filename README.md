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

## 19 个模块化技能

### L1 路由底座（1 个）
- [`core-workflow`](skills/core-workflow/SKILL.md)：核心不变量、Tier 0/1/2 分流、指针通信与 Human Gate（内置 `AGENTS.md`、`CONSTRAINTS.md`、`GLOSSARY-MAP.md`）。

### L2 显式主流程（7 个，均设 `disable-model-invocation: true`）
- [`grill`](skills/grill/SKILL.md)：整轮前沿追问 + 边问边写 `GLOSSARY.md` / ADR + 确认门（内置 `GLOSSARY.md`、`adr.md`）。
- [`wayfind`](skills/wayfind/SKILL.md)：超大型模糊任务的本地 Markdown 决策地图（内置 `wayfinder-map.md`）。
- [`plan`](skills/plan/SKILL.md)：冻结 `Spec & 边界` 并拆四区块垂直切片 DAG（内置 `exec-plan.md`）。
- [`implement`](skills/implement/SKILL.md)：逐片 Seam-first 实施、并发 `git worktree` 隔离与指针交接。
- [`review`](skills/review/SKILL.md)：风险分档独立评审（内置 `dual-review-rubric.md`）。
- [`ship`](skills/ship/SKILL.md)：单主干短分支、AI 署名与视觉/证据/单双向门 PR/MR（内置 `pr-body.md`）。
- [`retro`](skills/retro/SKILL.md)：会话复盘，优先下沉为 TS 门禁或 `CONSTRAINTS.md` 条款。

### L3 按需战术与专才（11 个）
- 探索与设计：[`prototype`](skills/prototype/SKILL.md)、[`idea-refine`](skills/idea-refine/SKILL.md)、[`improve-architecture`](skills/improve-architecture/SKILL.md)
- 编码与排障：[`tdd`](skills/tdd/SKILL.md)、[`diagnose-bug`](skills/diagnose-bug/SKILL.md)、[`source-driven`](skills/source-driven/SKILL.md)
- 验真与收口：[`doubt-driven`](skills/doubt-driven/SKILL.md)、[`devtools-verify`](skills/devtools-verify/SKILL.md)、[`simplify`](skills/simplify/SKILL.md)、[`frontend-auditor`](skills/frontend-auditor/SKILL.md)、[`writing-for-agents`](skills/writing-for-agents/SKILL.md)

## 快速开始

详细的多宿主安装说明见 [references/host-setup.md](references/host-setup.md)。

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
