---
name: diagnose-bug
description: Disciplined root-cause diagnosis loop for bugs and performance regressions: deterministic red reproduction, minimize, hypothesize, instrument, fix, and regression-test.
---

# Diagnose Bug（红灯复现与根因排障）

遇到故障或回归时，立刻停止堆新功能、保留现场证据，禁止盲猜试错。

## 六步闭环

1. **确定性红灯**：先构造能稳定复现问题的最小命令、测试或输入；无法复现时先收集最小复现环境/日志，不盲改代码。
2. **最小化隔离**：不断剥离无关模块，把故障面缩到最小可观测单元。
3. **显式假设**：列出 1–3 个可证伪的根因假设，按验证成本从低到高排序。
4. **观测验证**：通过日志、断点或最小探针验证假设，确认唯一根因。
5. **最小修复**：仅修复根因，不顺手夹带无关重构。
6. **回归锁定**：把步骤 1 的红灯变成永久回归测试并跑通全量测试。
