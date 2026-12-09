/**
 * 认证路由：GitHub OAuth 演示登录（签发 demo token）
 */
import { Router, type Request, type Response } from 'express'
import { db, getProgress, getSettings, saveDb, uid } from '../db.js'
import { issueToken } from '../authmid.js'

const router = Router()

/**
 * 演示登录
 * POST /api/auth/demo
 */
router.post('/demo', (req: Request, res: Response): void => {
  const rawHandle = (req.body?.handle || '').toString().trim()
  const handle = rawHandle.replace(/[^\w-]/g, '').slice(0, 24) || `dev${Date.now().toString(36).slice(-4)}`

  let user = db().users.find((u) => u.handle === handle)
  if (!user) {
    user = {
      id: uid('usr'),
      handle,
      name: rawHandle || handle,
      avatarSeed: handle,
    }
    db().users.push(user)
    saveDb()
  }

  res.status(200).json({
    success: true,
    token: issueToken(user.id),
    user,
    settings: getSettings(user.id),
    progress: getProgress(user.id),
  })
})

/**
 * GitHub OAuth 入口（原型态：返回未配置说明，前端回退到演示登录）
 * GET /api/auth/github
 */
router.get('/github', (req: Request, res: Response): void => {
  res.status(200).json({
    success: false,
    error: 'GitHub OAuth 尚未配置 client id；原型期请使用演示登录。',
  })
})

/**
 * 登出：令牌为无状态，前端清除即可
 * POST /api/auth/logout
 */
router.post('/logout', (req: Request, res: Response): void => {
  res.status(200).json({ success: true })
})

export default router