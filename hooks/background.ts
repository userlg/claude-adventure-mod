// Background tasks: a shell or a monitor Claude started and left running (Bash/PowerShell with
// run_in_background, Monitor). The session counts as idle while a background shell runs, so the
// mod tracks them itself: it notes the task when the call answers and drops it when the task's
// notification arrives. Pure functions; register.tsx stores the list and draws it.

import type { BackgroundTask, Turn } from '../types'
export type { BackgroundTask }

/** A task nobody reported finished for this long is dropped (a lost notification must not keep the hero walking). */
export const BACKGROUND_MAX_AGE_MS = 6 * 60 * 60 * 1000

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** The id of the task a call left running: `backgroundTaskId` (Bash, PowerShell) or `taskId` (Monitor). */
export function backgroundTaskId(result: unknown): string {
  if (!isRecord(result)) return ''
  return text(result.backgroundTaskId) || text(result.taskId)
}

export function addTask(list: readonly BackgroundTask[], task: BackgroundTask): BackgroundTask[] {
  return list.some(t => t.id === task.id) ? [...list] : [...list, task]
}

/** What a task notification says: the task's id and how it ended (`<task-id>`, `<status>`), when it says. */
export function parseNotification(message: string): { id: string; status: string } {
  const pick = (tag: string) => new RegExp(`<${tag}>\\s*([^<]*?)\\s*</${tag}>`).exec(message)?.[1] ?? ''
  return { id: pick('task-id'), status: pick('status') }
}

/** Without an id in the notification, the oldest task is the one that most likely ended. */
export function endTask(list: readonly BackgroundTask[], id: string): BackgroundTask[] {
  if (list.length === 0) return []
  const target = list.some(t => t.id === id) ? id : [...list].sort((a, b) => a.startedAt - b.startedAt)[0]!.id
  return list.filter(t => t.id !== target)
}

export function dropStale(list: readonly BackgroundTask[], now: number): BackgroundTask[] {
  return list.filter(t => now - t.startedAt < BACKGROUND_MAX_AGE_MS)
}

/** Whether the hero is working, and since when: the busy turn or a background task, whichever began first. */
export function workClock(turn: Turn, tasks: readonly BackgroundTask[]): { busy: boolean; startedAt: number } {
  const starts = [...(turn.busy ? [turn.startedAt] : []), ...tasks.map(t => t.startedAt)]
  return starts.length === 0 ? { busy: false, startedAt: 0 } : { busy: true, startedAt: Math.min(...starts) }
}
