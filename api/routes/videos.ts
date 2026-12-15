/**
 * 视频课程路由：观看完成标记与积分发放
 */
import { Router, type Request, type Response } from 'express'
import { requireUser } from '../authmid.js'
import { getProgress, saveDb } from '../db.js'
import { awardVideoPoints } from '../../shared/points.js'
import { isKnownVideo } from '../../shared/videos.js'

const router = Router()

/** POST /api/videos/:videoId/complete */
router.post('/:videoId/complete', (req: Request, res: Response): void => {
  const user = requireUser(req, res)
  if (!user) return

  const videoId = req.params.videoId
  if (!isKnownVideo(videoId)) {
    res.status(404).json({ success: false, error: '视频不存在' })
    return
  }

  const progress = getProgress(user.id)
  const awarded = awardVideoPoints(progress, videoId)
  saveDb()
  res.status(200).json({ success: true, awarded, progress })
})

export default router