---
name: review
description: Run risk-tiered independent review before merge: dual-axis Spec + Standards by default, plus doubt-driven adversarial review for high-risk changes and frontend verification on demand. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Review（风险分档独立评审）

严禁让写代码的同一会话自审放行；所有评审在只读、全新上下文中完成，禁止把多轴结论揉成一句“总体还行”。详细核对清单见 `resources/dual-review-rubric.md`（或仓库 `workflow/references/dual-review-rubric.md`）。

## 分档路由

### 1. 默认常规改动（并行双轴）
- **Spec 轴（做对了没有）**：核对计划 `Spec & 边界`、切片覆盖、真实命令退出码（反 Goodhart：拒收空跑、子集过滤、跳过用例）、边界与反降标门禁结果。
- **Standards 轴（写得像样吗）**：核对 `CONSTRAINTS.md`、词表/ADR 一致性、Deep Module 深度、Fowler 异味基线，以及基础安全与性能隐患。
- 两轴各自独立输出 `ACCEPT` 或 `REJECT`，阻塞项必须附 `<file:line>` 与精确修复要求。

### 2. 高风险改动（强制加码）
触及认证、资金/账务、数据迁移、跨仓契约或核心架构时，追加触发 **`doubt-driven`** 独立上下文反方证伪审查。

### 3. 前端与合并前按需挂载
- 涉及页面交互或状态联动：调用 `devtools-verify` 在真实浏览器中验证 DOM、Console 与 Network。
- Diff 偏臃肿或嵌套较深：调用 `simplify` 做不改行为的结构简化。
- 核心对外页面：按需单开 **`frontend-auditor`** 做 WCAG 2.2 AA 无障碍与 Web 性能专项审计。
