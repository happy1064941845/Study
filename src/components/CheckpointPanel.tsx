import { useState } from 'react'
import { CheckCircle2, Loader2, Wand2, XCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'
import type { CheckpointResult, Lesson } from '@/lib/types'

const typeLabel: Record<string, string> = {
  contains: '关键词校验',
  regex: '正则匹配',
  'json-schema': 'JSON Schema',
  'llm-judge': '评分量表',
}

/**
 * 自动评测面板：提交 → 失败用例 → 知识点回看
 */
export default function CheckpointPanel({
  lesson,
  initial,
}: {
  lesson: Lesson
  initial: string
}) {
  const [text, setText] = useState(initial || '')
  const [result, setResult] = useState<CheckpointResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const setProgress = useAppStore((s) => s.setProgress)

  const submit = async () => {
    if (!text.trim()) {
      setError('请先填写要提交的内容')
      return
    }
    setLoading(true)
    setError('')
    try {
      const data = await api.checkpoint(lesson.id, text, text)
      setResult(data.result)
      setProgress(data.progress)
    } catch (err: any) {
      setError(err?.message || '评测失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const checkpoint = lesson.checkpoint

  return (
    <section className="panel p-5 md:p-6" id="checkpoint">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mono muted text-xs">CHECKPOINT · 自动评测</div>
          <h3 className="text-lg font-semibold mt-1">{checkpoint.title}</h3>
        </div>
        <span className="chip mono">{typeLabel[checkpoint.type] || checkpoint.type}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {checkpoint.criteria.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>

      <label className="label mt-5 block">你的产出（提示词 / 代码 / JSON）</label>
      <textarea
        className="input mt-2 w-full scroll-thin"
        rows={6}
        value={text}
        placeholder="把本次课时的产出物粘贴到这里，提交后立即得到逐条用例判定…"
        onChange={(event) => setText(event.target.value)}
      />

      {error && <div className="result-fail mt-3 text-sm">{error}</div>}

      <div className="mt-4 flex items-center gap-3">
        <button className="btn btn-acid" onClick={submit} disabled={loading}>
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Wand2 size={15} />}
          {loading ? '评测中…' : '提交评测'}
        </button>
        <span className="mono muted text-xs">共 {checkpoint.criteria.length} 条判定标准</span>
      </div>

      {result && (
        <div className={`mt-5 ${result.passed ? 'result-pass' : 'result-fail'}`}>
          <div className="flex items-center gap-2 font-semibold">
            {result.passed ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
            {result.passed ? '通过' : '未通过'}
            <span className="mono muted text-xs">
              score {result.score} · confidence {result.confidence} · 第 {result.attempts} 次
            </span>
          </div>

          <ul className="mt-2 text-sm space-y-1">
            {result.feedback.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>

          {result.failedCases.length > 0 && (
            <div className="mt-3">
              <div className="mono muted text-xs mb-2">失败用例</div>
              <div className="space-y-2">
                {result.failedCases.map((item) => (
                  <div key={item.name} className="case-row">
                    <div className="font-medium text-sm">{item.name}</div>
                    <div className="mono text-xs muted mt-1">
                      期望：{item.expected} ｜ 实际：{item.actual}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.focusPoints.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mono muted text-xs">回看知识点：</span>
              {result.focusPoints.map((point) => (
                <span key={point.heading} className="chip chip-amber">
                  {point.heading}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}