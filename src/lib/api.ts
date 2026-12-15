/**
 * 前端 API 封装：统一令牌、错误翻译与流式读取
 */
import type {
  CheckpointResult,
  Course,
  Course as CourseType,
  Lesson,
  PathNode,
  Progress,
  RunEvent,
  Settings,
  Template,
  TutorAnswer,
  User,
  Workspace,
} from './types'
import type { Workspace as WorkspaceType } from './types'

const TOKEN_KEY = 'stude.token'

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`/api${path}`, { ...init, headers })
  const data = await response.json().catch(() => ({}))
  if (response.status === 401) {
    clearToken()
    throw new ApiError('登录已过期，请重新登录')
  }
  if (!response.ok || data.success === false) {
    throw new ApiError(data.error || `请求失败（${response.status}）`)
  }
  return data as T
}

export const api = {
  loginDemo: (handle: string) =>
    request<{ token: string; user: User; settings: Settings; progress: Progress }>(
      '/auth/demo',
      { method: 'POST', body: JSON.stringify({ handle }) },
    ),
  me: () => request<{ user: User; settings: Settings; progress: Progress }>('/me'),
  paths: () =>
    request<{ nodes: PathNode[]; courses: CourseType[]; progress: Progress }>('/paths'),
  course: (courseId: string) =>
    request<{ course: Course; progress: Progress }>(`/courses/${courseId}`),
  lesson: (lessonId: string) =>
    request<{
      lesson: Lesson
      template?: Template
      course?: Course
      prevLessonId: string | null
      nextLessonId: string | null
      progress: Progress
    }>(`/lessons/${lessonId}`),
  saveLesson: (lessonId: string, payload: { scroll?: number; code?: string }) =>
    request<{ progress: Progress }>(`/progress/${lessonId}/save`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeLesson: (lessonId: string) =>
    request<{ progress: Progress }>(`/progress/${lessonId}/complete`, { method: 'POST' }),
  completeVideo: (videoId: string) =>
    request<{ awarded: boolean; progress: Progress }>(`/videos/${videoId}/complete`, {
      method: 'POST',
    }),
  templates: () => request<{ templates: Template[] }>('/lab/templates'),
  createWorkspace: (templateId: string, name?: string) =>
    request<{ workspace: WorkspaceType }>('/lab/workspaces', {
      method: 'POST',
      body: JSON.stringify({ templateId, name }),
    }),
  workspaces: () =>
    request<{ workspaces: WorkspaceType[]; templates: Template[] }>('/lab/workspaces'),
  workspace: (id: string) =>
    request<{ workspace: WorkspaceType; template?: Template; settings: Settings }>(
      `/lab/workspaces/${id}`,
    ),
  updateWorkspace: (id: string, files: Record<string, string>) =>
    request<{ workspace: WorkspaceType }>(`/lab/workspaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ files }),
    }),
  resetWorkspace: (id: string) =>
    request<{ workspace: WorkspaceType }>(`/lab/workspaces/${id}/reset`, { method: 'POST' }),
  settings: () => request<{ settings: Settings }>('/settings'),
  updateSettings: (payload: { mode?: string; apiKey?: string }) =>
    request<{ settings: Settings }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  checkpoint: (lessonId: string, submission: string, code: string) =>
    request<{ result: CheckpointResult; progress: Progress }>(
      `/checkpoint/${lessonId}`,
      { method: 'POST', body: JSON.stringify({ submission, code }) },
    ),
  tutor: (payload: { question: string; lessonId?: string; code?: string; mode: string }) =>
    request<{ answer: TutorAnswer }>('/tutor/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

/**
 * 流式运行：解析 SSE 事件
 */
export async function runWorkspace(
  workspaceId: string,
  onEvent: (event: RunEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const headers = new Headers()
  headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch('/api/lab/run', {
    method: 'POST',
    headers,
    body: JSON.stringify({ workspaceId }),
    signal,
  })
  if (!response.body) throw new ApiError('当前环境不支持流式读取')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() || ''
    for (const chunk of chunks) {
      const line = chunk.split('\n').find((l) => l.startsWith('data: '))
      if (!line) continue
      try {
        onEvent(JSON.parse(line.slice(6)) as RunEvent)
      } catch {
        // 忽略不完整事件
      }
    }
  }
}