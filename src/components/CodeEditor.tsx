import { useMemo, useRef } from 'react'

/**
 * 极简代码编辑器：行号 + 文本域 + 滚动同步
 */
export default function CodeEditor({
  value,
  onChange,
  readOnly = false,
}: {
  value: string
  onChange: (value: string) => void
  readOnly?: boolean
}) {
  const numbersRef = useRef<HTMLDivElement>(null)
  const lineCount = useMemo(() => value.split('\n').length, [value])
  const numbers = useMemo(
    () => Array.from({ length: Math.max(lineCount, 1) }, (_, i) => i + 1),
    [lineCount],
  )

  return (
    <div className="editor-wrap">
      <div className="line-nums" ref={numbersRef}>
        {numbers.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>
      <textarea
        className="editor-area code-input"
        value={value}
        readOnly={readOnly}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onScroll={(event) => {
          if (numbersRef.current) {
            numbersRef.current.scrollTop = event.currentTarget.scrollTop
          }
        }}
      />
    </div>
  )
}