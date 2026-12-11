# Quality Constraints

本文件定义本项目的质量底线，由 `workflow/scripts/check-constraints.ts` 机械校验。任何放宽阈值或修改本文件的变更都属于 **Human Gate**。

## Floor（默认阻断，不可静默突破）

- 禁止新增无豁免说明的 `@ts-ignore`、`@ts-expect-error`、`@ts-nocheck`。
- 禁止新增无豁免说明的 `eslint-disable`、`biome-ignore`、`oxlint-disable`。
- 禁止跳过、注释或删除现有测试（`.skip(`、`xit(`、`xdescribe(`、`test.todo(`）。
- 禁止提交未实现占位桩（`throw new Error("not implemented")`、`TODO: implement`）。
- 确需例外必须在同行附带 `constraint-waiver: <原因>`。

## Project Bar（按项目实情填写，默认基线）

- 类型检查与 Lint：零新增错误。
- 新增核心逻辑：至少覆盖 1 条端到端 Seam 回归用例。
- 前端关键页面（如适用）：浏览器无未捕获 Console / Network 5xx 错误。
- 安全基线：禁止提交任何明文凭据或未脱敏生产数据。
