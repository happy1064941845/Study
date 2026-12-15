import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import VideoCard from '@/components/VideoCard'
import {
  ALL_SOURCES,
  filterAndSortVideos,
  uniqueSources,
  type VideoSort,
} from '@/lib/video'
import { videos } from '@/lib/videoData'

/**
 * AI 学习视频：外链聚合列表，支持按来源筛选、按发布时间排序。
 */
export default function Videos() {
  const [source, setSource] = useState<string>(ALL_SOURCES)
  const [sort, setSort] = useState<VideoSort>('newest')

  const sources = useMemo(() => uniqueSources(videos), [])
  const list = useMemo(
    () => filterAndSortVideos(videos, { source, sort }),
    [source, sort],
  )

  return (
    <div className="rise">
      <div className="kicker mono">VIDEO LIBRARY</div>
      <h1 className="display mt-3">AI 学习视频</h1>
      <p className="muted mt-3 max-w-2xl">
        精选业界主流 AI 学习视频，点击跳转原平台观看。首期聚合 {videos.length} 条，支持按来源与发布时间筛选。
      </p>

      <div className="video-filters mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono muted text-xs">来源</span>
          <button
            type="button"
            className={`chip ${source === ALL_SOURCES ? 'chip-acid' : ''}`}
            aria-pressed={source === ALL_SOURCES}
            onClick={() => setSource(ALL_SOURCES)}
          >
            全部
          </button>
          {sources.map((s) => (
            <button
              type="button"
              key={s}
              className={`chip ${source === s ? 'chip-acid' : ''}`}
              aria-pressed={source === s}
              onClick={() => setSource(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mono muted text-xs">排序</span>
          <button
            type="button"
            className={`chip ${sort === 'newest' ? 'chip-acid' : ''}`}
            aria-pressed={sort === 'newest'}
            onClick={() => setSort('newest')}
          >
            最新发布
          </button>
          <button
            type="button"
            className={`chip ${sort === 'oldest' ? 'chip-acid' : ''}`}
            aria-pressed={sort === 'oldest'}
            onClick={() => setSort('oldest')}
          >
            最早发布
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="panel p-10 mt-6 text-center">
          <Play size={26} className="mx-auto" style={{ color: 'var(--acid)' }} />
          <h3 className="mt-3 font-semibold">暂无可展示的视频</h3>
          <p className="muted text-sm mt-1">换个来源筛选试试。</p>
        </div>
      ) : (
        <div className="video-grid mt-6">
          {list.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  )
}