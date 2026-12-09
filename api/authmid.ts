/**
 * 极简会话令牌：demo.<userId>
 * 预留 GitHub OAuth 的换取位
 */
import type { Request, Response } from 'express'
import { db } from './db.js'
import type { User } from '../shared/types.js'

export function issueToken(userId: string): string {
  return `demo.${userId}`
}

export function currentUser(req: Request): User | undefined {
  const header = (req.headers.authorization || '') as string
  if (!header.startsWith('Bearer ')) return undefined
  const token = header.slice('Bearer '.length)
  if (!token.startsWith('demo.')) return undefined
  const userId = token.slice('demo.'.length)
  return db().users.find((u) => u.id === userId)
}

/** 需要登录的路由守卫，返回 null 表示已响应 401 */
export function requireUser(req: Request, res: Response): User | null {
  const user = currentUser(req)
  if (!user) {
    res.status(401).json({ success: false, error: '请先登录' })
    return null
  }
  return user
}