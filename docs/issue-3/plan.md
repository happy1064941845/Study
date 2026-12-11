# Plan: Issue #3 — 增加视频课程

## 方案概述

复用现有 React + Vite + Tailwind(自定义主题变量) 结构，纯前端静态数据实现外链聚合，不改动后端 API。

## 模块划分与文件

| 文件 | 职责 |
|------|------|
| `src/lib/video.ts` | 视频数据模型 `Video` + 纯函数：URL 校验、筛选/排序、来源列表、播放量格式化、空值占位符 |
| `src/lib/videoData.ts` | 首期 10 条静态视频数据（可维护，部分字段留空验证空值占位） |
| `src/components/VideoCard.tsx` | 卡片：封面/时长/来源/标题/播放量 + 外链跳转与失败提示 |
| `src/pages/Videos.tsx` | 页面：标题说明 + 来源筛选 + 时间排序 + 卡片网格 + 空状态 |
| `src/App.tsx` | 新增 `/videos` 路由 |
| `src/components/AppShell.tsx` | 导航栏新增「视频课程」入口 |
| `src/index.css` | 视频卡片样式与响应式布局 |
| `tests/video.test.ts` | 纯函数单测（数据数量/筛选/排序/URL 校验/播放量格式化） |
| `package.json` | 新增 `test` 脚本（Node 内置 test runner + tsx 运行 TS） |

## 关键设计

- **数据模型**：字段均可选（除 id/title/source），缺失时前端统一渲染 `—` 占位。
- **URL 校验**：`new URL()` 解析，仅放行 `http:`/`https:`，拦截 `javascript:` 等危险协议与空值。
- **筛选/排序**：`filterAndSortVideos(list, { source, sort })`，`sort` 取 `newest`/`oldest`，缺发布时间按 0 处理保持稳定。
- **跳转**：有效链接用 `<a target="_blank" rel="noopener noreferrer">` 保留当前页；无效/缺失链接渲染为提示按钮，点击展示「链接无效或已失效」。

## 测试策略

项目原无测试框架，使用 Node 内置 `node:test` + `tsx`（devDependency 已含）运行 `tests/video.test.ts`，覆盖数据数量、来源筛选、时间排序、URL 校验、播放量格式化。构建验证走现有 `npm run check`（tsc --noEmit）与 `npm run build`。