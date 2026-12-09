import { useEffect, useState } from 'react'
import { Check, KeyRound, Loader2, Server, ShieldCheck } from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import type { Settings } from '@/lib/types'

/**
 * 设置：托管额度 / 自带 Key（BYOK）
 */
export default function SettingsPage() {
  const setSettings = useAppStore((s) => s.setSettings)
  const [settings, setLocal] = useState<Settings | null>(null)
  const [apiKey, setApiKey] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api
      .settings()
      .then((res) => {
        if (!alive) return
        setLocal(res.settings)
        setSettings(res.settings)
      })
      .catch((err) => alive && setError(err?.message || '加载设置失败'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [setSettings])

  const apply = async (payload: { mode?: string; apiKey?: string }) => {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const res = await api.updateSettings(payload)
      setLocal(res.settings)
      setSettings(res.settings)
      setMessage('已保存')
      if (payload.apiKey) setApiKey('')
    } catch (err: any) {
      setError(err?.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '50vh' }}>
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  const used = settings?.quotaUsed || 0
  const limit = settings?.quotaLimit || 20000
  const pct = Math.round((used / Math.max(limit, 1)) * 100)
  const mode = settings?.mode || 'hosted'

  return (
    <div className="rise">
      <div className="kicker mono">SETTINGS</div>
      <h1 className="display mt-3">模型与额度</h1>
      <p className="muted mt-3 max-w-2xl">
        原型期提供两种额度模式：托管额度（平台代付，按 token 计量）与自带 Key（BYOK，仅保存掩码）。
      </p>

      <section className="panel-raised p-6 mt-6">
        <div className="flex items-center justify-between">
          <div className="mono muted text-xs">托管额度用量</div>
          <span className="chip mono">{pct}%</span>
        </div>
        <div className="progress-track mt-3">
          <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
        <div className="mono muted text-xs mt-2">
          已用 {used} / {limit} tokens · 剩余 {Math.max(limit - used, 0)}
        </div>
      </section>

      <div className="grid gap-4 mt-5 md:grid-cols-2">
        <button
          className={`panel p-6 text-left ${mode === 'hosted' ? 'glow-acid' : ''}`}
          onClick={() => apply({ mode: 'hosted' })}
          disabled={saving}
        >
          <div className="flex items-center justify-between">
            <Server size={20} className="text-acid" />
            {mode === 'hosted' && <Check size={16} className="text-acid" />}
          </div>
          <h3 className="font-semibold mt-3">托管额度</h3>
          <p className="text-sm muted mt-1">
            使用平台统一模型与额度，开箱即用；每次运行按 token 扣减额度，余额不足时提示切换 BYOK。
          </p>
          <span className="chip mono mt-4 inline-flex">推荐新手</span>
        </button>

        <button
          className={`panel p-6 text-left ${mode === 'byok' ? 'glow-acid' : ''}`}
          onClick={() => apply({ mode: 'byok' })}
          disabled={saving}
        >
          <div className="flex items-center justify-between">
            <KeyRound size={20} className="text-amber" />
            {mode === 'byok' && <Check size={16} className="text-acid" />}
          </div>
          <h3 className="font-semibold mt-3">自带 Key（BYOK）</h3>
          <p className="text-sm muted mt-1">
            填入你自己的模型 Key，不占用托管额度。原型期仅保存后四位掩码，不落明文。
          </p>
          <span className="chip mono mt-4 inline-flex">进阶</span>
        </button>
      </div>

      <section className="panel p-6 mt-5">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-acid" />
          <h3 className="font-semibold">配置 API Key</h3>
        </div>
        <p className="text-sm muted mt-1">
          当前状态：{settings?.apiKeyMasked ? `已保存 ${settings.apiKeyMasked}` : '未配置'}
        </p>
        <div className="flex flex-wrap gap-3 mt-4">
          <input
            className="input flex-1 min-w-[240px]"
            type="password"
            value={apiKey}
            placeholder="sk-..."
            onChange={(event) => setApiKey(event.target.value)}
          />
          <button
            className="btn btn-acid"
            onClick={() => apply({ apiKey })}
            disabled={saving || !apiKey.trim()}
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />}
            保存并切换到 BYOK
          </button>
        </div>
        {message && <div className="result-pass mt-3 text-sm">{message}</div>}
        {error && <div className="result-fail mt-3 text-sm">{error}</div>}
      </section>

      <div className="mono muted text-xs mt-6">
        提示：令牌与设置均为原型期实现；正式接入时替换为 OAuth 与密钥托管服务。
      </div>
    </div>
  )
}