---
name: frontend-auditor
description: Audit core user-facing web pages for WCAG 2.2 AA accessibility and Web Performance (Core Web Vitals, bundle/render bottlenecks) with measured evidence before shipping.
---

# Frontend Auditor（无障碍与 Web 性能专才审计）

仅在**核心对外页面、重要改版或明确存在性能/合规要求**时激活，不在日常内部小改动上默认开启。

## 1. 无障碍审计（WCAG 2.2 AA）

自动化工具（如 axe-core / Lighthouse）只是冒烟检查，必须配合人工核验：

1. **键盘与焦点**：全路径仅用 `Tab` / `Shift+Tab` / `Enter` / `Escape` 可达；弹窗与抽屉具备焦点捕获与关闭后焦点回退；可见焦点环不可被 `outline: none` 吞掉。
2. **语义与标签**：按钮/链接语义正确，表单控件均有显式 `<label>` 或 `aria-label`，图片有合理 `alt`，标题层级不跳级。
3. **对比度与缩放**：正文对比度 >= 4.5:1（大字/UI 图标 >= 3:1），200% 缩放无内容裁切或重叠。

## 2. Web 性能审计（先测后优）

1. **先采集真实指标**：在真实浏览器或构建产物中测量 LCP、INP、CLS、首屏 JS 体积与关键请求瀑布流；禁止无数据盲目优化。
2. **定位真实瓶颈**：重点排查阻塞渲染资源、未拆分大依赖、重复重渲染、无虚拟化长列表、未压缩图片与未缓存热点请求。
3. **验证前后对比**：每项优化必须附带改前与改后的真实测量值，并标明测试环境（设备/网络/视口）与未覆盖边界。
