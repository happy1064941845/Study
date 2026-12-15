import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ALL_SOURCES,
  EMPTY_PLACEHOLDER,
  filterAndSortVideos,
  formatViews,
  isValidVideoUrl,
  uniqueSources,
  videoUrlState,
  type Video,
} from '../src/lib/video'
import { videos } from '../src/lib/videoData'

test('首期数据包含 10 条视频', () => {
  assert.equal(videos.length, 10)
})

test('每条视频具备唯一 id 与来源', () => {
  const ids = new Set(videos.map((v) => v.id))
  assert.equal(ids.size, videos.length)
  for (const v of videos) {
    assert.ok(v.source, '来源不能为空')
  }
})

test('按发布时间默认排序为最新优先', () => {
  const sorted = filterAndSortVideos(videos)
  assert.equal(sorted.length, videos.length)
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].publishedAt || 0).getTime()
    const cur = new Date(sorted[i].publishedAt || 0).getTime()
    assert.ok(prev >= cur, '默认应为最新优先')
  }
})

test('按来源筛选只返回对应来源', () => {
  const bilibili = filterAndSortVideos(videos, { source: 'Bilibili' })
  assert.ok(bilibili.length > 0)
  assert.ok(bilibili.every((v) => v.source === 'Bilibili'))
})

test('按来源筛选不存在的来源返回空列表', () => {
  const empty = filterAndSortVideos(videos, { source: '不存在平台' })
  assert.equal(empty.length, 0)
})

test('最早发布排序为升序', () => {
  const sorted = filterAndSortVideos(videos, { sort: 'oldest' })
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].publishedAt || 0).getTime()
    const cur = new Date(sorted[i].publishedAt || 0).getTime()
    assert.ok(prev <= cur, '最早发布应为升序')
  }
})

test('来源列表去重且不含空值', () => {
  const sources = uniqueSources(videos)
  assert.deepEqual(sources, Array.from(new Set(sources)))
  assert.ok(sources.every((s) => s.length > 0))
})

test('ALL_SOURCES 不为空且非真实来源', () => {
  assert.equal(ALL_SOURCES, 'all')
  assert.ok(!uniqueSources(videos).includes(ALL_SOURCES))
})

test('URL 校验仅放行 http/https', () => {
  assert.equal(isValidVideoUrl('https://www.bilibili.com/video/BV1'), true)
  assert.equal(isValidVideoUrl('http://example.com/a'), true)
  assert.equal(isValidVideoUrl('javascript:alert(1)'), false)
  assert.equal(isValidVideoUrl('not-a-url'), false)
  assert.equal(isValidVideoUrl(''), false)
  assert.equal(isValidVideoUrl(undefined), false)
})

test('外链状态区分 valid / invalid / missing', () => {
  assert.equal(videoUrlState('https://www.bilibili.com/video/BV1'), 'valid')
  assert.equal(videoUrlState('http://example.com/a'), 'valid')
  assert.equal(videoUrlState('javascript:alert(1)'), 'invalid')
  assert.equal(videoUrlState('not-a-url'), 'invalid')
  assert.equal(videoUrlState('ftp://example.com/a'), 'invalid')
  assert.equal(videoUrlState(''), 'missing')
  assert.equal(videoUrlState(undefined), 'missing')
  assert.equal(videoUrlState('   '), 'missing')
})

test('播放量格式化与空值占位', () => {
  assert.equal(formatViews(12000), '1.2万')
  assert.equal(formatViews(1280000), '128万')
  assert.equal(formatViews(999), '999')
  assert.equal(formatViews(150000000), '1.5亿')
  assert.equal(formatViews(200000000), '2亿')
  assert.equal(formatViews(undefined), '')
  assert.equal(formatViews(NaN), '')
  assert.equal(EMPTY_PLACEHOLDER, '—')
})

test('含缺失发布时间的数据仍能被稳定排序', () => {
  const extra: Video[] = [
    { id: 'a', title: 'a', source: 'X', publishedAt: '2024-01-01T00:00:00Z' },
    { id: 'b', title: 'b', source: 'X' },
  ]
  const sorted = filterAndSortVideos(extra, { sort: 'newest' })
  assert.equal(sorted[0].id, 'a')
})