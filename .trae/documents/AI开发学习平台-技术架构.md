# AI 开发学习平台 技术架构（P0 / MVP）

## 1. 架构设计

```mermaid
flowchart LR
    subgraph Frontend["前端 React@18 + Vite + Tailwind"]
        P["页面: 登录/路径/课程/Lab/工作区/设置"]
        S["zustand 状态 + fetch 封装"]
    end
    subgraph Backend["后端 Express@4"]
        R["路由: auth/courses/progress/lab/tutor/checkpoint/settings"]
        RT["演示运行时（SSE 流式，脚本化输出）"]
        RG["课程检索（RAG-lite，词频评分 + 引用）"]
    end
    subgraph Data["数据层"]
        DB["JSON 文件存储 api/data/db.json（原型期）"]
        SEED["种子数据 api/seed.ts（L1-L3 课程/模板/评测）"]
    end
    Frontend --> R
    R --> DB
    SEED --> DB
    RT --> R
    RG --> R
```

## 2. 技术说明

- 前端：React@18 + react-router-dom@7 + Vite + Tailwind（tailwindcss@3）+ zustand
- 后端：Express@4（ESM + TypeScript）
- 数据库：原型期使用 JSON 文件持久化（`api/data/db.json`），接口层可平滑替换 SQLite/PostgreSQL
- 认证：原型使用演示登录签发本地 token（预留 GitHub OAuth 接口位）
- 流式：SSE（`text/event-stream`），前端 EventSource/POST fetch 流读取

## 3. 路由定义

| 路由 | 用途 |
|---|---|
| /login | 登录页（GitHub 授权风格） |
| /paths | 学习路径与能力地图 |
| /courses/:courseId/:lessonId | 课程页（正文 + Checkpoint + 助教） |
| /lab/:workspaceId | Lab 实验环境 |
| /workspaces | 我的工作区 |
| /settings | 设置（额度 / BYOK） |

## 4. API 定义

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/auth/demo | 演示登录，返回 token + 用户 |
| GET | /api/me | 当前用户 |
| GET | /api/paths | 能力节点 + 课程进度 |
| GET | /api/courses/:courseId | 课程与课时列表 |
| GET | /api/lessons/:lessonId | 课时详情（正文/模板/评测） |
| GET | /api/progress | 学习进度 |
| POST | /api/progress/:lessonId/save | 保存节内位置/代码 |
| POST | /api/progress/:lessonId/complete | 完成课时 |
| POST | /api/lab/workspaces | 从模板创建工作区 |
| GET | /api/lab/workspaces | 工作区列表 |
| GET | /api/lab/workspaces/:id | 工作区详情 |
| PUT | /api/lab/workspaces/:id | 保存文件与状态 |
| POST | /api/lab/run | 运行（SSE 流式） |
| POST | /api/checkpoint/:lessonId | 提交评测，返回结果与知识点定位 |
| POST | /api/tutor/ask | 助教问答（携带课程/代码上下文，返回引用） |
| GET | /api/settings | 额度与模式 |
| PUT | /api/settings | 切换模式 / 保存 BYOK（掩码回显） |

## 5. 服务端架构图

```mermaid
flowchart TD
    C["Controller: api/routes/*.ts"] --> SV["Service: 进度/评测/检索/运行时"]
    SV --> RP["Repository: api/db.ts（JSON 存储）"]
    RP --> D[("api/data/db.json")]
```

## 6. 数据模型

### 6.1 实体定义

```mermaid
erDiagram
    USER ||--o{ PROGRESS : has
    USER ||--o{ WORKSPACE : owns
    USER ||--|| SETTINGS : has
    COURSE ||--o{ LESSON : contains
    LESSON ||--o| CHECKPOINT : has
    LESSON }o--|| TEMPLATE : uses
    WORKSPACE }o--|| TEMPLATE : based_on
```

### 6.2 数据说明

- `users`: id, handle, name, avatarSeed
- `progress`: userId, completedLessonIds[], lessonState{scroll, code, attempts}, updatedAt
- `workspaces`: id, userId, templateId, name, files{path:content}, updatedAt
- `settings`: userId, mode(hosted|byok), apiKeyMasked, quotaUsed, quotaLimit
- `courses`: id, level, title, summary, lessons[]
- `lessons`: id, title, duration, sections[], templateId, checkpoint{type,spec,rubric}, deliverable
- `templates`: id, name, language, files{}, fixture{answerTokens[], logs[]}
- `checkpoints` 类型：contains（必含/禁含）、json-schema（轻量）、regex、llm-judge（规则化评分 + 置信度）

## 7. 关键实现约束

1. Lab 原型不执行任意用户代码：按模板 fixture 生成 SSE 流；真实执行与 BYOK 调用预留接口。
2. 助教回答必须携带可点击引用；检索分数低于阈值时明确声明「课程中未找到依据」。
3. 托管额度按运行 token 计量，耗尽阻止运行并给出获取方式提示。
4. 类型安全：全量 TypeScript，`pnpm run check` 必须通过。
5. 测试：核心纯函数（检索评分、评测器、额度计量）使用 node:test + tsx 覆盖；接口用 curl 联调。