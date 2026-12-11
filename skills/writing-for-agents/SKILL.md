---
name: writing-for-agents
description: Author and maintain concise, high-signal SKILL.md files, AGENTS.md maps, and pointer-based docs optimized for AI coding agents.
---

# Writing for Agents（写给 Agent 的文档纪律）

写给 Agent 的文档不是给人类看的教材，而是**低噪声、可路由、可验证的操作协议**。

## 核心规则

1. **短入口 + 指针**：`AGENTS.md` <= 120 行；细节下沉到独立文件并用路径指针引用，禁止多处复制同一份规则导致漂移。
2. **明确触发边界**：每个 `SKILL.md` 的 `description` 必须写清“何时用”与“何时不用”；流程主入口显式标记 `disable-model-invocation: true`。
3. **行为优先于说教**：用可执行的检查清单、命令与明确退出条件，代替“请仔细思考、保持高质量”之类的空话。
4. **机械化优先**：凡是能写成 `scripts/*.ts` 门禁的约束，绝不只停留在 Markdown 叮嘱里。
