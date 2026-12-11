## Summary

<!-- 用最小可视化表达改动：文件树 / 调用链 / diff 片段 / 简短 Mermaid -->

```text
<最小结构或调用变更摘要>
```

## Evidence

- **Before:** `<复现失败命令/截图/现象>`
- **After:** `<实测通过命令、退出码 0 / 截图>`
- **Uncovered:** `<明确列出未在真机/生产/外部环境覆盖的边界>`

## Merge Danger

- **Door:** `<Two-way（易回滚） | One-way（难逆/涉及迁移或破坏性契约）>`
- **Blast Radius:** `<单一核心词：Local / Feature / Shared-UI / Schema / Auth>`
- **Notes:** `<关键回滚方式或影响说明>`

## Attribution

- Executed with `<Agent Name / Model>`
