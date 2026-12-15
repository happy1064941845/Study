import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import {
  awardVideoPoints,
  normalizeProgress,
  VIDEO_COMPLETE_POINTS,
} from '../shared/points'
import { isKnownVideo, videos, videoIds } from '../shared/videos'
import type { Progress } from '../shared/types'
import app from '../api/app'

function makeProgress(overrides: Partial<Progress> = {}): Progress {
  return {
    userId: 'u-test',
    completedLessonIds: [],
    lessonState: {},
    points: 0,
    completedVideoIds: [],
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

test('完成视频 +10 并记录', () => {
  const p = makeProgress()
  const awarded = awardVideoPoints(p, 'v-001', '2024-01-01T00:00:01Z')
  assert.equal(awarded, true)
  assert.equal(p.points, VIDEO_COMPLETE_POINTS)
  assert.deepEqual(p.completedVideoIds, ['v-001'])
  assert.equal(p.updatedAt, '2024-01-01T00:00:01Z')
})

test('重复完成不重复计分', () => {
  const p = makeProgress({ points: 10, completedVideoIds: ['v-001'] })
  const awarded = awardVideoPoints(p, 'v-001')
  assert.equal(awarded, false)
  assert.equal(p.points, 10)
  assert.equal(p.completedVideoIds.length, 1)
})

test('积分累计：多视频叠加', () => {
  const p = makeProgress()
  awardVideoPoints(p, 'v-001')
  awardVideoPoints(p, 'v-002')
  assert.equal(p.points, VIDEO_COMPLETE_POINTS * 2)
  assert.deepEqual(p.completedVideoIds, ['v-001', 'v-002'])
})

test('旧数据兜底：缺字段规范化为 0 / 空数组', () => {
  const legacy = {
    userId: 'u-legacy',
    completedLessonIds: [],
    lessonState: {},
    updatedAt: '2024-01-01T00:00:00Z',
  } as unknown as Progress
  const changed = normalizeProgress(legacy)
  assert.equal(changed, true)
  assert.equal(legacy.points, 0)
  assert.deepEqual(legacy.completedVideoIds, [])
})

test('旧数据兜底：awardVideoPoints 也能在缺字段数据上计分', () => {
  const legacy = {
    userId: 'u-legacy',
    completedLessonIds: [],
    lessonState: {},
    updatedAt: '2024-01-01T00:00:00Z',
  } as unknown as Progress
  awardVideoPoints(legacy, 'v-001')
  assert.equal(legacy.points, VIDEO_COMPLETE_POINTS)
  assert.deepEqual(legacy.completedVideoIds, ['v-001'])
})

test('视频清单 id 唯一且覆盖首期数据', () => {
  assert.equal(videos.length, 10)
  assert.equal(videoIds.length, 10)
  assert.equal(new Set(videoIds).size, videoIds.length)
  assert.ok(isKnownVideo('v-001'))
})

test('未知 videoId 判定为不存在', () => {
  assert.equal(isKnownVideo('v-999'), false)
  assert.equal(isKnownVideo(''), false)
})

// ---- 集成测试：走真实 express 路由，校验 401 / 404 / 幂等 / 累计 ----
let server: Server
let baseUrl = ''

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      const port = typeof addr === 'object' && addr ? addr.port : 0
      baseUrl = `http://127.0.0.1:${port}`
      resolve()
    })
  })
})

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()))
})

let seq = 0
async function login(): Promise<string> {
  seq += 1
  const handle = `tester-${Date.now().toString(36)}-${seq}`
  const res = await fetch(`${baseUrl}/api/auth/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ handle }),
  })
  const data = await res.json()
  return data.token as string
}

async function complete(token: string, videoId: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${baseUrl}/api/videos/${videoId}/complete`, {
    method: 'POST',
    headers,
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

test('未登录完成视频返回 401', async () => {
  const { status } = await complete('', 'v-001')
  assert.equal(status, 401)
})

test('无效 videoId 返回 404', async () => {
  const token = await login()
  const { status } = await complete(token, 'v-999')
  assert.equal(status, 404)
})

test('完成视频 +10（接口）', async () => {
  const token = await login()
  const { status, data } = await complete(token, 'v-001')
  assert.equal(status, 200)
  assert.equal(data.awarded, true)
  assert.equal(data.progress.points, VIDEO_COMPLETE_POINTS)
  assert.ok(data.progress.completedVideoIds.includes('v-001'))
})

test('重复完成不重复计分（接口）', async () => {
  const token = await login()
  await complete(token, 'v-001')
  const { status, data } = await complete(token, 'v-001')
  assert.equal(status, 200)
  assert.equal(data.awarded, false)
  assert.equal(data.progress.points, VIDEO_COMPLETE_POINTS)
  assert.equal(data.progress.completedVideoIds.length, 1)
})

test('积分累计（接口）', async () => {
  const token = await login()
  await complete(token, 'v-001')
  const { status, data } = await complete(token, 'v-002')
  assert.equal(status, 200)
  assert.equal(data.awarded, true)
  assert.equal(data.progress.points, VIDEO_COMPLETE_POINTS * 2)
})