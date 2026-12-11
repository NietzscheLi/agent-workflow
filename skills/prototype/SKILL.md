---
name: prototype
description: Build a throwaway single-file HTML logic demo or toggleable UI variations to answer a design question before writing production code.
---

# Prototype（低成本一次性原型验真）

原型是**为了回答一个具体设计问题而写的一次性代码**，绝不直接演进为生产代码。

## 分支判定

- **逻辑 / 状态机是否顺手**：输出单个可直接打开的独立 HTML 文件（内存状态 + 每次操作后直观渲染完整状态）。
- **页面 / 交互该长什么样**：输出 2–3 套真正差异化（布局、层级、交互流不同，而非仅换配色）的可切换 UI 变体。

## 规则

1. 明确标注 `PROTOTYPE`，不写测试、不做持久层抽象、不做过度美化。
2. 一键可运行（双击 HTML 或单条启动命令）。
3. 结论拍板后，把核心决策记入计划 `关键决策` 或 `GLOSSARY.md`，主分支只保留正式实现，不残留原型垃圾文件。
