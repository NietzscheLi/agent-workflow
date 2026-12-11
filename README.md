# Agent Workflow (3-in-1)

工具无关（Host-Agnostic）、平台无关（Tracker-Agnostic）的个人工程 Agent Workflow 技能包，融合了 `harness-workflow`、`addyosmani/agent-skills` 与 `mattpocock/skills` 三家长处。

## 核心原则

1. **代码事实优先**：`当前代码/测试/实测 > 仓库内本地 Markdown > 历史记录`。
2. **工具无关**：不绑定特定 IDE 或 CLI，支持 Gemini Task、`agy` CLI、Claude Code、Codex、Cursor 等多端通过仓库内四区块计划与指针接力。
3. **三层分离**：L1 仓库底座锁边界，L2 显式主流程控节奏，L3 按需专才零常驻上下文税。
4. **机械防降标**：用 `CONSTRAINTS.md` + 零依赖 Node 22+ TypeScript 门禁替代脆弱的 shell hooks。

## 目录结构

```text
agent-workflow/
├── AGENTS.md           # <= 120 行仓库地图
├── CONSTRAINTS.md      # 质量底线与反降标契约
├── plugin.json         # 插件发现清单
├── .github/workflows/  # GitHub Actions 门禁 CI
├── references/         # 双轴评审核对表 & 多宿主安装指南
├── templates/          # L1 仓库底座模板（AGENTS / GLOSSARY / CONSTRAINTS / Plan / Wayfinder / PR）
├── scripts/            # 零依赖 Node 22+ TS 门禁与安装脚本（bootstrap / install-skills / doctor / check-constraints / check-boundary / docs-workflow / validate-skills / secret-scan）
└── skills/             # 18 个模块化 SKILL.md（1 个 L1 路由 + 7 个 L2 显式流程 + 10 个 L3 按需专才）
```

## 快速开始

详细的多宿主安装说明见 [references/host-setup.md](references/host-setup.md)，评审细则见 [references/dual-review-rubric.md](references/dual-review-rubric.md)。

### 1. 安装技能到目标仓库或宿主

```bash
# 零依赖内置安装脚本（支持 agents / claude / codex / cursor / gemini）
node scripts/install-skills.ts /path/to/target-repo --host agents

# 或使用 open skills CLI / agy plugin
npx skills add NietzscheLi/agent-workflow
agy plugin install /path/to/agent-workflow
```

### 2. 初始化目标项目的 L1 底座

```bash
node scripts/bootstrap.ts /path/to/target-repo --dry-run
node scripts/bootstrap.ts /path/to/target-repo
```

### 3. 日常机械门禁

```bash
npm test
npm run check
npm run check:constraints
```
