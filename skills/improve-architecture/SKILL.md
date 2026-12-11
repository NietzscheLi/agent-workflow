---
name: improve-architecture
description: Scan a codebase for shallow-module fragmentation and architectural deepening opportunities, produce a concise visual HTML diagnostic report, and grill the chosen refactor.
---

# Improve Architecture（深模块扫描与架构诊断）

以 **Deep Module（小接口隐藏大复杂度）** 为标尺，识别代码库中的结构性债务。

## 扫描重点

- 浅模块碎片与纯转发 `Middle Man` / 胶水层。
- 跨文件 `Shotgun Surgery`、`Feature Envy`、`Primitive Obsession`、`Repeated Switches`。
- 测试困难的紧耦合边界（缺乏干净 Seam）。

## 交付方式

1. 只读扫描目标目录，识别 3–5 个最高杠杆的加深重构机会。
2. 按需生成一份单文件可视化 HTML 诊断报告（现状依赖图 vs 目标深模块接口 + 风险评级）。
3. 由用户挑中 1 个方向后，再转入 `/grill` 与 `/plan`，不在扫描阶段擅自大改代码。
