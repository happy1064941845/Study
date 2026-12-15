# Plan: Issue #9 — 新增学习获得积分机制

## 方案概述

在现有「Express 路由 + JSON 持久化 + zustand 前端」框架上扩展：后端为 `Progress` 增加积分与视频完成字段、新增「完成视频」接口；前端在视频卡片增加完成标记，在设置页与顶栏展示累计积分。

## 模块划分与文件

| 文件 | 职责 |
|------|------|
| `shared/videos.ts` | 视频数据（前后端共享）+ `videoIds`/`isKnownVideo` 校验口径 |
| `shared/points.ts` | 积分纯函数：`normalizeProgress` 兜底 + `awardVideoPoints` 幂等 +10 |
| `shared/types.ts` | `Progress` 增加 `points`、`completedVideoIds` |
| `api/db.ts` | `getProgress` 初始化并兜底新字段 |
| `api/routes/videos.ts` | `POST /api/videos/:videoId/complete`（登录校验、幂等 +10、saveDb） |
| `api/app.ts` | 注册 `/api/videos` 路由 |
| `src/lib/video.ts` / `src/lib/videoData.ts` | `Video` 类型与视频数据改为从 shared 复用 |
| `src/lib/api.ts` | 新增 `completeVideo(videoId)` 封装 |
| `src/components/VideoCard.tsx` | 「完成观看」按钮与已完成态 |
| `src/components/AppShell.tsx` | 顶栏用户区加积分 chip |
| `src/pages/SettingsPage.tsx` | 「我的积分」区块 |
| `src/index.css` | 卡片完成行样式 |
| `tests/points.test.ts` | 积分发放 / 幂等 / 兜底纯函数 + 401/404 集成用例 |
| `package.json` | `test` 脚本纳入 `tests/points.test.ts` |

## 关键设计

- **数据模型**：积分属学习成就，与 `completedLessonIds` 同域，落在 `Progress` 上。
- **幂等**：后端 `completedVideoIds` 判重，已计入则不重复 +10。
- **旧数据兜底**：`normalizeProgress` 把缺失的 `points`/`completedVideoIds` 修复为 `0`/空数组，`getProgress` 读取时自动应用并持久化。
- **videoId 校验**：视频原为前端静态数据，现将数据上移到 `shared/videos.ts`，后端用同一份 id 清单校验，未知 id 返回 404。
- **展示**：顶栏积分 chip + 设置页「我的积分」区块（无独立个人中心页，复用现有位置）。

## 测试策略

沿用 Node 内置 `node:test` + `tsx`。新增 `tests/points.test.ts`：
- 纯函数：+10、重复不重复计分、累计叠加、旧数据兜底、videoId 判定；
- 集成（起真实 express 应用）：未登录 401、无效 videoId 404、完成 +10、重复不重复计分、累计叠加。
构建验证走现有 `npm run check`（tsc --noEmit）与 `npm run build`。