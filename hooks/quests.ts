// The current quest: a JSON file Claude (or any script) writes while working on a multi-step job.
//   { "id": "reel-15", "title": "Reel 15", "stages": [{ "id": "script", "name": "Script", "status": "done" }] }
// Stages are tracked by id, so renaming a stage never counts it twice.

import type { Quest, QuestStage } from '../types'
import type { StageStatus } from './pixel'

/** Default quest file, inside the mod folder; /adventure-quest <path> points it anywhere else. */
export const DEFAULT_QUEST_FILE_NAME = 'quest.json'
/** $.store key holding the quest file path chosen with /adventure-quest. */
export const QUEST_FILE_KEY = 'quest-file'

/** A finished stage stays listed this long, then folds into the "N stages done" line. */
export const DONE_STAGE_VISIBLE_MS = 5 * 60 * 1000

const STATUSES: readonly StageStatus[] = ['done', 'active', 'pending']

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

function parseStage(raw: unknown, index: number): QuestStage | null {
  if (!isRecord(raw) || typeof raw.name !== 'string') return null
  const status = STATUSES.includes(raw.status as StageStatus) ? (raw.status as StageStatus) : 'pending'
  const id = typeof raw.id === 'string' && raw.id ? raw.id : `stage-${index + 1}`
  return { id, name: raw.name, status }
}

/** The quest in the file's text; null for an empty file. Throws on half-written or invalid JSON. */
export function parseQuest(text: string): Quest | null {
  if (!text.trim()) return null
  const raw: unknown = JSON.parse(text)
  if (!isRecord(raw) || !Array.isArray(raw.stages)) throw new Error('quest.json needs a "stages" list')
  const stages = raw.stages.map(parseStage).filter((s): s is QuestStage => s !== null)
  return {
    id: typeof raw.id === 'string' ? raw.id : '',
    title: typeof raw.title === 'string' ? raw.title : 'Quest',
    stages,
  }
}

export const doneIds = (quest: Quest | null): Set<string> =>
  new Set(quest?.stages.filter(s => s.status === 'done').map(s => s.id) ?? [])

/** Stages done now that were not done before (same quest only; a new quest starts fresh). */
export function newlyDone(before: Quest | null, after: Quest | null): number {
  if (!after) return 0
  const previous = before && before.id === after.id ? doneIds(before) : new Set<string>()
  return [...doneIds(after)].filter(id => !previous.has(id)).length
}

/** When each done stage was first seen done; a stage reopened loses its mark. */
export function updateDoneAt(marks: Record<string, number>, quest: Quest | null, now: number): Record<string, number> {
  const next: Record<string, number> = {}
  for (const id of doneIds(quest)) next[id] = marks[id] ?? now
  return next
}

/** Ids of the done stages that have been visible long enough to fold away, sorted. */
export function expiredIds(marks: Record<string, number>, now: number): string[] {
  return Object.keys(marks)
    .filter(id => now - (marks[id] ?? now) > DONE_STAGE_VISIBLE_MS)
    .sort()
}
