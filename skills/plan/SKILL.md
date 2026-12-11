---
name: plan
description: Turn confirmed grilling consensus or a clear spec into a four-section execution plan with a vertical-slice DAG in docs/plans/active/. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Plan（四区块垂直切片计划）

将已确认的需求共识冻结为单一状态源，落盘到 `docs/plans/active/YYYY-MM-DD-<topic>.md`（结构见同目录 [exec-plan.md](exec-plan.md)）。

## 必填四区块

1. **`Spec & 边界`**：一句话可验证目标、不变量与 `CONSTRAINTS.md` 约束、可观察结果、明确不做、需求变更追加行。
2. **`垂直切片 DAG`**：按端到端最小行为（Tracer Bullet）切分，禁止按层水平切片；每行必须声明 `切片 | blockedBy | Seam / 验收断言 | 状态`。
3. **`关键决策`**：只写非显而易见的取舍、发现与待升格 ADR 线索。
4. **`Handoff`**：当前落点、已验命令与退出码/未覆盖边界、下一步、回滚与 `git worktree` 隔离信息。

## 纪律

- 不另建 `progress.md` 或 `feature_list.json` 双写状态。
- 每个切片必须可独立验证、可独立回滚。
- 完成后运行 `node workflow/scripts/check-boundary.ts` 确认计划结构合法。
