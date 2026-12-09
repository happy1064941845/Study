/**
 * Checkpoint 提交路由
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getProgress, saveDb } from '../db.js'
import { allLessons } from '../seed.js'
import { evaluateCheckpoint } from '../services/checkpoint.js'

const router = Router()

/** POST /api/checkpoint/:lessonId */
router.post('/:lessonId', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const lesson = allLessons.find((l) => l.id === req.params.lessonId)
  if (!lesson) {
    res.status(404).json({ success: false, error: '课时不存在' })
    return
  }
  const submission = (req.body?.submission || '').toString()
  const progress = getProgress(user.id)
  const state = { ...(progress.lessonState[lesson.id] || { attempts: 0 }) }
  state.attempts = (state.attempts || 0) + 1
  progress.lessonState[lesson.id] = state
  if (typeof req.body?.code === 'string') state.code = req.body.code
  saveDb()

  const result = evaluateCheckpoint(lesson.checkpoint, submission, lesson, state.attempts)
  if (result.passed && !progress.completedLessonIds.includes(lesson.id)) {
    progress.completedLessonIds.push(lesson.id)
    progress.updatedAt = new Date().toISOString()
    saveDb()
  }
  res.status(200).json({ success: true, result, progress })
})

export default router