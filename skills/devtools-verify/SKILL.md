---
name: devtools-verify
description: Verify frontend UI, DOM state, console errors, network requests, and runtime behavior in a real browser via Chrome DevTools MCP or browser automation.
---

# DevTools Verify（前端真实浏览器验真）

静态构建通过不等于页面能用。涉及 UI 交互、表单状态、路由或接口联调时，必须在真实浏览器中拿到运行证据。

## 验收清单

1. 打开目标页面并走完核心用户路径（含异常输入与空态）。
2. 检查 Console：确认无未捕获异常、React/Vue hydration 警告或运行时错误。
3. 检查 Network：确认关键接口状态码、载荷与错误兜底符合预期，无重复无效请求风暴。
4. 检查布局与交互：确认关键视口下无错位、遮挡、z-index 冲突或焦点丢失。
5. 将真实观察结果与未覆盖设备/浏览器边界写进 `Handoff` 与 PR `Evidence`。
