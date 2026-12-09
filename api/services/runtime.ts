/**
 * 演示运行时：按模板 fixture 生成流式事件
 * 说明：原型期不执行任意用户代码；真实执行与 BYOK 调用预留在此模块
 */
import type { RunEvent, Template } from '../../shared/types.js'

export function planRun(template: Template): RunEvent[] {
  const events: RunEvent[] = []
  for (const log of template.fixture.logs) {
    events.push({ kind: 'log', text: log })
  }
  const answer = template.fixture.answer
  for (let i = 0; i < answer.length; i += 3) {
    events.push({ kind: 'token', text: answer.slice(i, i + 3) })
  }
  // done 由路由在 usage 之后统一收尾，保证终止事件永远是最后一帧
  return events
}