---
name: tdd
description: Drive feature implementation and bug fixes with a strict red-green-refactor loop at agreed module seams, one vertical slice at a time.
---

# TDD（Seam-First 垂直切片红绿重构）

测试是可观测行为的证明，不是写完代码后的补作业。

## 铁律

1. **红灯先行**：先在约定好的公共 Seam（接口/契约边界，而非内部私有函数）写出最小失败测试，并亲眼确认失败原因正确。
2. **最小绿灯**：只写刚好让测试通过的最简实现，不提前做投机性抽象。
3. **洁净重构**：在全绿保护下消除重复与异味，不改变外部行为。
4. **反作弊**：严禁通过 `.skip`、删断言、mock 掉被测主体或放宽阈值来“凑绿”。
