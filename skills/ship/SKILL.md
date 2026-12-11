---
name: ship
description: Prepare and open a high-signal PR/MR on a trunk-based short branch with AI attribution, minimal visual summary, before/after evidence, and one-way/two-way merge danger call. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Ship（主干短分支与高信息密度交付）

## 合并前硬门禁

1. 确认不在 `main` 上直接推送；若当前在 `main`，先切短分支（`feat/`、`fix/`、`spike/`、`hotfix/`、`revert/`）。
2. 实跑门禁并确认退出码为 0：
   - 项目构建、类型检查与全量测试
   - `node workflow/scripts/check-boundary.ts`
   - `node workflow/scripts/check-constraints.ts`
   - `node workflow/scripts/secret-scan.ts`
3. 复杂任务确认所有切片已勾选，将计划从 `docs/plans/active/` 迁移至 `docs/plans/completed/` 并更新 `Handoff`。

## Commit 与 PR/MR 规范

- Commit 附带当前执行 Agent 的 `Co-authored-by:` trailer。
- PR/MR 正文严格使用 `templates/pr-body.md.tmpl`，必须包含三段：
  1. **Summary**：用最小视觉（文件树 / 调用链 / 关键 diff / 简短 Mermaid）说明结构变化。
  2. **Evidence**：改动前失败或旧现象 vs 改动后真实通过命令/截图 + 明确列出**未覆盖边界**。
  3. **Merge Danger**：标注 **Two-way（易回滚）** 或 **One-way（难逆）**，以及单一核心词的 **Blast Radius**。
- 合并策略默认 Squash-and-Merge 并自动删除已合并短分支。
