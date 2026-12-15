/**
 * 前后端共享类型定义
 */

export type Level = 1 | 2 | 3 | 4 | 5
export type ErrorTone = 'friendly' | 'raw'

export interface User {
  id: string
  handle: string
  name: string
  avatarSeed: string
}

export interface LessonMeta {
  id: string
  title: string
  duration: string
  sectionCount: number
}

export interface Course {
  id: string
  level: Level
  title: string
  summary: string
  tag: string
  lessons: LessonMeta[]
}

export interface LessonSection {
  heading: string
  body: string
  code?: string
  language?: string
}

export type CheckpointType = 'contains' | 'regex' | 'json-schema' | 'llm-judge'

export interface CheckpointSpec {
  type: CheckpointType
  title: string
  criteria: string[]
  required?: string[]
  forbidden?: string[]
  pattern?: string
  keys?: string[]
  rubric?: { mustInclude: string[]; threshold: number }
}

export interface Lesson extends LessonMeta {
  courseId: string
  sections: LessonSection[]
  templateId: string
  deliverable: string
  checkpoint: CheckpointSpec
}

export interface Template {
  id: string
  name: string
  language: 'python' | 'node'
  files: Record<string, string>
  fixture: {
    logs: string[]
    answer: string
    tokens: number
  }
}

export interface Workspace {
  id: string
  userId: string
  templateId: string
  name: string
  files: Record<string, string>
  updatedAt: string
}

export interface LessonState {
  scroll?: number
  code?: string
  attempts: number
}

export interface Progress {
  userId: string
  completedLessonIds: string[]
  lessonState: Record<string, LessonState>
  points: number
  completedVideoIds: string[]
  updatedAt: string
}

export type QuotaMode = 'hosted' | 'byok'

export interface Settings {
  userId: string
  mode: QuotaMode
  apiKeyMasked: string
  quotaUsed: number
  quotaLimit: number
}

export type NodeStatus = 'done' | 'active' | 'available' | 'coming'

export interface PathNode {
  id: string
  level: Level
  title: string
  summary: string
  courseId?: string
  status: NodeStatus
  progressPct: number
  prerequisiteIds: string[]
  lessonCount: number
  doneCount: number
}

export interface Citation {
  lessonId: string
  lessonTitle: string
  heading: string
}

export interface TutorAnswer {
  answer: string
  citations: Citation[]
  grounded: boolean
  mode: 'hint' | 'full'
}

export interface FocusPoint {
  lessonId: string
  lessonTitle: string
  heading: string
}

export interface FailedCase {
  name: string
  expected: string
  actual: string
}

export interface CheckpointResult {
  passed: boolean
  score: number
  feedback: string[]
  failedCases: FailedCase[]
  focusPoints: FocusPoint[]
  attempts: number
  confidence: number
  type: CheckpointType
}

export interface RunEvent {
  kind: 'log' | 'token' | 'usage' | 'error' | 'done'
  text?: string
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
  elapsedMs?: number
  pass?: boolean
}

export interface MeResponse {
  user: User
  settings: Settings
  progress: Progress
}