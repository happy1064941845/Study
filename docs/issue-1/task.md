# Issue #1 任务拆解

| # | 任务 | 产物 | 状态 |
|---|------|------|------|
| 1 | 变量层：`:root/.dark`、`.light`、`.green` 三套同名语义变量；主题块外字面量全部改为变量 | `src/index.css` | 完成 |
| 2 | 主题选择器样式 `.theme-option` / `.theme-swatch` | `src/index.css` | 完成 |
| 3 | Hook：`Theme` 三态、模块 store + `useSyncExternalStore`、`setTheme` / `toggleTheme`、持久化 | `src/hooks/useTheme.ts` | 完成 |
| 4 | 顶层挂载主题，覆盖登录页等独立路由 | `src/App.tsx` | 完成 |
| 5 | 设置页「外观主题」区块（三选一、当前项高亮、色板缩略） | `src/pages/SettingsPage.tsx` | 完成 |
| 6 | Tailwind 语义色改为消费 CSS 变量 | `tailwind.config.js` | 完成 |
| 7 | 验收：`npm run check` / `npm run build` / `npm run lint` 基线对比 | 命令输出 | 完成 |
| 8 | 验收：三套主题变量名一致、主题块外无颜色字面量、WCAG 对比度 ≥ 4.5:1 | 校验脚本输出 | 完成 |

## 验收命令

```bash
npm run check     # tsc --noEmit
npm run build     # tsc -b && vite build
npm run lint      # 与基线对比，本次改动新增 0 条
```