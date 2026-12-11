# Multi-Host Setup Guide

本仓库采用开放 `SKILL.md` 规范与零依赖 Node 22+ TypeScript 门禁，不绑定特定 Agent 工具。

## 方式一：内置跨宿主安装脚本（推荐，零外部依赖）

```bash
# 通用 .agents/skills/（适配多 Agent 仓库）
node scripts/install-skills.ts /path/to/target-repo --host agents

# 按宿主安装（claude | codex | cursor | gemini）
node scripts/install-skills.ts /path/to/target-repo --host codex
node scripts/install-skills.ts /path/to/target-repo --host gemini

# 仅安装部分技能
node scripts/install-skills.ts /path/to/target-repo --host agents --only core-workflow,grill,plan,implement,review,ship
```

## 方式二：各主流宿主原生方式

- **Open Skills CLI**：`npx skills add NietzscheLi/agent-workflow`
- **Antigravity CLI (`agy`)**：本地克隆后执行 `agy plugin install /path/to/agent-workflow`。若遇到 `agy 1.1.x` legacy command 转换不可见问题，直接按命名空间调用技能名（如 `/agent-workflow:grill`）。
- **Gemini Task / Web**：直接引用目标仓库中的 `AGENTS.md`、`CONSTRAINTS.md` 与 `docs/plans/active/<task>.md` 接力执行，无需额外插件安装。

## 目标仓库初始化 L1 底座

```bash
node scripts/bootstrap.ts /path/to/target-repo --dry-run
node scripts/bootstrap.ts /path/to/target-repo
```
