import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Lightbulb, MessageSquare, Send, Sparkles, X } from 'lucide-react'
import { api } from '@/lib/api'
import { lessonHref } from '@/lib/utils'
import type { Citation } from '@/lib/types'

interface ChatMessage {
  role: 'user' | 'tutor'
  text: string
  citations?: Citation[]
  grounded?: boolean
}

/**
 * AI 助教：浮动入口 + 抽屉对话，回答带课程引用
 */
export default function TutorDrawer({
  lessonId,
  lessonTitle,
  code,
}: {
  lessonId?: string
  lessonTitle?: string
  code?: string
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'hint' | 'full'>('hint')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const send = async () => {
    const question = input.trim()
    if (!question || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: question }])
    setLoading(true)
    try {
      const data = await api.tutor({ question, lessonId, code, mode })
      setMessages((prev) => [
        ...prev,
        {
          role: 'tutor',
          text: data.answer.answer,
          citations: data.answer.citations,
          grounded: data.answer.grounded,
        },
      ])
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'tutor', text: err?.message || '助教暂时无法回答，请稍后再试。' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {!open && (
        <button
          className="floating-tutor"
          title="唤起 AI 助教"
          onClick={() => setOpen(true)}
        >
          <Sparkles size={18} />
          <span>AI 助教</span>
        </button>
      )}

      {open && (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <aside className="drawer">
            <header className="flex items-center justify-between px-4 py-3 hairline">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} />
                <div>
                  <div className="font-semibold text-sm">AI 助教</div>
                  <div className="mono muted text-xs">
                    {lessonTitle ? `基于《${lessonTitle}》` : '基于全部课程'}
                  </div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
                <X size={15} />
              </button>
            </header>

            <div className="flex items-center gap-2 px-4 py-2 hairline">
              <button
                className={`chip ${mode === 'hint' ? 'chip-acid' : ''}`}
                onClick={() => setMode('hint')}
              >
                <Lightbulb size={12} /> 给线索
              </button>
              <button
                className={`chip ${mode === 'full' ? 'chip-acid' : ''}`}
                onClick={() => setMode('full')}
              >
                直接解答
              </button>
            </div>

            <div className="chat-scroll scroll-thin">
              {messages.length === 0 && (
                <div className="bubble tutor">
                  把卡住的地方说具体一点，例如「为什么流式响应要用 for 循环消费？」
                  我会引用课程原文作答；找不到依据时会明确说不确定。
                </div>
              )}
              {messages.map((msg, index) => (
                <div key={index} className={`bubble ${msg.role}`}>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.citations.map((citation) => (
                        <NavLink
                          key={`${citation.lessonId}-${citation.heading}`}
                          to={lessonHref(citation.lessonId)}
                          className="citation"
                          onClick={() => setOpen(false)}
                        >
                          {citation.lessonTitle} · {citation.heading}
                        </NavLink>
                      ))}
                    </div>
                  )}
                  {msg.grounded === false && (
                    <div className="mono muted text-xs mt-2">未在课程中找到依据</div>
                  )}
                </div>
              ))}
              {loading && <div className="bubble tutor mono muted">助教检索课程中…</div>}
            </div>

            <div className="chat-input">
              <input
                className="input flex-1"
                value={input}
                placeholder="输入你的问题，回车发送…"
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') send()
                }}
              />
              <button className="btn btn-acid btn-sm" onClick={send} disabled={loading}>
                <Send size={14} />
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  )
}