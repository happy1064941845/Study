import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import {
  EMPTY_PLACEHOLDER,
  formatViews,
  videoUrlState,
  type Video,
} from '@/lib/video'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'

/**
 * 视频卡片：封面 / 时长 / 来源 / 标题 / 播放量 + 外链跳转与失败提示，
 * 以及「完成观看」标记（观看完成后 +10 积分，重复完成不重复计分）。
 *
 * 链接状态三态处理（见 videoUrlState）：
 * - valid：封面与标题均为可点链接，键盘可达，跳转原链接；
 * - invalid：展示红色「链接无效」，点击给出失败提示；
 * - missing：展示空值占位「暂无链接」，不可点。
 */
export default function VideoCard({ video }: { video: Video }) {
  const [coverBroken, setCoverBroken] = useState(false)
  const [error, setError] = useState('')
  const [completing, setCompleting] = useState(false)
  const progress = useAppStore((s) => s.progress)
  const setProgress = useAppStore((s) => s.setProgress)
  const completed = Boolean(progress?.completedVideoIds?.includes(video.id))
  const linkState = videoUrlState(video.url)
  const openInvalid = () => {
    setError('该视频链接无效或已失效')
  }

  const complete = async () => {
    setCompleting(true)
    setError('')
    try {
      const res = await api.completeVideo(video.id)
      setProgress(res.progress)
    } catch (err) {
      setError(err?.message || '完成标记失败')
    } finally {
      setCompleting(false)
    }
  }

  const cover = (
    <>
      {video.cover && !coverBroken ? (
        <img
          className="video-cover-img"
          src={video.cover}
          alt={video.title}
          loading="lazy"
          onError={() => setCoverBroken(true)}
        />
      ) : (
        <div className="video-cover-fallback">
          <span className="mono">暂无封面</span>
        </div>
      )}
      <span className="video-duration mono">
        {video.duration || EMPTY_PLACEHOLDER}
      </span>
    </>
  )

  return (
    <article className="video-card panel rise">
      {linkState === 'valid' ? (
        <a
          className="video-cover video-cover-link"
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          title="在新窗口打开原视频"
        >
          {cover}
        </a>
      ) : (
        <div className="video-cover">{cover}</div>
      )}

      <div className="video-card-body">
        <div className="video-source-row">
          <span className="chip mono">{video.source || EMPTY_PLACEHOLDER}</span>
          <span className="mono muted text-xs">
            {video.publishedAt ? formatDate(video.publishedAt) : EMPTY_PLACEHOLDER}
          </span>
        </div>

        {linkState === 'valid' ? (
          <h3 className="video-title">
            <a
              className="video-title-link"
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              title="在新窗口打开原视频"
            >
              {video.title}
            </a>
          </h3>
        ) : (
          <h3 className="video-title">{video.title}</h3>
        )}

        <div className="video-meta-row">
          <span className="mono muted text-xs">
            播放 {formatViews(video.views) || EMPTY_PLACEHOLDER}
          </span>
          {linkState === 'valid' ? (
            <a
              className="video-open"
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              title="在新窗口打开原视频"
            >
              打开原链接 <ArrowUpRight size={12} />
            </a>
          ) : linkState === 'invalid' ? (
            <button type="button" className="video-open" onClick={openInvalid}>
              <span className="text-danger">链接无效</span>
            </button>
          ) : (
            <span className="video-open-empty mono muted">暂无链接</span>
          )}
        </div>

        <div className="video-complete-row">
          {completed ? (
            <span className="chip chip-acid">
              <CheckCircle2 size={13} /> 已完成 · 已得 10 积分
            </span>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={complete}
              disabled={completing}
            >
              {completing ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              完成观看 · +10 积分
            </button>
          )}
        </div>

        {error && <div className="video-error">{error}</div>}
      </div>
    </article>
  )
}