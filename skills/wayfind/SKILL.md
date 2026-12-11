---
name: wayfind
description: Map an oversized, multi-session ambiguous initiative as a local Markdown decision graph (wayfinder-map) and resolve blocking decisions one by one until ready to slice. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Wayfind（超大型模糊任务本地决策地图）

当任务规模超出单次会话且方向仍在迷雾中时，先探路画图，不直接写业务代码。

## 核心规则

1. **只产决策，不抢跑实施**：每个节点是一个需要拍板的决策问题，而非开发任务。
2. **本地单一索引**：在 `docs/plans/active/YYYY-MM-DD-<topic>-wayfinder.md` 维护决策地图（结构见同目录 [wayfinder-map.md](wayfinder-map.md)），按节点名称而非裸编号引用。
3. **索引与详情分离**：地图只保留决策摘要与指针；长调研结果另存为独立 Markdown，地图仅链接它。
4. **前沿推进**：每轮聚焦当前无阻塞的 1–2 个前沿决策节点，结合代码调研、`/grill` 或 `prototype` 关闭它，并把结论写回地图的 `已决共识摘要` 与 `Handoff`。
5. **出口条件**：当通往终点的所有关键决策均已关闭，将地图标记为 `completed`，切分为一个或多个标准四区块计划进入 `/plan`。
