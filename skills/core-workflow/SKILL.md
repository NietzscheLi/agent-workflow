---
name: core-workflow
description: Core routing map and non-negotiable invariants for the host-agnostic 3-in-1 agent engineering workflow. Use when starting work in a repo, choosing between Tier 0/1/2 execution paths, handing off between different AI agents, or checking Human Gate rules.
---

# Core Workflow (L1 Router)

工具无关（Host-Agnostic）、平台无关（Tracker-Agnostic）的三合一工程协作底座。

## 权威顺序

1. **当前代码、测试与可复现实测**（最高权威）。
2. **仓库内本地 Markdown**（`AGENTS.md`、`GLOSSARY.md`、`CONSTRAINTS.md`、`docs/adr/`、`docs/plans/`）。
3. **历史记录与外部参考**。

代码事实与文档冲突时，以实测证据为准并立即交由用户拍板，禁止静默覆盖。

## 三档任务分流

| 档位 | 适用场景 | 执行路径 |
| --- | --- | --- |
| **Tier 0 轻量闭环** | 单模块、单会话、无跨仓契约、需求清晰 | 免建计划 → 查代码与 `CONSTRAINTS.md` → 实施 → 跑项目测试 + `check-constraints.ts` / `check-boundary.ts` |
| **Tier 1 标准垂直切片** | 多模块、有歧义、UI/接口变更 | `/grill` → 确认门 → `/plan` → `/implement` → `/review` → `/ship` |
| **Tier 2 超大模糊探索** | 超出单会话承载、存在多个未解架构分支 | `/wayfind`（本地决策地图）→ 逐点收敛 → 切分为 Tier 1 执行 |

## 跨 Agent 交接协议

- 唯一交接面：`AGENTS.md` → `GLOSSARY.md` → `CONSTRAINTS.md` → `docs/plans/active/<task>.md` 的 `Handoff` 区块。
- 指针通信：派发子代理或跨端接力只传「目标、文件路径指针、切片 ID、验收断言」，禁止反复拷贝整段规范。
- 单层子代理：禁止递归 Fork。

## 强制 Human Gate

遇到以下五类情况，任何 Agent 必须停下等人工拍板：
1. 新增第三方依赖。
2. 跨仓库接口/契约变更。
3. 修改或放宽 `CONSTRAINTS.md` 阈值。
4. 生产发布或真机/外部环境验收。
5. 代码事实与领域词表/文档存在语义冲突。
