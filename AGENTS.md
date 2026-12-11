# Agent Workflow Repo Map

本仓库是工具无关（Host-Agnostic）的三合一 Agent Workflow 技能包与门禁源码。

## 权威顺序

1. 当前代码、测试与可复现实测（最高权威）。
2. 本仓库 Markdown（`AGENTS.md`、`CONSTRAINTS.md`、`references/`、`docs/plans/`、`skills/*/SKILL.md`）。
3. 历史记录与外部参考。

## 目录路由

- `skills/`：19 个模块化技能（L1 路由 1 个 + L2 显式主流程 7 个 + L3 按需专才 11 个）。
- `templates/`：单仓与多仓工作区 L1 底座模板（含 ADR 与 `GLOSSARY-MAP`）。
- `references/`：评审核对表（[dual-review-rubric.md](references/dual-review-rubric.md)）与多宿主安装指南（[host-setup.md](references/host-setup.md)）。
- `scripts/`：零依赖 Node 22+ TypeScript 门禁、健康度审计、安装脚本与测试。
- `docs/plans/{active,completed,deferred,superseded}/`：复杂变更的唯一任务状态源。

## 硬边界

- `AGENTS.md` 严禁超过 120 行；只写路由与不变量，不堆砌手册。
- `scripts/*.ts` 保持零第三方依赖与 Node 22+ 可擦除语法。
- 任何改动合入前必须运行 `npm test`、`npm run check` 与 `npm run check:constraints`，不得静默弱化 `CONSTRAINTS.md`。
- 禁止直接推送 `main`；走短分支 + Squash-and-Merge + AI 署名。
