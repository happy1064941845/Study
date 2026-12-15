/**
 * 视频课程：数据模型 + 纯函数（筛选/排序/URL 校验），供页面与单元测试复用。
 */

export type VideoSort = 'newest' | 'oldest'

export interface Video {
  id: string
  title: string
  /** 封面图 URL；缺失时展示占位 */
  cover?: string
  /** 时长，如 "12:30"；缺失时展示空值占位 */
  duration?: string
  /** 来源平台，用于分组/筛选 */
  source: string
  /** 播放量；缺失时展示空值占位 */
  views?: number
  /** 发布时间（ISO 字符串），用于排序 */
  publishedAt?: string
  /** 原始视频链接 */
  url?: string
}

export interface VideoQuery {
  source?: string
  sort?: VideoSort
}

/** 来源筛选的「全部」取值 */
export const ALL_SOURCES = 'all'

/** 缺失字段的统一空值占位符 */
export const EMPTY_PLACEHOLDER = '—'

function parseTime(iso?: string): number {
  if (!iso) return 0
  const t = new Date(iso).getTime()
  return Number.isNaN(t) ? 0 : t
}

/**
 * 校验外链是否可安全跳转：仅允许 http / https 协议。
 * 拦截空值、非法 URL 与 javascript: 等危险协议。
 */
export function isValidVideoUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export type VideoUrlState = 'valid' | 'invalid' | 'missing'

/**
 * 分类外链状态，供卡片区分三种渲染：
 * - 'valid'   非空且为 http/https，可安全跳转；
 * - 'invalid' 提供了链接但协议非法（如 javascript:、非 URL），需给出失败提示；
 * - 'missing' 未提供链接（空值/空白串），展示空值占位且不可点。
 */
export function videoUrlState(url?: string): VideoUrlState {
  if (!url || url.trim() === '') return 'missing'
  return isValidVideoUrl(url) ? 'valid' : 'invalid'
}

/** 按来源筛选并按发布时间排序；缺发布时间按 0 处理（依赖稳定排序保持相对顺序）。 */
export function filterAndSortVideos(
  videos: Video[],
  query: VideoQuery = {},
): Video[] {
  const { source = ALL_SOURCES, sort = 'newest' } = query
  let result = videos.slice()
  if (source !== ALL_SOURCES) {
    result = result.filter((v) => v.source === source)
  }
  return result.sort((a, b) => {
    const ta = parseTime(a.publishedAt)
    const tb = parseTime(b.publishedAt)
    if (ta === tb) return 0
    return sort === 'newest' ? tb - ta : ta - tb
  })
}

/** 去重后的来源列表（去空、按字典序），用于渲染筛选按钮。 */
export function uniqueSources(videos: Video[]): string[] {
  return Array.from(
    new Set(videos.map((v) => v.source).filter((s): s is string => Boolean(s))),
  ).sort()
}

/** 去掉整数尾随的 ".0"，如 "128.0" → "128"，"1.2" 保持不变。 */
function trimTrailingZero(value: string): string {
  return value.endsWith('.0') ? value.slice(0, -2) : value
}

/** 播放量人性化：12000 → "1.2万"、1280000 → "128万"；缺失/非法 → 空串，页面再回退为占位符。 */
export function formatViews(views?: number): string {
  if (typeof views !== 'number' || Number.isNaN(views)) return ''
  if (views >= 100000000) return `${trimTrailingZero((views / 100000000).toFixed(1))}亿`
  if (views >= 10000) return `${trimTrailingZero((views / 10000).toFixed(1))}万`
  return String(views)
}