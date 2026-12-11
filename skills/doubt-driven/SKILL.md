---
name: doubt-driven
description: Subject high-stakes decisions, plans, or diffs to a fresh-context adversarial review biased to disprove assumptions before they stand.
---

# Doubt-Driven Development（高风险反方证伪）

长会话会把未经验证的假设悄悄包装成“事实”。在高风险场景（认证、资金、数据迁移、不可逆变更、跨仓契约）下，强制引入全新上下文的**证伪者**。

## 五步循环

1. **CLAIM**：用 2–3 句写清当前主张，以及“如果它错了会造成什么后果”。
2. **EXTRACT**：剥离冗长推理过程，只提取最小可审查单元（关键 diff / 3–5 句方案 + 必须满足的契约）。
3. **DOUBT**：在**全新上下文**中以“试图推翻该主张”的立场进行对抗审查（专门寻找竞态、边界空值、幂等失效、权限绕过、不可逆数据损坏）。
4. **RECONCILE**：逐条核对反方发现，区分真实阻塞、可接受权衡与误报。
5. **STOP**：达到以下任一条件即停止——无实质阻塞、满 3 轮、或用户显式拍板覆盖。

> 禁止在子代理内部递归触发本技能；若处于嵌套环境无法开全新上下文，须显式声明为降级自检并交由主会话或用户确认。
