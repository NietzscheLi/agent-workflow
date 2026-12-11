# Risk-Tiered Independent Review Rubric

所有评审在只读、全新上下文中运行；严禁把多轴结论合并为一句“总体还行”。

## Axis 1: Spec Reviewer（做对了没有）

1. **切片覆盖**：对照 `docs/plans/active/<task>.md` 的 `Spec & 边界` 与 `垂直切片 DAG`，确认每项承诺都有真实代码/文档落点。
2. **反 Goodhart 实测核验**：确认声明命令真实执行且退出码为 0；拒收空报告、子集过滤、跳过用例、放宽阈值或用 mock/H5 推断真实链路。
3. **边界与契约**：确认 `check-boundary.ts`、`check-constraints.ts`、`secret-scan.ts` 全绿，只读仓零改动。

## Axis 2: Standards Reviewer（写得像样吗）

1. **约定与领域一致**：核对 `CONSTRAINTS.md`、`GLOSSARY.md`、`docs/adr/` 与项目自身编码约定。
2. **Deep Module 深度**：接口简单、复杂度隐藏良好、无浅模块碎片与纯转发 `Middle Man`。
3. **Fowler 异味基线**：`Mysterious Name`、`Duplicated Code`、`Feature Envy`、`Data Clumps`、`Primitive Obsession`、`Repeated Switches`、`Shotgun Surgery`、`Divergent Change`、`Speculative Generality`、`Message Chains`、`Middle Man`、`Refused Bequest`。
4. **基础安全与性能**：输入边界校验、权限判断、明显 N+1 或阻塞热点。

## High-Risk Add-on: Doubt-Driven Disprover

触及认证、资金/账务、数据迁移、跨仓契约或核心架构时，独立上下文按 `CLAIM -> EXTRACT -> DOUBT -> RECONCILE -> STOP` 偏执证伪。

## 裁决输出格式

- **Verdict**：`ACCEPT` | `REJECT`
- **Verified Evidence**：核验过的命令、退出码与关键路径
- **Blocking Findings**：`<file:line>` + 复现方式 + 精确修复要求
- **Uncovered Boundaries**：未覆盖的设备、平台或生产环境边界
