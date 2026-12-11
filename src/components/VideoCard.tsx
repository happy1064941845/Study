import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import {
  EMPTY_PLACEHOLDER,
  formatViews,
  isValidVideoUrl,
  type Video,
} from '@/lib/video'

/**
 * 视频卡片：封面 / 时长 / 来源 / 标题 / 播放量 + 外链跳转与失败提示。
 */
export default function VideoCard({ video }: { video: Video }) {
  const [error, setError] = useState('')
  const valid = isValidVideoUrl(video.url)

  const openInvalid = () => {
    setError('该视频链接无效或已失效')
  }

  return (
    <article className="video-card panel rise">
      <div className="video-cover">
        {video.cover ? (
          <img
            className="video-cover-img"
            src={video.cover}
            alt={video.title}
            loading="lazy"
          />
        ) : (
          <div className="video-cover-fallback">
            <span className="mono">暂无封面</span>
          </div>
        )}
        <span className="video-duration mono">
          {video.duration || EMPTY_PLACEHOLDER}
        </span>
      </div>

      <div className="video-card-body">
        <div className="video-source-row">
          <span className="chip mono">{video.source || EMPTY_PLACEHOLDER}</span>
          <span className="mono muted text-xs">
            {video.publishedAt ? formatDate(video.publishedAt) : EMPTY_PLACEHOLDER}
          </span>
        </div>

        <h3 className="video-title">{video.title}</h3>

        <div className="video-meta-row">
          <span className="mono muted text-xs">
            播放 {formatViews(video.views) || EMPTY_PLACEHOLDER}
          </span>
          {valid ? (
            <a
              className="video-open"
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              title="在新窗口打开原视频"
            >
              打开原链接 <ArrowUpRight size={12} />
            </a>
          ) : (
            <button type="button" className="video-open" onClick={openInvalid}>
              <span className="text-danger">链接无效</span>
            </button>
          )}
        </div>

        {error && <div className="video-error">{error}</div>}
      </div>
    </article>
  )
}