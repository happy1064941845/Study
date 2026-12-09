import { NavLink } from 'react-router-dom'
import { Check } from 'lucide-react'
import type { LessonMeta } from '@/lib/types'

/**
 * 课程侧边目录
 */
export default function LessonToc({
  courseId,
  lessons,
  activeLessonId,
  completedIds,
}: {
  courseId: string
  lessons: LessonMeta[]
  activeLessonId: string
  completedIds: string[]
}) {
  return (
    <aside className="toc">
      <div className="mono muted text-xs mb-3">课程目录 · {lessons.length} 节</div>
      <div className="flex flex-col gap-1">
        {lessons.map((lesson, index) => {
          const done = completedIds.includes(lesson.id)
          const active = lesson.id === activeLessonId
          return (
            <NavLink
              key={lesson.id}
              to={`/courses/${courseId}/${lesson.id}`}
              className={`toc-item ${active ? 'active' : ''}`}
            >
              <span className="mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="flex-1 leading-snug">{lesson.title}</span>
              {done ? (
                <Check size={13} />
              ) : (
                <span className="mono muted text-xs">{lesson.duration}</span>
              )}
            </NavLink>
          )
        })}
      </div>
    </aside>
  )
}