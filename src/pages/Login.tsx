import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Github, Loader2, Terminal } from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'

/**
 * 登录：GitHub 风格演示登录（原型期签发 demo token）
 */
export default function Login() {
  const user = useAppStore((s) => s.user)
  const setAuth = useAppStore((s) => s.setAuth)
  const navigate = useNavigate()
  const [handle, setHandle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to="/paths" replace />

  const login = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.loginDemo(handle.trim())
      setAuth(data.token, data.user, data.settings, data.progress)
      navigate('/paths')
    } catch (err: any) {
      setError(err?.message || '登录失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-hero">
      <div className="shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center py-16">
        <section className="rise">
          <div className="flex items-center gap-3">
            <span className="brand-mark">S</span>
            <span className="mono text-sm muted">STUDY//AI</span>
          </div>

          <h1 className="display mt-8">
            把 AI 开发
            <br />
            学成一项<span className="text-acid">可交付</span>的能力
          </h1>

          <p className="muted mt-5 max-w-xl">
            路径化课程 + 在线实验 + AI 助教 + 自动评测。每一节都以一个可运行、可提交、可验证的产出物收尾。
          </p>

          <div className="mt-8 grid gap-3 max-w-xl">
            {[
              ['L1–L3 路径化课程', '提示词 → LLM 应用 → RAG，按能力地图推进'],
              ['Lab 在线实验', '模板工程 + 流式演示运行时，改完即跑'],
              ['Checkpoint 自动评测', '关键词 / 正则 / Schema / 量表，逐条用例判定'],
              ['AI 助教带引用', '回答引用课程原文，找不到依据就说不确定'],
            ].map(([title, desc]) => (
              <div key={title} className="panel p-4 flex items-start gap-3">
                <Terminal size={16} className="mt-1 text-acid" />
                <div>
                  <div className="font-medium">{title}</div>
                  <div className="text-sm muted">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rise" style={{ animationDelay: '120ms' }}>
          <div className="terminal-window">
            <div className="term-bar">
              <span className="term-dot a" />
              <span className="term-dot b" />
              <span className="term-dot c" />
              <span className="mono text-xs muted ml-2">login — study://ai</span>
            </div>
            <div className="term-body">
              <div className="term-line mono">$ study login --provider demo</div>
              <div className="term-line mono muted">正在建立会话…</div>
              <div className="term-line mono">✓ 学习路径已就绪（L1–L3）</div>
              <div className="term-line mono">✓ 工作区与进度将自动持久化</div>
            </div>
          </div>

          <div className="panel-raised p-6 mt-5">
            <div className="mono muted text-xs">DEMO ACCESS · 无需真实 OAuth</div>
            <h2 className="text-xl font-semibold mt-2">进入学习平台</h2>
            <p className="text-sm muted mt-1">
              输入一个昵称即可创建演示账号；同名账号会自动登录并恢复进度。
            </p>

            <label className="label mt-5 block">昵称 / handle</label>
            <input
              className="input mt-2 w-full"
              value={handle}
              placeholder="例如 dev-lin"
              onChange={(event) => setHandle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') login()
              }}
            />

            {error && <div className="result-fail mt-3 text-sm">{error}</div>}

            <button className="btn btn-acid w-full mt-4" onClick={login} disabled={loading}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
              {loading ? '登录中…' : '演示登录'}
            </button>

            <button
              className="btn btn-ghost w-full mt-2"
              onClick={() => setError('GitHub OAuth 尚未配置 client id；原型期请使用演示登录。')}
            >
              <Github size={15} /> 使用 GitHub 登录
            </button>

            <div className="mono muted text-xs mt-4">
              令牌仅存于本地 localStorage，用于原型期接口鉴权。
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}