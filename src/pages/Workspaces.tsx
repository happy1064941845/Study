import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Beaker, Loader2, Plus, Terminal } from 'lucide-react'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { Template, Workspace } from '@/lib/types'

/**
 * 工作区列表：从实验模板新建，或继续已有工作区
 */
export default function Workspaces() {
  const navigate = useNavigate()
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [templateId, setTemplateId] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api
      .workspaces()
      .then((data) => {
        if (!alive) return
        setWorkspaces(data.workspaces)
        setTemplates(data.templates)
        setTemplateId(data.templates[0]?.id || '')
      })
      .catch((err) => alive && setError(err?.message || '加载工作区失败'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const create = async () => {
    if (!templateId) {
      setError('请选择实验模板')
      return
    }
    setCreating(true)
    setError('')
    try {
      const res = await api.createWorkspace(templateId, name.trim() || undefined)
      navigate(`/lab/${res.workspace.id}`)
    } catch (err: any) {
      setError(err?.message || '新建工作区失败')
    } finally {
      setCreating(false)
    }
  }

  const templateName = (id: string) => templates.find((t) => t.id === id)?.name || id

  return (
    <div className="rise">
      <div className="kicker mono">WORKSPACES</div>
      <h1 className="display mt-3">我的工作区</h1>
      <p className="muted mt-3 max-w-2xl">
        每个工作区绑定一个实验模板，修改自动保存；运行走「演示运行时」回放，不执行任意代码。
      </p>

      <section className="panel-raised p-5 mt-6 grid gap-4 md:grid-cols-[1fr_1fr_auto] items-end">
        <div>
          <label className="label block mb-2">实验模板</label>
          <select
            className="input w-full"
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value)}
          >
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} · {template.language}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label block mb-2">工作区名称（可选）</label>
          <input
            className="input w-full"
            value={name}
            placeholder="留空则使用模板名"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <button className="btn btn-acid" onClick={create} disabled={creating}>
          {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          {creating ? '创建中…' : '新建工作区'}
        </button>
      </section>

      {error && <div className="result-fail mt-4">{error}</div>}

      {loading ? (
        <div className="grid place-items-center mt-10" style={{ minHeight: '24vh' }}>
          <Loader2 className="animate-spin" />
        </div>
      ) : workspaces.length === 0 ? (
        <div className="panel p-10 mt-6 text-center">
          <Terminal size={26} className="mx-auto text-acid" />
          <h3 className="mt-3 font-semibold">还没有工作区</h3>
          <p className="muted text-sm mt-1">选一个模板，创建你的第一个实验工作区。</p>
        </div>
      ) : (
        <div className="grid gap-4 mt-6 md:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => (
            <Link
              key={workspace.id}
              to={`/lab/${workspace.id}`}
              className="panel p-5 transition hover:border-acid"
              style={{ borderColor: 'var(--line)' }}
            >
              <div className="flex items-center justify-between">
                <span className="chip chip-acid mono">
                  <Beaker size={11} /> LAB
                </span>
                <span className="mono muted text-xs">{formatDate(workspace.updatedAt)}</span>
              </div>
              <h3 className="font-semibold mt-3">{workspace.name}</h3>
              <div className="mono muted text-xs mt-1">{templateName(workspace.templateId)}</div>
              <div className="mono muted text-xs mt-4">
                {Object.keys(workspace.files).join(' · ') || '无文件'}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}