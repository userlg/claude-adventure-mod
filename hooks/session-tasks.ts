// The session quest: built by itself from Claude's own task list (TodoWrite, TaskCreate,
// TaskUpdate), so every session and project gets its quest with no setup. A quest file, when
// one has stages, takes its place (see quests.ts).

import type { Quest, QuestStage } from '../types'
import type { StageStatus } from './pixel'

export const TASK_TOOLS = new Set(['TodoWrite', 'TaskCreate', 'TaskUpdate'])

const STATUS: Record<string, StageStatus> = { pending: 'pending', in_progress: 'active', completed: 'done' }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** The quest after one successful task-list call; unchanged for anything it cannot read. */
export function applyTaskCall(quest: Quest | null, title: string, tool: string, input: Record<string, unknown>, result: unknown): Quest | null {
  const current: Quest = quest ?? { id: 'session', title, stages: [] }

  if (tool === 'TodoWrite' && Array.isArray(input.todos)) {
    // TodoWrite sends the whole list each time; a todo is identified by its text.
    const stages = input.todos.flatMap((todo): QuestStage[] => {
      if (!isRecord(todo) || !text(todo.content)) return []
      return [{ id: `todo:${text(todo.content)}`, name: text(todo.content), status: STATUS[text(todo.status)] ?? 'pending' }]
    })
    return { ...current, stages }
  }

  if (tool === 'TaskCreate' && isRecord(result) && isRecord(result.task)) {
    const id = `task:${text(result.task.id)}`
    if (id === 'task:' || current.stages.some(s => s.id === id)) return current
    const name = text(result.task.subject) || text(input.subject) || 'Task'
    return { ...current, stages: [...current.stages, { id, name, status: 'pending' }] }
  }

  if (tool === 'TaskUpdate' && text(input.taskId)) {
    const id = `task:${text(input.taskId)}`
    if (input.status === 'deleted') return { ...current, stages: current.stages.filter(s => s.id !== id) }
    const status = STATUS[text(input.status)]
    const name = text(input.subject)
    return {
      ...current,
      stages: current.stages.map(s => (s.id === id ? { ...s, ...(status ? { status } : {}), ...(name ? { name } : {}) } : s)),
    }
  }

  return quest
}

/** "Tasks · my-project" from the session's project folder. */
export function sessionQuestTitle(projectRoot: string): string {
  const folder = projectRoot.split(/[\\/]/).filter(Boolean).pop()
  return folder ? `Tasks · ${folder}` : 'Session tasks'
}
