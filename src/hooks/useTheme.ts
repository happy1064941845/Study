import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'green';

export const THEMES: Theme[] = ['light', 'dark', 'green'];

const STORAGE_KEY = 'theme';

const listeners = new Set<() => void>();

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark' || value === 'green';
}

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (isTheme(saved)) return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

let currentTheme: Theme = readInitialTheme();

/**
 * 主题以 html 上的 class 生效，index.css 中的 .light/.dark/.green 提供同名变量集。
 * 先移除旧 class 再添加新 class，避免两套变量同时命中导致配色残留。
 */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove(...THEMES);
  root.classList.add(theme);
  root.dataset.theme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // 隐私模式等场景下 localStorage 不可写，主题仍在本次会话内生效
  }
}

// 模块加载即应用，避免首屏先闪默认色再切换
if (typeof document !== 'undefined') {
  applyTheme(currentTheme);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getTheme(): Theme {
  return currentTheme;
}

export function setTheme(theme: Theme) {
  if (!isTheme(theme) || theme === currentTheme) return;
  currentTheme = theme;
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

/**
 * 全站共享的主题 store：任意组件读写同一份状态，路由重挂载不会回退主题。
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, getTheme);

  return {
    theme,
    setTheme,
    toggleTheme,
    isDark: theme === 'dark',
  };
}