import type { ReactNode } from 'react'
import { Navigate, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Award,
  Command,
  FlaskConical,
  LayoutGrid,
  LogOut,
  Play,
  Settings,
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useBootstrap } from '@/hooks/useBootstrap'

const links = [
  { to: '/paths', label: '学习路径', icon: LayoutGrid },
  { to: '/videos', label: '视频课程', icon: Play },
  { to: '/workspaces', label: '我的工作区', icon: FlaskConical },
  { to: '/settings', label: '设置', icon: Settings },
]

/**
 * 应用外壳：会话守卫 + 顶栏导航
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const { ready } = useBootstrap()
  const user = useAppStore((s) => s.user)
  const settings = useAppStore((s) => s.settings)
  const progress = useAppStore((s) => s.progress)
  const logout = useAppStore((s) => s.logout)
  const navigate = useNavigate()

  if (!ready) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '60vh' }}>
        <div className="mono muted">正在恢复会话…</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const quotaPct = settings
    ? Math.round((settings.quotaUsed / Math.max(settings.quotaLimit, 1)) * 100)
    : 0

  return (
    <div className="min-h-full">
      <header className="topnav">
        <div className="shell topnav-inner">
          <NavLink to="/paths" className="brand">
            <span className="brand-mark">S</span>
            <span className="hide-sm">STUDY//AI</span>
          </NavLink>

          <nav className="flex items-center gap-5">
            {links.map((link) => {
              const Icon = link.icon
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `navlink flex items-center gap-1.5 ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={14} />
                  <span className="hide-sm">{link.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div
              className="chip mono hide-sm"
              title={`托管额度剩余 ${settings ? settings.quotaLimit - settings.quotaUsed : 0} tokens`}
            >
              {settings?.mode === 'byok' ? 'BYOK' : `额度 ${quotaPct}%`}
            </div>
            <div className="chip mono" title="累计积分">
              <Award size={11} /> {progress?.points ?? 0} 积分
            </div>
            <div className="chip mono" title={user.handle}>
              <Command size={11} /> {user.name}
            </div>
            <button
              className="btn btn-ghost btn-sm"
              title="登出"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="shell py-8">{children}</main>

      <footer className="shell hairline py-6">
        <div className="flex items-center justify-between text-xs muted">
          <span className="mono">STUDY//AI · P0 MVP</span>
          <span className="flex items-center gap-1">
            路径化课程 <ArrowUpRight size={12} /> 在线实验 · AI 助教 · 自动评测
          </span>
        </div>
      </footer>
    </div>
  )
}