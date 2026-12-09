/**
 * 当前用户 / 会话恢复
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getProgress, getSettings } from '../db.js'

const router = Router()

/** GET /api/me */
router.get('/', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  res.status(200).json({
    success: true,
    user,
    settings: getSettings(user.id),
    progress: getProgress(user.id),
  })
})

export default router