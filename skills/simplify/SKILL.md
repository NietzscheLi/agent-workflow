---
name: simplify
description: Simplify working code for clarity, lower nesting, and reduced duplication without changing observable behavior.
---

# Simplify（不改行为的代码简化）

代码“能跑”之后，再做一次克制的减法：追求清晰可读，而非炫技。

## 原则

1. **行为绝对不变**：简化前后全部现有测试必须保持全绿，不顺手改需求或改公共契约。
2. **优先减法**：优先消除深层嵌套（早返回）、重复分支、冗余中间变量与过度抽象的包装层。
3. **只动相关范围**：聚焦本轮改动触及的函数与模块，不做跨仓库无关格式化噪音。
4. **保留清晰度**：若合并逻辑会让可读性变差，宁可保留直白写法。
