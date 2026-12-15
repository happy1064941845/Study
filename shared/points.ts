/**
 * 积分发放纯函数：幂等 +10 与旧数据兜底，供后端路由与单元测试复用。
 */
import type { Progress } from './types'

/** 每完成一个视频课程发放的积分 */
export const VIDEO_COMPLETE_POINTS = 10

/**
 * 兜底旧数据：points 缺字段修复为 0，completedVideoIds 缺字段修复为空数组。
 * 返回是否发生过修复（调用方可据此决定是否持久化）。
 */
export function normalizeProgress(progress: Progress): boolean {
  let changed = false
  if (typeof progress.points !== 'number' || Number.isNaN(progress.points)) {
    progress.points = 0
    changed = true
  }
  if (!Array.isArray(progress.completedVideoIds)) {
    progress.completedVideoIds = []
    changed = true
  }
  return changed
}

/**
 * 幂等完成视频：已计入完成记录则返回 false（不重复计分），
 * 否则记录并 +10 积分，返回 true。
 */
export function awardVideoPoints(
  progress: Progress,
  videoId: string,
  now?: string,
): boolean {
  normalizeProgress(progress)
  if (progress.completedVideoIds.includes(videoId)) return false
  progress.completedVideoIds.push(videoId)
  progress.points += VIDEO_COMPLETE_POINTS
  progress.updatedAt = now ?? new Date().toISOString()
  return true
}