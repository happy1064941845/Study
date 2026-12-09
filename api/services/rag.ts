/**
 * RAG-lite：课程语料的词频检索 + 引用式回答
 */
import type {
  Citation,
  Lesson,
  TutorAnswer,
} from '../../shared/types.js'

interface CorpusEntry {
  lessonId: string
  lessonTitle: string
  heading: string
  text: string
}

export function buildCorpus(lessons: Lesson[]): CorpusEntry[] {
  const entries: CorpusEntry[] = []
  for (const lesson of lessons) {
    for (const section of lesson.sections) {
      entries.push({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        heading: section.heading,
        text: `${section.heading}。${section.body}`,
      })
    }
  }
  return entries
}

/**
 * 高频虚词二元组：避免「怎么」「什么」等泛词把无关问题误判为有依据
 */
const stopwords = new Set([
  '怎么', '什么', '么样', '么是', '么写', '么用', '么定', '如何', '为什',
  '可以', '我们', '我的', '这个', '那个', '哪些', '多少', '是否', '今天',
  '明天', '现在', '时候', '这些', '那些', '一下', '还是', '就是',
])

/** 中英混合分词：英文按词、中文按二元组，并滤除高频虚词 */
export function tokenize(input: string): string[] {
  const text = (input || '').toLowerCase()
  const latin = text.match(/[a-z][a-z0-9_]{1,}/g) || []
  const cjk = text.match(/[\u4e00-\u9fa5]+/g) || []
  const bigrams: string[] = []
  for (const run of cjk) {
    for (let i = 0; i < run.length - 1; i++) {
      bigrams.push(run.slice(i, i + 2))
    }
    if (run.length === 1) bigrams.push(run)
  }
  return [...latin, ...bigrams.filter((bigram) => !stopwords.has(bigram))]
}

export function scoreQuery(queryTokens: string[], text: string): number {
  const lower = text.toLowerCase()
  let score = 0
  for (const token of new Set(queryTokens)) {
    if (!token) continue
    const hits = lower.split(token).length - 1
    score += hits
  }
  return score
}

export function retrieve(question: string, lessons: Lesson[], topK = 3) {
  const corpus = buildCorpus(lessons)
  const queryTokens = tokenize(question)
  return corpus
    .map((entry) => ({ entry, score: scoreQuery(queryTokens, entry.text) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

function toCitations(hits: { entry: CorpusEntry }[]): Citation[] {
  return hits.map((hit) => ({
    lessonId: hit.entry.lessonId,
    lessonTitle: hit.entry.lessonTitle,
    heading: hit.entry.heading,
  }))
}

function firstSentence(text: string): string {
  const cut = text.split(/[。！？]/).filter(Boolean)[0]
  return (cut || text).trim()
}

/** 组装助教回答。hint 模式给线索，full 模式给完整解答 */
export function composeAnswer(
  question: string,
  lessons: Lesson[],
  mode: 'hint' | 'full',
): TutorAnswer {
  const hits = retrieve(question, lessons)
  const isErrorQuestion = /报错|错误|error|traceback|异常|失败/i.test(question)

  if (hits.length === 0) {
    return {
      grounded: false,
      mode,
      citations: [],
      answer: `这个问题我暂未在课程中找到依据，先不猜测。建议查阅官方文档，或把具体代码与报错粘贴给我，我再基于上下文定位。`,
    }
  }

  const citations = toCitations(hits)
  const top = hits[0].entry

  if (isErrorQuestion) {
    const steps = hits.map(
      (hit, index) =>
        `${index + 1}. 结合《${hit.entry.lessonTitle} · ${hit.entry.heading}》：${firstSentence(hit.entry.text)}`,
    )
    return {
      grounded: true,
      mode,
      citations,
      answer: [
        '原因：当前报错很可能与下面这些知识点相关，先按顺序核对。',
        ...steps,
        '修复建议：先跑通最小可复现样例，再逐条加约束；仍失败就把运行输出的前 10 行发我。',
      ].join('\n'),
    }
  }

  if (mode === 'hint') {
    return {
      grounded: true,
      mode,
      citations,
      answer: [
        `先给你一条线索，不直接给完整答案：这道题的关键在「${top.heading}」。`,
        `提示：${firstSentence(top.text)}`,
        hits[1]
          ? `如果卡住，可以再回顾「${hits[1].entry.heading}」，然后回到课程里对照代码块重试。`
          : '可以先把提示词或代码按课程里的代码块对照改写，再提交评测。',
      ].join('\n'),
    }
  }

  const details = hits.map(
    (hit) => `- 《${hit.entry.lessonTitle} · ${hit.entry.heading}》：${hit.entry.text}`,
  )
  return {
    grounded: true,
    mode,
    citations,
    answer: [
      '根据课程内容，完整解答如下：',
      ...details,
      '落地步骤：1) 按上面的知识点改写你的提示词/代码；2) 在 Lab 运行；3) 提交 Checkpoint；4) 失败时对照失败用例修正。',
    ].join('\n'),
  }
}