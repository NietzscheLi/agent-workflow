---
name: source-driven
description: Ground framework, library, and API implementation decisions in current official documentation rather than stale memory.
---

# Source-Driven Development（官方文档溯源）

训练记忆会过时。凡涉及框架主版本升级、不熟悉的 SDK、安全/认证 API 或配置 schema 时，先查官方一手文档再写代码。

## 纪律

1. 明确锁定当前项目 `package.json` / 锁文件中的真实版本号。
2. 优先查阅官方文档、源码类型定义（`node_modules/` 中的 `.d.ts`）或官方迁移指南，拒绝二手过时博客。
3. 关键 API 选型在计划 `关键决策` 或注释中注明对应版本与依据来源。
4. 若文档与本地运行实测不一致，以实测结果为准并显式记录差异。
