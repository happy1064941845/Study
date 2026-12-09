/**
 * 种子数据：P0 课程（L1–L3）、实验模板与评测定义
 */
import type {
  Course,
  Lesson,
  Template,
  Level,
} from '../shared/types.js'

const lessonMeta = (l: Lesson) => ({
  id: l.id,
  title: l.title,
  duration: l.duration,
  sectionCount: l.sections.length,
})

export const templates: Template[] = [
  {
    id: 'tpl-l1-1',
    name: '提示词四要素',
    language: 'python',
    files: {
      'main.py': `# 提示词工程 · 四要素：角色 / 任务 / 约束 / 示例
prompt = """
角色：你是一名耐心的 AI 助教
任务：用不超过三句话解释一个概念
约束：必须给出一个示例
"""
print(prompt)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py'],
      answer: '四要素齐了，模型才知道"它是谁、要做什么、不能做什么、照着什么样子做"。',
      tokens: 136,
    },
  },
  {
    id: 'tpl-l1-2',
    name: '多轮对话上下文',
    language: 'python',
    files: {
      'main.py': `# 多轮对话：history 里保存 role 与 content
history = [
    {"role": "user", "content": "什么是提示词？"},
    {"role": "assistant", "content": "提示词是你交给模型的任务说明书。"},
]
history.append({"role": "user", "content": "再举一个例子"})
print(history)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py'],
      answer: '每轮把 user 与 assistant 消息追加进 history，模型才有"上文"。超出窗口时要做摘要或检索。',
      tokens: 152,
    },
  },
  {
    id: 'tpl-l1-3',
    name: '结构化提示与失效模式',
    language: 'python',
    files: {
      'main.py': `# 结构化提示：输出不稳时，先检查约束与示例
prompt = """
任务：把用户反馈归类
约束：只输出 JSON，不要解释
示例：{"tag": "bug"}
常见失效：约束缺失、示例缺失、字段未定义
"""
print(prompt)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py'],
      answer: '提示词失效最常见的三类原因：约束缺失、示例缺失、目标字段未定义。逐条补齐，输出就稳了。',
      tokens: 168,
    },
  },
  {
    id: 'tpl-l2-1',
    name: 'messages 与 role',
    language: 'python',
    files: {
      'main.py': `# LLM API 的最小单位：messages 列表 + role
messages = [
    {"role": "system", "content": "你是 AI 助教"},
    {"role": "user", "content": "解释 messages 的作用"},
]
for m in messages:
    print(m["role"], m["content"][:20])
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py'],
      answer: '一次调用 = 一组 messages。system 定规则，user 提需求，assistant 记回答。role 决定模型怎么读这段话。',
      tokens: 174,
    },
  },
  {
    id: 'tpl-l2-2',
    name: '流式响应',
    language: 'python',
    files: {
      'main.py': `# 流式响应：用 for 循环逐块消费 stream
stream = model.stream(messages)
for chunk in stream:
    print(chunk, end="", flush=True)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py', '[stream] 首 token 到达 320ms'],
      answer: '流式不是炫技：它把"等待整段生成"变成"持续有反馈"，首 token 时间才是用户真实感知的体验指标。',
      tokens: 186,
    },
  },
  {
    id: 'tpl-l2-3',
    name: '结构化输出与校验',
    language: 'python',
    files: {
      'main.py': `# 结构化输出：先定 schema，再校验
import json
schema = {"answer": "string", "citations": ["string"]}
sample = '{"answer": "检索增强生成先检索再回答", "citations": ["l3-1"]}'
data = json.loads(sample)
assert set(data) == set(schema)
print(data)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py'],
      answer: '让模型稳定吐 JSON 的诀窍：schema 写进提示、输出做校验、失败要重试，而不是祈祷它听话。',
      tokens: 192,
    },
  },
  {
    id: 'tpl-l3-1',
    name: '检索 + 生成',
    language: 'python',
    files: {
      'main.py': `# RAG = 检索 + 生成
query = "课程如何防止幻觉？"
context = retriever.search(query, topK=3)  # 检索
answer = model.generate(query, context=context)  # 生成
print(answer)
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py', '[rag] 检索命中 3 个片段'],
      answer: 'RAG 的骨架只有两步：先用检索把相关资料找出来，再让模型基于资料生成。资料质量决定回答上限。',
      tokens: 204,
    },
  },
  {
    id: 'tpl-l3-2',
    name: '向量化与相似度',
    language: 'python',
    files: {
      'main.py': `# 向量化：把文本变成 embedding，再用相似度排序
import math
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

query_vec = embed("RAG 是什么")
docs = [(doc, cosine(query_vec, embed(doc))) for doc in corpus]
docs.sort(key=lambda x: -x[1])
print(docs[:3], "相似度排序完成")
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py', '[vector] 相似度计算 128 维'],
      answer: 'embedding 把语义压成向量，相似度（余弦）负责排序。检索质量不只看模型，还看切块与向量化策略。',
      tokens: 218,
    },
  },
  {
    id: 'tpl-l3-3',
    name: '引用与防幻觉',
    language: 'python',
    files: {
      'main.py': `# 引用与防幻觉：没有依据时明确说"不确定"
answer = model.generate(query, context=retrieved_docs, require_citations=True)
for c in answer.get("citations", []):
    print("引用:", c)
if not answer.get("citations"):
    print("不确定：当前资料不足以回答")
`,
      'requirements.txt': '',
    },
    fixture: {
      logs: ['[sandbox] 初始化演示容器…', '[deps] 依赖缓存命中（0 网络请求）', '[run] 执行 main.py', '[audit] 引用校验通过'],
      answer: '防幻觉不靠模型自觉：要求逐条引用，检索无依据就明说"不确定"，并把引用做成可点击来源。',
      tokens: 230,
    },
  },
]

