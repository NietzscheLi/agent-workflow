---
name: grill
description: Run a frontier-round grilling session to resolve every open branch of a design tree before planning or coding, updating GLOSSARY.md and ADRs inline. User-invoked lifecycle entrypoint.
disable-model-invocation: true
---

# Grill（整轮前沿追问与领域建模）

在实施前把设计树上的未决分支问到**没有静默假设**，同步沉淀领域词表与难逆决策。参考格式见同目录 [GLOSSARY.md](GLOSSARY.md) 与 [adr.md](adr.md)。

## 执行步骤

1. **先读现行真相**：先读相关代码、配置、`GLOSSARY.md`、`CONSTRAINTS.md`、`docs/adr/`。能自行查明的事实严禁反问用户。
2. **整轮前沿提问**：沿设计树（目标 → 边界/不变量 → 接口/Seam → 数据/状态 → 验收证据）一次性提出当前全部可问的前沿问题；有依赖的问题留到下一轮。
3. **固定格式**：
   - `❓ **Q1** - **<标题>**：<问题正文>`
   - `➡️ <推荐答案与代价/取舍>`
   - 措辞让用户答“是 / 同意”即等于接受推荐；方便按编号整轮作答。
4. **边问边建模**：
   - 术语冲突立即指出；拍板后当轮写入 `GLOSSARY.md`（仅 1–2 句“它是什么” + `_Avoid_`，禁写实现细节）。
   - 同时满足「难改回、缺上下文会困惑、有真实权衡」三门槛的决定才写入 `docs/adr/NNNN-slug.md`。
5. **确认门**：前沿清空后输出**共识摘要**（目标、核心不变量、关键术语、已决决策、明确不做与未覆盖边界），**等用户确认后再进入 `/plan` 或实施**。
