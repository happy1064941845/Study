/**
 * AI 助教路由
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getProgress, saveDb } from '../db.js'
import { allLessons } from '../seed.js'
import { composeAnswer } from '../services/rag.js'

const router = Router()

/** POST /api/tutor/ask */
router.post('/ask', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const question = (req.body?.question || '').toString().trim()
  if (!question) {
    res.status(400).json({ success: false, error: '问题不能为空' })
    return
  }
  const mode = req.body?.mode === 'full' ? 'full' : 'hint'
  const lessonId = (req.body?.lessonId || '').toString()
  const contextCode = (req.body?.code || '').toString().slice(0, 4000)

  // 记录提问用于后续内容迭代（不阻塞回答）
  const lesson = allLessons.find((l) => l.id === lessonId)

  const enriched = [
    question,
    lesson ? `当前课时：${lesson.title}` : '',
    contextCode ? `当前代码片段：${contextCode.slice(0, 1200)}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const answer = composeAnswer(enriched, allLessons, mode)

  if (lesson) {
    const progress = getProgress(user.id)
    const state = { ...(progress.lessonState[lesson.id] || { attempst: 0, attempts: 0 }) }
    state.attempts = (state.attempts || 0) + 1
    progress.lessonState[lesson.id] = state
    progress.updatedAt = new Date().toISOString()
    saveDb()
  }

  res.status(200).json({ success: true, answer })
})

export default router