# Issue #1 方案设计：CSS 变量 + 主题 class

## 核心思路

用「主题 class + 同名 CSS 变量」驱动全站配色，组件只消费语义变量，切换 `html` 上的
`light` / `dark` / `green` class 即完成换肤，无需逐组件改造 Tailwind `dark:` 变体。

## 实现路径

1. **变量层（`src/index.css`）**
   - `:root, .dark` 保留原暗色值作为默认主题，避免首屏闪回。
   - `.light`、`.green` 声明同一组语义变量（背景、面板、描边、文字、强调、状态、代码/终端、半透明层、阴影等）。
   - 新增 `--*-rgb`（空格分隔三元组），供 `rgb(var(--x-rgb) / a)` 表达半透明层。
   - 主题块之外的颜色字面量全部改为消费变量；新增 `.theme-option` 选择器样式。
2. **Hook 层（`src/hooks/useTheme.ts`）**
   - `Theme` 扩为 `'light' | 'dark' | 'green'`。
   - 模块级 store + `useSyncExternalStore`：任一组件读写同一份状态，路由重挂载不回退。
   - `setTheme(theme)` 指定切换，`toggleTheme()` 兼容旧调用（明暗互换）。
   - 模块加载即应用 class 并写 `localStorage.theme`，首屏不闪。
3. **接入层（`src/App.tsx`）**：顶层调用 `useTheme()`，登录页等不经过 `AppShell` 的路由也跟随主题。
4. **设置 UI（`src/pages/SettingsPage.tsx`）**：新增「外观主题」面板，三个选项带色板缩略与说明。
5. **Tailwind（`tailwind.config.js`）**：`acid/amber/mute/ink/danger/ok` 改为 `rgb(var(--*-rgb) / <alpha-value>)`，`panel/line` 改为 `var(--panel)` / `var(--line)`。

## 色阶

| 变量 | 深色 | 浅色 | 淡绿 |
|------|------|------|------|
| `--bg` | `#0b0c0e` | `#f7f8fa` | `#f1f8f2` |
| `--panel` | `#111318` | `#ffffff` | `#fbfffc` |
| `--line` | `#232730` | `#d9dee6` | `#c9e6cf` |
| `--ink` | `#e7e9ec` | `#1b1f24` | `#1f3b27` |
| `--muted` | `#8a9099` | `#5f6773` | `#4b7355` |
| `--acid` | `#c6ff4f` | `#2f7d4f` | `#2e7a45` |

淡绿色阶保持低饱和：背景 `#f1f8f2`、面板 `#fbfffc`、描边 `#c9e6cf`、正文 `#1f3b27`、辅助文字 `#4b7355`、强调 `#2e7a45`。

## 关键决策

| 决策 | 选项 | 选择 | 理由 |
|------|------|------|------|
| 主题实现 | 逐组件 `dark:` 改造 / CSS 变量 | CSS 变量 | 现有样式已大量消费变量，改动集中 |
| 主题取值 | 布尔明暗 / 三态枚举 | 三态枚举 | 需保留原两主题并新增淡绿 |
| 状态管理 | 组件内 `useState` / 模块 store | 模块 store + `useSyncExternalStore` | 多组件读写同一份主题，避免重挂载回退 |
| 持久化 | localStorage | `theme` 键 | 复用现有机制，刷新保持 |

## 测试 seam

- **主题状态 seam**：`useTheme` 暴露的 `theme` / `setTheme` / `toggleTheme`，断言 DOM class 与 localStorage。
- **样式 seam**：`index.css` 三套主题块的变量名集合必须一致（可用脚本比对）。
- 项目无前端测试框架，采用 `tsc` + `vite build` + 变量一致性与对比度脚本作为验收证据。

## 风险与回归

- 深色主题值原样保留，避免回归。
- 半透明层改用 `rgb(var(--x-rgb) / a)`，避免改色后仍残留旧色相。
- `useSyncExternalStore` 仅在浏览器运行；模块顶层对 `document` 做了存在性判断。