---
name: retro
description: Run a post-session retrospective that converts recurring mistakes into mechanical checks, CONSTRAINTS.md rules, or glossary/ADR updates, ordered by severity. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Retro（把失误机械化）

每次重要会话或评审结束后，按严重度从高到低复盘 Agent 环境与流程摩擦，**优先沉淀为机械门禁，其次才是文字规范**。

## 失误分流表

| 失误类型 | 唯一正确落点 |
| --- | --- |
| 机械失误（越界引用、静默压制报错、跳过测试、凭据泄露、失效链接） | **必须**下沉为 Linter 规则、`check-constraints.ts` 或 `check-boundary.ts` 检查 |
| 判断类失误（Seam 切分、领域术语混淆、跨文件风格） | 写入 `GLOSSARY.md`、`CONSTRAINTS.md` 或评审核对点 |
| 信息盲区（复现困难、缺观测句柄） | 补充最小复现命令、日志脱敏工具或 DevTools 验证脚本 |

## 简化原则

同类失误第二次出现时，默认补脚本而非再写一条口头警告；定期审查并删除已不再产生收益的过时约束，防止工作流熵增。
