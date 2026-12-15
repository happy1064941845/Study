/**
 * 视频课程数据（前后端共享）：
 * 前端渲染列表，后端「完成视频」接口用同一份 id 清单做 videoId 校验，避免前后端清单漂移。
 */

export interface Video {
  id: string
  title: string
  cover?: string
  duration?: string
  source: string
  views?: number
  publishedAt?: string
  url?: string
}

export const videos: Video[] = [
  {
    id: 'v-001',
    title: '李宏毅 2024 机器学习完整课程（国语）',
    cover: 'https://picsum.photos/seed/lihongyi/640/360',
    duration: '4:05:12',
    source: 'Bilibili',
    views: 1280000,
    publishedAt: '2024-03-12T08:00:00Z',
    url: 'https://www.bilibili.com/video/BV1Wv4y1i7zn',
  },
  {
    id: 'v-002',
    title: 'Andrej Karpathy: Neural Networks — Zero to Hero',
    cover: 'https://picsum.photos/seed/karpathy/640/360',
    duration: '1:56:07',
    source: 'YouTube',
    views: 890000,
    publishedAt: '2023-09-06T16:00:00Z',
    url: 'https://www.youtube.com/watch?v=VMj-3S1tku0',
  },
  {
    id: 'v-003',
    title: '3Blue1Brown 神经网络可视化（双语字幕）',
    cover: 'https://picsum.photos/seed/3b1b/640/360',
    duration: '2:12:40',
    source: 'Bilibili',
    views: 2450000,
    publishedAt: '2024-01-20T10:00:00Z',
    url: 'https://www.bilibili.com/video/BV1ix411v7Mw',
  },
  {
    id: 'v-004',
    title: '吴恩达《机器学习》专项课程',
    cover: 'https://picsum.photos/seed/ngml/640/360',
    duration: '6:38:00',
    source: 'Coursera',
    publishedAt: '2024-06-01T00:00:00Z',
    url: 'https://www.coursera.org/specializations/machine-learning-introduction',
  },
  {
    id: 'v-005',
    title: '大模型应用开发实战',
    cover: 'https://picsum.photos/seed/llmapp/640/360',
    source: '极客时间',
    views: 156000,
    publishedAt: '2023-11-15T02:00:00Z',
    url: 'https://time.geekbang.org/course/intro/100123456',
  },
  {
    id: 'v-006',
    title: "CS50's Introduction to AI with Python",
    cover: 'https://picsum.photos/seed/cs50ai/640/360',
    duration: '7:15:00',
    source: 'YouTube',
    views: 1320000,
    publishedAt: '2024-02-10T18:00:00Z',
    url: 'https://www.youtube.com/watch?v=5NgNicANyqM',
  },
  {
    id: 'v-007',
    title: 'PyTorch 深度学习实战入门',
    cover: 'https://picsum.photos/seed/pytorch/640/360',
    duration: '3:24:18',
    source: 'Bilibili',
    views: 678000,
    publishedAt: '2024-07-08T12:00:00Z',
    url: 'https://www.bilibili.com/video/BV1Lb4y1n7kj',
  },
  {
    id: 'v-008',
    title: 'AI 产品经理实战',
    duration: '2:40:00',
    source: '慕课网',
    views: 89000,
    publishedAt: '2023-05-22T06:00:00Z',
    url: 'https://www.imooc.com/video/22000',
  },
  {
    id: 'v-009',
    title: 'Deep Learning Specialization（吴恩达）',
    cover: 'https://picsum.photos/seed/deeplearning/640/360',
    duration: '9:05:00',
    source: 'Coursera',
    views: 1980000,
    publishedAt: '2024-08-30T00:00:00Z',
    url: 'https://www.coursera.org/specializations/deep-learning',
  },
  {
    id: 'v-010',
    title: '提示工程完全指南',
    cover: 'https://picsum.photos/seed/prompt/640/360',
    duration: '1:30:00',
    source: 'Bilibili',
    views: 320000,
    publishedAt: '2024-04-18T08:00:00Z',
  },
]

/** 全部视频 id，供后端完成接口做 videoId 校验 */
export const videoIds: string[] = videos.map((v) => v.id)

/** 是否为已知视频（未知 id 返回 404 的判定口径） */
export function isKnownVideo(videoId: string): boolean {
  return videoIds.includes(videoId)
}