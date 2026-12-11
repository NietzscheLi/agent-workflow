# {{PROJECT_NAME}} Agent Map

## 权威顺序

1. 当前代码、测试与可复现实测（最高权威）。
2. 本仓库 Markdown（`AGENTS.md`、`GLOSSARY.md`、`CONSTRAINTS.md`、`docs/adr/`、`docs/plans/`）。
3. 历史记录与外部参考。

## 上下文路由

- 质量底线与反降标契约：`CONSTRAINTS.md`
- 领域词表：`GLOSSARY.md`（首次术语消歧时创建）
- 难逆架构决策：`docs/adr/`（三门槛满足才创建）
- 活跃任务计划：`docs/plans/active/`

## 验证命令

- 开发/构建：`<填写项目实际命令>`
- 类型/静态检查：`<填写项目实际命令>`
- 测试：`<填写项目实际命令>`
- 工作流门禁：`node workflow/scripts/doctor.ts && node workflow/scripts/check-boundary.ts && node workflow/scripts/check-constraints.ts`

## 硬边界

- `AGENTS.md` 保持 <= 120 行，只写地图与不变量。
- 禁止静默压制类型/Lint 错误或跳过测试；修改 `CONSTRAINTS.md` 需经人工确认。
- 新增依赖、跨仓契约变更、生产/真机验收、代码与文档语义冲突必须停下走 Human Gate。
