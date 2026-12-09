import type { ReactNode } from 'react'

/**
 * 轻量富文本渲染：支持 **加粗** 与 `行内代码`
 */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let last = 0
  let key = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const token = match[0]
    if (token.startsWith('**')) {
      nodes.push(<strong key={`b${key++}`}>{token.slice(2, -2)}</strong>)
    } else {
      nodes.push(
        <code key={`c${key++}`} className="inline-code">
          {token.slice(1, -1)}
        </code>,
      )
    }
    last = match.index + token.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export default function MarkdownLite({ text }: { text: string }) {
  const lines = (text || '').split('\n').filter((line) => line.trim().length > 0)
  return (
    <div className="lesson-body">
      {lines.map((line, index) => (
        <p key={index}>{renderInline(line)}</p>
      ))}
    </div>
  )
}