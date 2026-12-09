/**
 * Checkpoint 评测器：contains / regex / json-schema / llm-judge（规则化）
 */
import type {
  CheckpointResult,
  CheckpointSpec,
  FailedCase,
  FocusPoint,
  Lesson,
} from '../../shared/types.js'

function extractJsonBlock(input: string): any {
  const match = input.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    return JSON.parse(match[0])
  } catch {
    return null
  }
}

export function evaluateCheckpoint(
  spec: CheckpointSpec,
  submission: string,
  lesson: Lesson,
  attempts: number,
): CheckpointResult {
  const text = submission || ''
  const failedCases: FailedCase[] = []
  let passed = false
  let score = 0
  let confidence = 0.95

  if (spec.type === 'contains') {
    const missing = (spec.required || []).filter((keyword) => !text.includes(keyword))
    const forbidden = (spec.forbidden || []).filter((keyword) => text.includes(keyword))
    for (const keyword of missing) {
      failedCases.push({
        name: `缺少要素：${keyword}`,
        expected: `提交内容包含「${keyword}」`,
        actual: '未找到该要素',
      })
    }
    for (const keyword of forbidden) {
      failedCases.push({
        name: `出现禁用内容：${keyword}`,
        expected: `不得出现「${keyword}」`,
        actual: '出现禁用内容',
      })
    }
    passed = missing.length === 0 && forbidden.length === 0
    score = passed
      ? 1
      : (spec.required || []).length
        ? ((spec.required || []).length - missing.length) / (spec.required || []).length
        : 0
  } else if (spec.type === 'regex') {
    const pattern = new RegExp(spec.pattern || '.*')
    passed = pattern.test(text)
    score = passed ? 1 : 0
    confidence = 0.9
    if (!passed) {
      failedCases.push({
        name: '未匹配流式写法',
        expected: `匹配模式 /${spec.pattern}/`,
        actual: '未匹配到有效写法',
      })
    }
  } else if (spec.type === 'json-schema') {
    const data = extractJsonBlock(text)
    const keys = spec.keys || []
    if (!data) {
      failedCases.push({
        name: '无法解析 JSON',
        expected: '提交内容含合法 JSON 对象',
        actual: '未找到可解析的 JSON',
      })
      score = 0
    } else {
      const missing = keys.filter((key) => !(key in data))
      for (const key of missing) {
        failedCases.push({
          name: `缺少字段：${key}`,
          expected: `JSON 含字段「${key}」`,
          actual: `实际字段：${Object.keys(data).join(', ') || '无'}`,
        })
      }
      passed = missing.length === 0
      score = keys.length ? (keys.length - missing.length) / keys.length : 0
      confidence = 0.92
    }
  } else if (spec.type === 'llm-judge') {
    const rubric = spec.rubric || { mustInclude: [], threshold: 0.6 }
    const hits = rubric.mustInclude.filter((keyword) => text.includes(keyword))
    score = rubric.mustInclude.length ? hits.length / rubric.mustInclude.length : 0
    passed = score >= rubric.threshold
    confidence = 0.78
    for (const keyword of rubric.mustInclude.filter((k) => !text.includes(k))) {
      failedCases.push({
        name: `评分项未覆盖：${keyword}`,
        expected: `回答体现「${keyword}」`,
        actual: '评分项缺失',
      })
    }
  }

  const keywords = [
    ...(spec.required || []),
    ...(spec.rubric?.mustInclude || []),
  ]
  const focusPoints: FocusPoint[] = lesson.sections
    .filter((section) =>
      keywords.some(
        (keyword) => section.heading.includes(keyword) || section.body.includes(keyword),
      ),
    )
    .slice(0, 2)
    .map((section) => ({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      heading: section.heading,
    }))
  if (focusPoints.length === 0 && lesson.sections[0]) {
    focusPoints.push({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      heading: lesson.sections[0].heading,
    })
  }

  const feedback: string[] = passed
    ? [`通过：${spec.title}。可以进入下一节，或去 Lab 把产出物带走。`]
    : [
        `未通过：${spec.title}。`,
        failedCases.length ? `先修正 ${failedCases.length} 条失败用例。` : '',
        focusPoints.length ? `回看知识点：${focusPoints.map((p) => p.heading).join('、')}。` : '',
        attempts >= 2 ? '提示：可以切到助教「直接解答」模式，对照步骤再试一次。' : '',
      ].filter(Boolean)

  return {
    passed,
    score: Math.round(score * 100) / 100,
    feedback,
    failedCases,
    focusPoints,
    attempts,
    confidence,
    type: spec.type,
  }
}