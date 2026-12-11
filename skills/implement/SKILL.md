---
name: implement
description: Execute an active four-section plan slice by slice using seam-first TDD, git worktree isolation for parallel slices, and pointer-based handoff. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Implement（垂直切片实施与并发隔离）

消费 `docs/plans/active/<task>.md`，按前沿切片逐片红绿交付。

## 执行流程

1. **基线检查**：先跑 `node workflow/scripts/doctor.ts` 与项目现有测试，确认基线状态。
2. **抓取前沿切片**：仅推进 `blockedBy` 已全部完成的切片。
3. **并发隔离**：
   - 单切片顺序推进：在当前短功能分支（`feat/<name>`）直接实施。
   - 多切片并发：每个并发执行单元必须开独立 `git worktree` 基于同一集成功能分支工作，合并回集成前跑完切片验收。
   - 派发子代理只传指针（计划路径 + 切片 ID + 目标文件 + `CONSTRAINTS.md`），禁止递归 Fork。
4. **编码纪律**：
   - 有测试能力的模块默认走 `tdd`（先写 Seam 红灯测试，再写最小实现，再重构）。
   - 涉及新框架/不熟库 API 时先触发 `source-driven` 查官方文档。
   - 遇到缺陷立即切换 `diagnose-bug` 红灯复现流程。
5. **切片闭环与交接**：每完成一片，更新 DAG 勾选状态与 `Handoff`（真实命令、退出码、未覆盖边界），并运行 `node workflow/scripts/check-constraints.ts`。
