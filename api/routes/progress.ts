/**
 * 学习进度路由
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getProgress, saveDb } from '../db.js'
import { allLessons } from '../seed.js'

const router = Router()

/** GET /api/progress */
router.get('/', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  res.status(200).json({ success: true, progress: getProgress(user.id) })
})

/** POST /api/progress/:lessonId/save */
router.post('/:lessonId/save', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const lessonId = req.params.lessonId
  if (!allLessons.some((l) => l.id === lessonId)) {
    res.status(404).json({ success: false, error: '课时不存在' })
    return
  }
  const progress = getProgress(user.id)
  const state = { ...(progress.lessonState[lessonId] || { attempts: 0 }) }
  if (typeof req.body?.scroll === 'number') state.scroll = req.body.scroll
  if (typeof req.body?.code === 'string') state.code = req.body.code
  progress.lessonState[lessonId] = state
  progress.updatedAt = new Date().toISOString()
  saveDb()
  res.status(200).json({ success: true, progress })
})

/** POST /api/progress/:lessonId/complete */
router.post('/:lessonId/complete', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const lessonId = req.params.lessonId
  if (!allLessons.some((l) => l.id === lessonId)) {
    res.status(404).json({ success: false, error: '课时不存在' })
    return
  }
  const progress = getProgress(user.id)
  if (!progress.completedLessonIds.includes(lessonId)) {
    progress.completedLessonIds.push(lessonId)
  }
  progress.updatedAt = new Date().toISOString()
  saveDb()
  res.status(200).json({ success: true, progress })
})

export default router