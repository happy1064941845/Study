import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 由课时 id 推导所属课程 id：l2-1 → crs-l2 */
export function lessonCourseId(lessonId: string): string {
  return `crs-${lessonId.split('-')[0]}`
}

/** 课时直达链接 */
export function lessonHref(lessonId: string): string {
  return `/courses/${lessonCourseId(lessonId)}/${lessonId}`
}

/** 人性化时间 */
export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}
