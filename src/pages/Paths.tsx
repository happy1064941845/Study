import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Loader2,
  Lock,
  Map as MapIcon,
  List as ListIcon,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import type { Course, PathNode } from '@/lib/types'

const statusLabel: Record<string, string> = {
  done: '已完成',
  active: '进行中',
  available: '可开始',
  coming: '即将上线',
}

const statusChip: Record<string, string> = {
  done: 'chip-ok',
  active: 'chip-acid',
  available: 'chip-amber',
  coming: '',
}

/**
 * 学习路径：能力地图 + 继续学习
 */
export default function Paths() {
  const [nodes, setNodes] = useState<PathNode[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [completed, setCompleted] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState<'map' | 'list'>('map')
  const setProgress = useAppStore((s) => s.setProgress)
  const navigate = useNavigate()

  useEffect(() => {
    let alive = true
    api
      .paths()
      .then((data) => {
        if (!alive) return
        setNodes(data.nodes)
        setCourses(data.courses)
        setCompleted(data.progress.completedLessonIds)
        setProgress(data.progress)
      })
      .catch((err) => alive && setError(err?.message || '加载学习路径失败'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [setProgress])

  const activeCourses = useMemo(() => courses.filter((c) => c.level <= 3), [courses])
  const totalLessons = activeCourses.reduce((sum, c) => sum + c.lessons.length, 0)
  const doneLessons = completed.length
  const overallPct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0

  const continueTarget = useMemo(() => {
    const ordered = [...nodes].sort((a, b) => {
      const rank = { active: 0, available: 1, done: 2, coming: 3 } as Record<string, number>
      return rank[a.status] - rank[b.status] || a.level - b.level
    })
    for (const node of ordered) {
      if (node.status === 'coming' || !node.courseId) continue
      const course = courses.find((c) => c.id === node.courseId)
      if (!course) continue
      const next = course.lessons.find((l) => !completed.includes(l.id))
      if (next) return { node, course, lesson: next }
    }
    return null
  }, [nodes, courses, completed])

  if (loading) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '50vh' }}>
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  return (
    <div className="rise">
      <section className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="kicker mono">LEARNING MAP · P0</div>
          <h1 className="display mt-3">AI 开发能力地图</h1>
          <p className="muted mt-3 max-w-2xl">
            从提示词到 RAG，按 L1–L3 逐级推进；L4 / L5 为下一批课程。每一步都有可运行实验与自动评测兜底。
          </p>
        </div>

        <div className="flex items-center gap-5">
          <div className="ring" style={{ '--pct': overallPct } as any}>
            <div className="ring-label">
              <span className="mono text-lg">{overallPct}%</span>
              <span className="text-xs muted">已完成</span>
            </div>
          </div>
          {continueTarget ? (
            <button
              className="btn btn-acid"
              onClick={() =>
                navigate(`/courses/${continueTarget.course.id}/${continueTarget.lesson.id}`)
              }
            >
              继续学习 <ArrowRight size={15} />
            </button>
          ) : (
            <Link className="btn btn-ghost" to="/workspaces">
              查看工作区
            </Link>
          )}
        </div>
      </section>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="chip mono">
          已完成 {doneLessons} / {totalLessons} 节
        </span>
        <span className="chip mono">L1–L3 已开放</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            className={`chip ${view === 'map' ? 'chip-acid' : ''}`}
            onClick={() => setView('map')}
          >
            <MapIcon size={12} /> 地图
          </button>
          <button
            className={`chip ${view === 'list' ? 'chip-acid' : ''}`}
            onClick={() => setView('list')}
          >
            <ListIcon size={12} /> 列表
          </button>
        </div>
      </div>

      {error && <div className="result-fail mt-6">{error}</div>}

      {view === 'map' ? (
        <div className="map-grid mt-8">
          {nodes.map((node, index) => {
            const course = courses.find((c) => c.id === node.courseId)
            return (
              <article
                key={node.id}
                className={`lvl-card ${node.status} rise`}
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="flex items-center justify-between">
                  <span className="lvl-num mono">L{node.level}</span>
                  <span className={`chip ${statusChip[node.status] || ''}`}>
                    {statusLabel[node.status]}
                  </span>
                </div>
                <h3 className="lvl-title mt-3">{node.title}</h3>
                <p className="muted text-sm mt-1">{node.summary}</p>

                <div className="progress-track mt-4">
                  <div className="progress-fill" style={{ width: `${node.progressPct}%` }} />
                </div>
                <div className="mono muted text-xs mt-2">
                  {node.status === 'coming'
                    ? '下一批课程'
                    : `${node.doneCount}/${node.lessonCount} 节 · ${node.progressPct}%`}
                </div>

                <div className="mt-4">
                  {node.status === 'coming' ? (
                    <span className="chip">
                      <Lock size={11} /> 即将上线
                    </span>
                  ) : (
                    <Link
                      className="btn btn-ghost btn-sm"
                      to={`/courses/${course?.id}`}
                    >
                      {node.status === 'done' ? '复习课程' : '进入课程'}
                      <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="mt-8 panel divide-y" style={{ borderColor: 'var(--line)' }}>
          {nodes.map((node) => {
            const course = courses.find((c) => c.id === node.courseId)
            return (
              <div
                key={node.id}
                className="flex flex-wrap items-center gap-4 p-4"
                style={{ borderColor: 'var(--line)' }}
              >
                <span className="mono muted w-10">L{node.level}</span>
                <div className="flex-1 min-w-[220px]">
                  <div className="font-medium">{node.title}</div>
                  <div className="text-sm muted">{node.summary}</div>
                </div>
                <div className="w-40">
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${node.progressPct}%` }} />
                  </div>
                  <div className="mono muted text-xs mt-1">
                    {node.status === 'coming' ? '下一批' : `${node.doneCount}/${node.lessonCount}`}
                  </div>
                </div>
                <span className={`chip ${statusChip[node.status] || ''}`}>
                  {node.status === 'done' ? (
                    <CheckCircle2 size={11} />
                  ) : (
                    <CircleDot size={11} />
                  )}
                  {statusLabel[node.status]}
                </span>
                {node.status !== 'coming' && course ? (
                  <Link className="btn btn-ghost btn-sm" to={`/courses/${course.id}`}>
                    进入
                  </Link>
                ) : (
                  <span className="chip">即将上线</span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}