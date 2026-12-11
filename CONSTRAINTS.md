# Quality Constraints

本文件定义本仓库的质量底线，由 `scripts/check-constraints.ts` 机械检查。修改本文件阈值属于 **Human Gate**，必须经人工确认。

## Floor（不可静默突破）

- 禁止在 diff 中新增无豁免说明的 `@ts-ignore`、`@ts-expect-error`、`@ts-nocheck`。
- 禁止在 diff 中新增无豁免说明的 `eslint-disable`、`biome-ignore`、`oxlint-disable`。
- 禁止跳过、注释或删除现有测试（`.skip(`、`xit(`、`xdescribe(`、`test.todo(`）。
- 禁止提交未实现占位桩（`throw new Error("not implemented")`、`TODO: implement`）。
- 如确需例外，必须在同行附带 `constraint-waiver: <原因>` 并说明消除条件。

## Project Bar

- 所有门禁脚本保持零运行时依赖，支持 `node scripts/<name>.ts` 直接运行。
- `AGENTS.md` 行数 <= 120 行。
- 每个 `skills/*/SKILL.md` 必须包含合法 YAML frontmatter（`name`、`description`）。
- 每次提交前 `npm test` 与 `npm run check` 必须退出码为 0。
