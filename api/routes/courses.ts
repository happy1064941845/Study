/**
 * 课程 / 学习路径路由
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { db, getProgress } from '../db.js'
import { courses, levels, allLessons, templates } from '../seed.js'
import type { PathNode } from '../../shared/types.js'

const router = Router()

function buildPathNodes(userId: string): PathNode[] {
  const progress = getProgress(userId)
  const done = new Set(progress.completedLessonIds)
  return levels.map((level, index) => {
    const course = courses.find((c) => c.id === level.courseId)
    if (!course) {
      return {
        id: `lvl-${level.level}`,
        level: level.level,
        title: level.title,
        summary: level.summary,
        courseId: undefined,
        status: 'coming',
        progressPct: 0,
        prerequisiteIds: index > 0 ? [`lvl-${level.level - 1}`] : [],
        lessonCount: 0,
        doneCount: 0,
      }
    }
    const lessonIds = course.lessons.map((l) => l.id)
    const doneCount = lessonIds.filter((id) => done.has(id)).length
    const touched = lessonIds.some((id) => progress.lessonState[id])
    const status =
      doneCount === lessonIds.length && lessonIds.length > 0
        ? 'done'
        : doneCount > 0 || touched
          ? 'active'
          : 'available'
    return {
      id: `lvl-${level.level}`,
      level: level.level,
      title: level.title,
      summary: level.summary,
      courseId: course.id,
      status,
      progressPct: Math.round((doneCount / Math.max(lessonIds.length, 1)) * 100),
      prerequisiteIds: index > 0 ? [`lvl-${level.level - 1}`] : [],
      lessonCount: course.lessons.length,
      doneCount,
    }
  })
}

/** GET /api/paths */
router.get('/paths', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  res.status(200).json({
    success: true,
    nodes: buildPathNodes(user.id),
    courses,
    progress: getProgress(user.id),
  })
})

/** GET /api/courses/:courseId */
router.get('/courses/:courseId', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const course = courses.find((c) => c.id === req.params.courseId)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }
  res.status(200).json({ success: true, course, progress: getProgress(user.id) })
})

/** GET /api/lessons/:lessonId */
router.get('/lessons/:lessonId', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const lesson = allLessons.find((l) => l.id === req.params.lessonId)
  if (!lesson) {
    res.status(404).json({ success: false, error: '课时不存在' })
    return
  }
  const course = courses.find((c) => c.id === lesson.courseId)
  const siblings = course?.lessons || []
  const index = siblings.findIndex((l) => l.id === lesson.id)
  const template = templates.find((t) => t.id === lesson.templateId)
  res.status(200).json({
    success: true,
    lesson,
    template,
    course,
    prevLessonId: index > 0 ? siblings[index - 1].id : null,
    nextLessonId: index >= 0 && index < siblings.length - 1 ? siblings[index + 1].id : null,
    progress: getProgress(user.id),
  })
})

export default router