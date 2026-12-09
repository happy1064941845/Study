import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  Loader2,
  Play,
  RotateCcw,
  Share2,
  Square,
} from 'lucide-react'
import { api, runWorkspace } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import CodeEditor from '@/components/CodeEditor'
import TutorDrawer from '@/components/TutorDrawer'
import type { RunEvent, Settings, Template, Workspace } from '@/lib/types'

interface LabPayload {
  workspace: Workspace
  template?: Template
  settings: Settings
}

/**
 * Lab：文件树 + 代码编辑器 + 流式演示运行时
 */
export default function Lab() {
  const { workspaceId } = useParams()
  const navigate = useNavigate()
  const setSettings = useAppStore((s) => s.setSettings)

  const [data, setData] = useState<LabPayload | null>(null)
  const [files, setFiles] = useState<Record<string, string>>({})
  const [activeFile, setActiveFile] = useState('')
  const [settings, setLocalSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useState<{ text: string }[]>([])
  const [output, setOutput] = useState('')
  const [usage, setUsage] = useState<RunEvent | null>(null)
  const [runError, setRunError] = useState('')

  const savedRef = useRef('')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!workspaceId) return
    let alive = true
    setLoading(true)
    api
      .workspace(workspaceId)
      .then((res) => {
        if (!alive) return
        setData(res)
        setFiles(res.workspace.files)
        setActiveFile(Object.keys(res.workspace.files)[0] || '')
        setLocalSettings(res.settings)
        savedRef.current = JSON.stringify(res.workspace.files)
      })
      .catch((err) => alive && setError(err?.message || '工作区加载失败'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
      abortRef.current?.abort()
    }
  }, [workspaceId])

  // 自动保存（800ms 去抖）
  useEffect(() => {
    if (!data || !workspaceId) return
    const serialized = JSON.stringify(files)
    if (serialized === savedRef.current) return
    const timer = setTimeout(async () => {
      setSaving(true)
      try {
        await api.updateWorkspace(workspaceId, files)
        savedRef.current = serialized
      } catch {
        // 静默失败，下一次编辑会重试
      } finally {
        setSaving(false)
      }
    }, 800)
    return () => clearTimeout(timer)
  }, [files, data, workspaceId])

  const refreshSettings = async () => {
    try {
      const res = await api.settings()
      setLocalSettings(res.settings)
      setSettings(res.settings)
    } catch {
      // 忽略
    }
  }

  const run = async () => {
    if (!workspaceId || running) return
    setRunning(true)
    setLogs([])
    setOutput('')
    setUsage(null)
    setRunError('')
    const controller = new AbortController()
    abortRef.current = controller
    try {
      await runWorkspace(
        workspaceId,
        (event) => {
          if (event.kind === 'log') {
            setLogs((prev) => [...prev, { text: event.text || '' }])
          } else if (event.kind === 'token') {
            setOutput((prev) => prev + (event.text || ''))
          } else if (event.kind === 'usage') {
            setUsage(event)
          } else if (event.kind === 'error') {
            setRunError(event.text || '运行失败')
          } else if (event.kind === 'done') {
            setRunning(false)
          }
        },
        controller.signal,
      )
      await refreshSettings()
    } catch (err: any) {
      if (err?.name !== 'AbortError') setRunError(err?.message || '运行失败')
    } finally {
      setRunning(false)
    }
  }

  const stop = () => {
    abortRef.current?.abort()
    setRunning(false)
  }

  const reset = async () => {
    if (!workspaceId || !window.confirm('确定重置为模板初始内容？当前修改将丢失。')) return
    try {
      const res = await api.resetWorkspace(workspaceId)
      setFiles(res.workspace.files)
      setActiveFile(Object.keys(res.workspace.files)[0] || '')
      savedRef.current = JSON.stringify(res.workspace.files)
    } catch (err: any) {
      setError(err?.message || '重置失败')
    }
  }

  const download = () => {
    if (!activeFile) return
    const blob = new Blob([files[activeFile] || ''], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = activeFile
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setRunError('')
      setLogs((prev) => [...prev, { text: '✓ 工作区链接已复制到剪贴板' }])
    } catch {
      setRunError('复制失败，请手动复制地址栏链接')
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '50vh' }}>
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  if (!data) {
    return <div className="result-fail">{error || '工作区不存在'}</div>
  }

  const template = data.template
  const quotaPct = settings
    ? Math.round((settings.quotaUsed / Math.max(settings.quotaLimit, 1)) * 100)
    : 0

  return (
    <div className="rise">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link className="navlink flex items-center gap-1" to="/workspaces">
          <ArrowLeft size={14} /> 我的工作区
        </Link>
        <span className="muted">/</span>
        <span className="mono">{data.workspace.name}</span>
      </div>

      <header className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="chip chip-acid mono">LAB</span>
            <span className="chip mono">{template?.language || 'python'}</span>
            {saving ? (
              <span className="chip mono">
                <Loader2 size={11} className="animate-spin" /> 保存中
              </span>
            ) : (
              <span className="chip mono chip-ok">已保存</span>
            )}
          </div>
          <h1 className="text-2xl font-semibold mt-2">{data.workspace.name}</h1>
          <div className="mono muted text-xs mt-1">模板：{template?.name || data.workspace.templateId}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="chip mono" title={`剩余 ${settings ? settings.quotaLimit - settings.quotaUsed : 0} tokens`}>
            {settings?.mode === 'byok' ? 'BYOK' : `托管额度 ${quotaPct}%`}
          </span>
          {running ? (
            <button className="btn btn-ghost" onClick={stop}>
              <Square size={14} /> 停止
            </button>
          ) : (
            <button className="btn btn-acid" onClick={run}>
              <Play size={14} /> 运行
            </button>
          )}
          <button className="btn btn-ghost btn-sm" onClick={reset} title="重置为模板">
            <RotateCcw size={14} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={download} title="下载当前文件">
            <Download size={14} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={share} title="复制分享链接">
            <Share2 size={14} />
          </button>
        </div>
      </header>

      <div
        className="mt-5 grid gap-4"
        style={{ gridTemplateColumns: 'minmax(150px, 200px) minmax(0, 1fr)' }}
      >
        <aside className="panel p-3">
          <div className="mono muted text-xs mb-2">FILES</div>
          <div className="file-tree">
            {Object.keys(files).map((name) => (
              <button
                key={name}
                className={`file-item ${name === activeFile ? 'active' : ''}`}
                onClick={() => setActiveFile(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mono muted text-xs mb-2">{activeFile || '未选择文件'}</div>
          <CodeEditor
            value={files[activeFile] || ''}
            onChange={(value) => setFiles((prev) => ({ ...prev, [activeFile]: value }))}
          />
        </section>
      </div>

      <section className="mt-4">
        <div className="terminal">
          <div className="term-bar">
            <span className="term-dot a" />
            <span className="term-dot b" />
            <span className="term-dot c" />
            <span className="mono text-xs muted ml-2">
              演示运行时 · 不执行任意代码，仅回放模板输出
            </span>
          </div>
          <div className="term-body scroll-thin" style={{ maxHeight: 300, overflowY: 'auto' }}>
            {logs.length === 0 && !output && !runError && !usage && (
              <div className="t-log muted">// 点击右上角「运行」，查看演示输出与 token 用量</div>
            )}
            {logs.map((line, index) => (
              <div key={index} className="t-log">
                {line.text}
              </div>
            ))}
            {output && (
              <div className="t-token">
                {output}
                {running && <span className="cursor">▌</span>}
              </div>
            )}
            {runError && <div className="t-error">{runError}</div>}
            {usage && (
              <div className="t-log muted">
                — usage: prompt {usage.promptTokens} / completion {usage.completionTokens} /
                total {usage.totalTokens} · {usage.elapsedMs}ms
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm muted">
        <span className="mono">提示：修改会自动保存；运行结果来自模板 fixture，用于演示流式体验与额度扣减。</span>
        <button className="btn btn-ghost btn-sm ml-auto" onClick={() => navigate('/settings')}>
          额度与模型设置
        </button>
      </div>

      <TutorDrawer
        lessonId={undefined}
        lessonTitle={data.workspace.name}
        code={files[activeFile] || ''}
      />
    </div>
  )
}