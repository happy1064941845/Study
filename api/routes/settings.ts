/**
 * 设置路由：额度模式与 BYOK
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getSettings, saveDb } from '../db.js'

const router = Router()

/** GET /api/settings */
router.get('/', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  res.status(200).json({ success: true, settings: getSettings(user.id) })
})

/** PUT /api/settings */
router.put('/', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const settings = getSettings(user.id)
  if (req.body?.mode === 'hosted' || req.body?.mode === 'byok') {
    settings.mode = req.body.mode
  }
  if (typeof req.body?.apiKey === 'string' && req.body.apiKey.trim()) {
    const key = req.body.apiKey.trim()
    settings.apiKeyMasked = `••••••••${key.slice(-4)}`
    settings.mode = 'byok'
  }
  saveDb()
  res.status(200).json({ success: true, settings })
})

export default router