/**
 * Lab 路由：模板、工作区、SSE 演示运行
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { db, getSettings, saveDb, uid } from '../db.js'
import { templates } from '../seed.js'
import { planRun } from '../services/runtime.js'
import type { RunEvent } from '../../shared/types.js'

const router = Router()

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** GET /api/lab/templates */
router.get('/templates', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  res.status(200).json({ success: true, templates })
})

/** POST /api/lab/workspaces */
router.post('/workspaces', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const template = templates.find((t) => t.id === req.body?.templateId)
  if (!template) {
    res.status(404).json({ success: false, error: '模板不存在' })
    return
  }
  const workspace = {
    id: uid('wsp'),
    userId: user.id,
    templateId: template.id,
    name: (req.body?.name || template.name).toString().slice(0, 60),
    files: { ...template.files },
    updatedAt: new Date().toISOString(),
  }
  db().workspaces.push(workspace)
  saveDb()
  res.status(200).json({ success: true, workspace })
})

/** GET /api/lab/workspaces */
router.get('/workspaces', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const workspaces = db()
    .workspaces.filter((w) => w.userId === user.id)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
  res.status(200).json({ success: true, workspaces, templates })
})

/** GET /api/lab/workspaces/:id */
router.get('/workspaces/:id', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const workspace = db().workspaces.find(
    (w) => w.id === req.params.id && w.userId === user.id,
  )
  if (!workspace) {
    res.status(404).json({ success: false, error: '工作区不存在或不属于你' })
    return
  }
  const template = templates.find((t) => t.id === workspace.templateId)
  res.status(200).json({ success: true, workspace, template, settings: getSettings(user.id) })
})

/** PUT /api/lab/workspaces/:id */
router.put('/workspaces/:id', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const workspace = db().workspaces.find(
    (w) => w.id === req.params.id && w.userId === user.id,
  )
  if (!workspace) {
    res.status(404).json({ success: false, error: '工作区不存在' })
    return
  }
  if (req.body?.files && typeof req.body.files === 'object') {
    workspace.files = req.body.files
  }
  workspace.updatedAt = new Date().toISOString()
  saveDb()
  res.status(200).json({ success: true, workspace })
})

/** POST /api/lab/workspaces/:id/reset */
router.post('/workspaces/:id/reset', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return
  const workspace = db().workspaces.find(
    (w) => w.id === req.params.id && w.userId === user.id,
  )
  if (!workspace) {
    res.status(404).json({ success: false, error: '工作区不存在' })
    return
  }
  const template = templates.find((t) => t.id === workspace.templateId)
  workspace.files = template ? { ...template.files } : workspace.files
  workspace.updatedAt = new Date().toISOString()
  saveDb()
  res.status(200).json({ success: true, workspace })
})

/** POST /api/lab/run —— SSE 流式运行（演示运行时） */
router.post('/run', async (req: Request, res: Response): Promise<void> => {
  const user = requireUser(req, res)
  if (!user) return
  const workspace = db().workspaces.find(
    (w) => w.id === req.body?.workspaceId && w.userId === user.id,
  )
  const template = workspace && templates.find((t) => t.id === workspace.templateId)
  if (!workspace || !template) {
    res.status(404).json({ success: false, error: '工作区或模板不存在' })
    return
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  if (typeof res.flushHeaders === 'function') res.flushHeaders()

  const send = (event: RunEvent): void => {
    res.write(`data: ${JSON.stringify(event)}\n\n`)
  }

  const settings = getSettings(user.id)
  const cost = template.fixture.tokens + 42

  if (settings.mode === 'hosted') {
    if (settings.quotaUsed + cost > settings.quotaLimit) {
      send({
        kind: 'error',
        text: `托管额度不足：本次预计消耗 ${cost} tokens，剩余 ${
          settings.quotaLimit - settings.quotaUsed
        }。可在「设置」切换到自带 Key（BYOK）模式。`,
      })
      send({ kind: 'done', pass: false })
      res.end()
      return
    }
    settings.quotaUsed += cost
    saveDb()
  }

  const startedAt = Date.now()
  const events = planRun(template)
  for (const event of events) {
    if (res.writableEnded) return
    send(event)
    if (event.kind === 'log') await wait(260)
    else if (event.kind === 'token') await wait(28)
    else await wait(60)
  }
  send({
    kind: 'usage',
    promptTokens: 42,
    completionTokens: template.fixture.tokens,
    totalTokens: cost,
    elapsedMs: Date.now() - startedAt,
  })
  send({ kind: 'done', pass: true })
  res.end()
})

export default router