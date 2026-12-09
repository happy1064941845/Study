import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import LessonToc from '@/components/LessonToc'
import MarkdownLite from '@/components/MarkdownLite'
import CheckpointPanel from '@/components/CheckpointPanel'
import TutorDrawer from '@/components/TutorDrawer'
import type { Course as CourseType, Lesson, Progress, Template } from '@/lib/types'

interface LessonPayload {
  lesson: Lesson
  template?: Template
  course?: CourseType
  prevLessonId: string | null
  nextLessonId: string | null
  progress: Progress
}

/**
 * 课程详情：目录 + 内容 + 代码 + 实验入口 + 自动评测
 */
export default function Course() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const progress = useAppStore((s) => s.progress)
  const setProgress = useAppStore((s) => s.setProgress)

  const [data, setData] = useState<LessonPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)

  // 仅有课程 id 时，跳到第一节课
  useEffect(() => {
    if (!courseId || lessonId) return
    api
      .course(courseId)
      .then((res) => {
        const first = res.course.lessons[0]
        if (first) navigate(`/courses/${courseId}/${first.id}`, { replace: true })
      })
      .catch((err) => setError(err?.message || '课程不存在'))
  }, [courseId, lessonId, navigate])

  useEffect(() => {
    if (!lessonId) return
    let alive = true
    setLoading(true)
    setError('')
    api
      .lesson(lessonId)
      .then((res) => {
        if (!alive) return
        setData(res)
        setProgress(res.progress)
      })
      .catch((err) => alive && setError(err?.message || '课时加载失败'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [lessonId, setProgress])

  const completedIds = progress?.completedLessonIds || data?.progress.completedLessonIds || []

  const tutorCode = useMemo(() => {
    if (!data) return ''
    return data.lesson.sections
      .map((section) => section.code || '')
      .filter(Boolean)
      .join('\n\n')
  }, [data])

  const openLab = async () => {
    if (!data) return
    setCreating(true)
    try {
      const res = await api.createWorkspace(data.lesson.templateId, data.lesson.title)
      navigate(`/lab/${res.workspace.id}`)
    } catch (err: any) {
      setError(err?.message || '创建实验工作区失败')
    } finally {
      setCreating(false)
    }
  }

  if (!lessonId) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '50vh' }}>
        {loading ? <Loader2 className="animate-spin" /> : <div className="muted mono">{error || '正在定位课程…'}</div>}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="grid place-items-center" style={{ minHeight: '50vh' }}>
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  if (!data) {
    return <div className="result-fail">{error || '课时不存在'}</div>
  }

  const { lesson, course, prevLessonId, nextLessonId } = data
  const lessons = course?.lessons || []
  const lessonIndex = lessons.findIndex((item) => item.id === lesson.id)
  const initialSubmission = data.progress.lessonState?.[lesson.id]?.code || ''

  return (
    <div className="rise">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link className="navlink flex items-center gap-1" to="/paths">
          <ArrowLeft size={14} /> 学习路径
        </Link>
        <span className="muted">/</span>
        <span className="muted">{course?.title || '课程'}</span>
        <span className="muted">/</span>
        <span className="mono">{lesson.id}</span>
      </div>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-acid mono">L{course?.level || 1}</span>
            <span className="chip mono">{course?.tag}</span>
            <span className="chip mono">{lesson.duration}</span>
          </div>
          <h1 className="display mt-3" style={{ fontSize: 'clamp(28px, 4vw, 44px)' }}>
            {lesson.title}
          </h1>
        </div>
        <button className="btn btn-ghost" onClick={openLab} disabled={creating}>
          {creating ? <Loader2 size={15} className="animate-spin" /> : <Beaker size={15} />}
          {creating ? '创建工作区…' : '在 Lab 中练习'}
        </button>
      </header>

      <div className="course-layout mt-6">
        <LessonToc
          courseId={lesson.courseId}
          lessons={lessons}
          activeLessonId={lesson.id}
          completedIds={completedIds}
        />

        <div className="min-w-0 space-y-5">
          <div className="mono muted text-xs">
            LESSON {lessons.length ? lessonIndex + 1 : 1} / {lessons.length || 1} ·{' '}
            {lesson.sections.length} 个知识块
          </div>

          {lesson.sections.map((section, index) => (
            <article key={section.heading} id={`sec-${index}`} className="panel p-5 md:p-6">
              <h2 className="text-lg font-semibold">{section.heading}</h2>
              <div className="mt-2">
                <MarkdownLite text={section.body} />
              </div>
              {section.code && (
                <div className="mt-4">
                  <div className="mono muted text-xs mb-2">
                    {section.language || 'code'}
                  </div>
                  <pre className="codeblock scroll-thin">
                    <code>{section.code}</code>
                  </pre>
                </div>
              )}
            </article>
          ))}

          <div className="panel-raised p-5 md:p-6">
            <div className="mono muted text-xs">DELIVERABLE · 本课产出物</div>
            <p className="mt-2">{lesson.deliverable}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button className="btn btn-acid btn-sm" onClick={openLab} disabled={creating}>
                <Beaker size={14} /> 打开实验模板
              </button>
              <a className="btn btn-ghost btn-sm" href="#checkpoint">
                去提交评测 <ArrowRight size={13} />
              </a>
            </div>
          </div>

          <CheckpointPanel lesson={lesson} initial={initialSubmission} />

          <div className="flex items-center justify-between gap-3">
            {prevLessonId ? (
              <Link className="btn btn-ghost" to={`/courses/${lesson.courseId}/${prevLessonId}`}>
                <ChevronLeft size={15} /> 上一节
              </Link>
            ) : (
              <span />
            )}
            {nextLessonId ? (
              <Link className="btn btn-ghost" to={`/courses/${lesson.courseId}/${nextLessonId}`}>
                下一节 <ChevronRight size={15} />
              </Link>
            ) : (
              <Link className="btn btn-ghost" to="/paths">
                回到学习路径 <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>

      <TutorDrawer lessonId={lesson.id} lessonTitle={lesson.title} code={tutorCode} />
    </div>
  )
}