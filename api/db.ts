/**
 * JSON 文件持久化（原型期数据层）
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { normalizeProgress } from '../shared/points.js'

export interface DbShape {
  users: any[]
  progress: any[]
  workspaces: any[]
  settings: any[]
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
const dbFile = path.join(dataDir, 'db.json')

const empty: DbShape = { users: [], progress: [], workspaces: [], settings: [] }

let store: DbShape = load()

function load(): DbShape {
  try {
    if (fs.existsSync(dbFile)) {
      const raw = JSON.parse(fs.readFileSync(dbFile, 'utf-8'))
      return { ...empty, ...raw }
    }
  } catch {
    // 损坏时回退到空库
  }
  return { ...empty }
}

export function db(): DbShape {
  return store
}

export function saveDb(): void {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(dbFile, JSON.stringify(store, null, 2), 'utf-8')
  } catch (error) {
    console.log('[db] save failed', error)
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** 查询或创建用户的进度记录 */
export function getProgress(userId: string) {
  let progress = store.progress.find((p) => p.userId === userId)
  if (!progress) {
    progress = {
      userId,
      completedLessonIds: [],
      lessonState: {},
      points: 0,
      completedVideoIds: [],
      updatedAt: new Date().toISOString(),
    }
    store.progress.push(progress)
    saveDb()
  } else if (normalizeProgress(progress)) {
    saveDb()
  }
  return progress
}

/** 查询或创建用户的设置记录 */
export function getSettings(userId: string) {
  let settings = store.settings.find((s) => s.userId === userId)
  if (!settings) {
    settings = {
      userId,
      mode: 'hosted',
      apiKeyMasked: '',
      quotaUsed: 0,
      quotaLimit: 20000,
    }
    store.settings.push(settings)
    saveDb()
  }
  return settings
}