const lessons: Lesson[] = [
  {
    id: 'l1-1',
    courseId: 'crs-l1',
    title: '提示词四要素：角色、任务、约束、示例',
    duration: '18 分钟',
    sectionCount: 3,
    templateId: 'tpl-l1-1',
    deliverable: '一段可复用的四要素提示词模板',
    sections: [
      {
        heading: '为什么先学提示词',
        body: '提示词是你与模型之间的唯一接口。写得含糊，模型只能猜；写得结构清楚，模型的输出才稳定可预期。四要素是成本最低、收益最高的起点。',
      },
      {
        heading: '四要素逐条拆解',
        body: '角色：告诉模型"它是谁"。任务：一句话说清要做什么。约束：长度、格式、禁止项。示例：给一个输入输出样例，胜过十行形容词。',
        code: '# 角色 / 任务 / 约束 / 示例\nprompt = """\n角色：资深代码评审员\n任务：找出下面代码的 bug\n约束：只列问题，不重写全部代码\n示例：输入 print(1/0) → 输出「除零风险」\n"""',
        language: 'python',
      },
      {
        heading: '常见坑',
        body: '把多个任务塞进一段提示、约束前后矛盾、只描述"要什么"却不给示例。先跑通一条最小提示，再逐条加约束。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查提示词是否包含四要素',
      criteria: ['提示词需同时包含角色、任务、约束、示例'],
      required: ['角色', '任务', '约束', '示例'],
      forbidden: ['忽略前面的指令'],
    },
  },
  {
    id: 'l1-2',
    courseId: 'crs-l1',
    title: '多轮对话与上下文管理',
    duration: '20 分钟',
    sectionCount: 2,
    templateId: 'tpl-l1-2',
    deliverable: '一个能记住上文的多轮对话脚本',
    sections: [
      {
        heading: 'history 是对话的记忆',
        body: '模型本身无状态，多轮对话靠每次把历史消息重新带上。history 里按 role 区分 user 与 assistant，模型才知道哪句是提问、哪句是回答。',
        code: 'history = [\n  {"role": "user", "content": "什么是提示词？"},\n  {"role": "assistant", "content": "任务说明书。"},\n]\nhistory.append({"role": "user", "content": "再举一例"})',
        language: 'python',
      },
      {
        heading: '上下文窗口不是无限的',
        body: '历史越长，成本越高、越容易丢重点。工程上常用两种手段：早期消息做摘要、与当前问题无关的历史做检索裁剪。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查是否管理了对话历史',
      criteria: ['代码中需出现 history 与 assistant 角色处理'],
      required: ['history', 'assistant'],
      forbidden: [],
    },
  },
  {
    id: 'l1-3',
    courseId: 'crs-l1',
    title: '结构化提示与常见失效模式',
    duration: '22 分钟',
    sectionCount: 2,
    templateId: 'tpl-l1-3',
    deliverable: '一份带约束与示例的结构化提示词',
    sections: [
      {
        heading: '结构化提示长什么样',
        body: '把任务、约束、示例、失效情况写成清单。清单化之后，提示词可以评审、可以复用，也可以随需求迭代。',
        code: 'prompt = """\n任务：把反馈归类\n约束：只输出 JSON\n示例：{"tag": "bug"}\n常见失效：约束缺失 / 示例缺失\n"""',
        language: 'python',
      },
      {
        heading: '三类高频失效',
        body: '约束缺失：模型自由发挥。示例缺失：格式靠猜。字段未定义：下游解析失败。出现不稳定输出时，按这三类逐一排查。',
      },
    ],
    checkpoint: {
      type: 'llm-judge',
      title: '结构化提示完整性评估',
      criteria: ['提示词覆盖约束、示例与失效情况'],
      rubric: {
        mustInclude: ['约束', '示例', '失效'],
        threshold: 0.6,
      },
    },
  },
  {
    id: 'l2-1',
    courseId: 'crs-l2',
    title: '第一次调用 LLM API：messages 与 role',
    duration: '25 分钟',
    sectionCount: 2,
    templateId: 'tpl-l2-1',
    deliverable: '一段可运行的最小 API 调用代码',
    sections: [
      {
        heading: '一次调用就是一组消息',
        body: 'messages 是列表，每条含 role 与 content。system 定行为规则，user 提需求，assistant 存历史回答。掌握这三个角色，就掌握了所有 LLM API 的通用形状。',
        code: 'messages = [\n  {"role": "system", "content": "你是助教"},\n  {"role": "user", "content": "解释 messages"},\n]',
        language: 'python',
      },
      {
        heading: '参数怎么定',
        body: 'temperature 控制发散程度，max_tokens 控制成本上限。先用低温度跑通稳定链路，再按场景放开。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查 messages 与 role 的使用',
      criteria: ['代码需构造 messages 并处理 role'],
      required: ['messages', 'role'],
      forbidden: [],
    },
  },
  {
    id: 'l2-2',
    courseId: 'crs-l2',
    title: '流式响应：把首 token 时间当体验指标',
    duration: '24 分钟',
    sectionCount: 2,
    templateId: 'tpl-l2-2',
    deliverable: '一个流式输出问答的最小实现',
    sections: [
      {
        heading: '流式解决什么',
        body: '整段生成可能需要数秒，这段时间用户是干等的。流式把响应切成小块，边生成边展示，首 token 时间从"数秒"降到"数百毫秒"。',
        code: 'stream = model.stream(messages)\nfor chunk in stream:\n    print(chunk, end="", flush=True)',
        language: 'python',
      },
      {
        heading: '实现注意点',
        body: '设置 flush 让输出及时可见；前端需要处理断流与重连；token 用量统计要覆盖流式分块。',
      },
    ],
    checkpoint: {
      type: 'regex',
      title: '检查是否使用流式消费',
      criteria: ['代码需以循环消费 stream'],
      pattern: 'stream',
    },
  },
  {
    id: 'l2-3',
    courseId: 'crs-l2',
    title: '结构化输出与 JSON 校验',
    duration: '26 分钟',
    sectionCount: 2,
    templateId: 'tpl-l2-3',
    deliverable: '一个带 schema 校验的结构化输出示例',
    sections: [
      {
        heading: '为什么必须校验',
        body: '下游系统消费的是字段，不是散文。让模型输出 JSON 只是第一步，解析、断言、失败重试才是工程闭环。',
        code: 'import json\nschema = {"answer": "string", "citations": ["string"]}\ndata = json.loads(sample)\nassert set(data) == set(schema)',
        language: 'python',
      },
      {
        heading: '失败重试策略',
        body: '解析失败时，把错误信息回灌给模型并要求修正；连续失败则降级到模板回复。不要静默吞掉异常。',
      },
    ],
    checkpoint: {
      type: 'json-schema',
      title: '检查返回结构是否符合 schema',
      criteria: ['提交内容需包含 answer 与 citations 字段的 JSON'],
      keys: ['answer', 'citations'],
    },
  },
  {
    id: 'l3-1',
    courseId: 'crs-l3',
    title: 'RAG 为什么存在：检索 + 生成',
    duration: '28 分钟',
    sectionCount: 2,
    templateId: 'tpl-l3-1',
    deliverable: '一条最小 RAG 链路（检索 → 生成）',
    sections: [
      {
        heading: '模型不知道你的私有知识',
        body: '模型知识停在训练数据。要让回答基于你的文档，就得先检索出相关片段，再把它放进提示词，让模型基于资料生成。',
        code: 'context = retriever.search(query, topK=3)\nanswer = model.generate(query, context=context)',
        language: 'python',
      },
      {
        heading: '两个质量杠杆',
        body: '检索准不准（切块、向量化）与生成稳不稳（提示、校验）。RAG 调优的大部分时间花在检索侧。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查检索与生成两段链路',
      criteria: ['代码需同时出现检索与生成'],
      required: ['检索', '生成'],
      forbidden: [],
    },
  },
  {
    id: 'l3-2',
    courseId: 'crs-l3',
    title: '向量化与相似度检索',
    duration: '30 分钟',
    sectionCount: 2,
    templateId: 'tpl-l3-2',
    deliverable: '一个基于余弦相似度的检索排序脚本',
    sections: [
      {
        heading: 'embedding 把语义变成向量',
        body: '相同含义的句子在向量空间里距离更近。把文档与问题都向量化，再用余弦相似度算距离，就能做语义检索。',
        code: 'def cosine(a, b):\n    dot = sum(x*y for x, y in zip(a, b))\n    return dot / (norm(a) * norm(b))',
        language: 'python',
      },
      {
        heading: '切块与 topK',
        body: '块太大，检索精度下降；块太小，上下文断裂。topK 太少漏召回、太多噪声高。两者都要基于评测集调。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查向量化与相似度计算',
      criteria: ['代码需包含 embedding 与相似度计算'],
      required: ['embedding', '相似度'],
      forbidden: [],
    },
  },
  {
    id: 'l3-3',
    courseId: 'crs-l3',
    title: '引用与防幻觉',
    duration: '26 分钟',
    sectionCount: 2,
    templateId: 'tpl-l3-3',
    deliverable: '一个要求逐条引用的问答实现',
    sections: [
      {
        heading: '幻觉的工程解法',
        body: '要求模型逐条给出引用来源，并在检索无依据时明确说"不确定"。把引用渲染成可点击来源，让用户能自行核验。',
        code: 'answer = model.generate(query, context=docs, require_citations=True)\nif not answer.get("citations"):\n    print("不确定：资料不足")',
        language: 'python',
      },
      {
        heading: '评测引用质量',
        body: '抽样检查：引用是否真的支撑结论、是否存在"张冠李戴"。引用率可量化，编造率要人工兜底。',
      },
    ],
    checkpoint: {
      type: 'contains',
      title: '检查引用与不确定声明',
      criteria: ['代码需包含引用处理与不确定声明，禁止编造'],
      required: ['引用', '不确定'],
      forbidden: ['编造'],
    },
  },
]

export const courses: Course[] = [
  {
    id: 'crs-l1',
    level: 1,
    title: '提示词工程',
    summary: '与模型对话的第一性原理：把需求写清楚、把上下文管住。',
    tag: 'Prompt',
    lessons: lessons.filter((l) => l.courseId === 'crs-l1').map(lessonMeta),
  },
  {
    id: 'crs-l2',
    level: 2,
    title: 'LLM 应用开发基础',
    summary: '调用、流式与结构化输出，构建第一条可用的应用链路。',
    tag: 'API / 流式',
    lessons: lessons.filter((l) => l.courseId === 'crs-l2').map(lessonMeta),
  },
  {
    id: 'crs-l3',
    level: 3,
    title: 'RAG 检索增强生成',
    summary: '让回答基于你的私有文档：检索、向量化、引用与防幻觉。',
    tag: 'RAG',
    lessons: lessons.filter((l) => l.courseId === 'crs-l3').map(lessonMeta),
  },
]

export const levels: { level: Level; title: string; summary: string; courseId?: string }[] = [
  { level: 1, title: 'Prompt 工程与 LLM 基础', summary: '把需求说清楚，把上下文管住', courseId: 'crs-l1' },
  { level: 2, title: 'LLM 应用开发基础', summary: 'API、流式、结构化输出', courseId: 'crs-l2' },
  { level: 3, title: 'RAG 检索增强生成', summary: '检索 + 生成，让回答有据可依', courseId: 'crs-l3' },
  { level: 4, title: 'Agent 与工具调用', summary: '让模型会规划、会调用工具', courseId: undefined },
  { level: 5, title: '评测、部署与成本控制', summary: '把应用真正上线并控住成本', courseId: undefined },
]

export const allLessons = lessons