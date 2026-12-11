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
├── templates/          # L1 仓库底座模板（AGENTS / GLOSSARY / CONSTRAINTS / Plan / Wayfinder / PR）
├── scripts/            # 零依赖 Node 22+ TS 门禁（bootstrap / doctor / check-constraints / check-boundary / secret-scan）
└── skills/             # 18 个模块化 SKILL.md（1 个 L1 路由 + 7 个 L2 显式流程 + 10 个 L3 按需专才）
```

## 技能清单

### L1 路由底座
- `core-workflow`：核心不变量、Tier 0/1/2 分流、指针通信与 Human Gate。

### L2 显式主流程（User-Invoked Only）
- `grill`：整轮前沿追问 + 边问边建 `GLOSSARY.md` / ADR + 确认门。
- `wayfind`：超大型模糊任务的本地 Markdown 决策地图。
- `plan`：冻结 `Spec & 边界` 并拆分四区块垂直切片 DAG。
- `implement`：逐片 Seam-first 实施、并发 `git worktree` 隔离与指针交接。
- `review`：按风险分档评审（双轴并行 / 高风险 `doubt-driven` / 前端实测与简化）。
- `ship`：单主干短分支、AI 署名与视觉/证据/单双向门 PR/MR。
- `retro`：会话复盘，优先下沉为 TS 门禁或 `CONSTRAINTS.md` 条款。

### L3 按需战术与专才
- `prototype`、`idea-refine`、`improve-architecture`、`tdd`、`diagnose-bug`、`source-driven`、`doubt-driven`、`devtools-verify`、`simplify`、`writing-for-agents`。

## 安装与使用

### 1. 安装技能到任意 Agent 宿主

```bash
# 方式 A：通过 open skills CLI（支持 70+ Agent）
npx skills add NietzscheLi/agent-workflow

# 方式 B：Antigravity CLI（本地克隆后安装）
agy plugin install /path/to/agent-workflow

# 方式 C：Gemini CLI / Claude Code / Codex / 任意仓库本地拷贝
cp -r /path/to/agent-workflow/skills/* <target-repo>/.agents/skills/
```

### 2. 初始化目标项目的 L1 底座

```bash
# 先只读预览
node scripts/bootstrap.ts /path/to/target-repo --dry-run

# 执行无破坏初始化（不会覆盖已有文件）
node scripts/bootstrap.ts /path/to/target-repo
```

### 3. 日常机械门禁

```bash
node workflow/scripts/doctor.ts
node workflow/scripts/check-boundary.ts
node workflow/scripts/check-constraints.ts
node workflow/scripts/secret-scan.ts
```
