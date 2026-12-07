// The action log: a short summary of each tool call and how heavy the work is (1 to 5).
// Weight starts from the kind of tool and grows with how long the call really took.

import type { ActionKind } from './action-icons'

export const MAX_WEIGHT = 5

/** Typical effort per kind: reading is light, delegating or rendering video is heavy. */
const BASE_WEIGHT: Record<ActionKind, number> = {
  scroll: 1,
  magnifier: 1,
  spellbook: 1,
  dove: 1,
  forge: 2,
  gear: 2,
  compass: 2,
  portal: 2,
  oracle: 2,
  spark: 2,
  microphone: 3,
  clapper: 4,
  ally: 4,
}

/** Extra weight for calls that ran past 30 s, 2 min and 10 min. */
const LONG_CALL_STEPS_MS = [30_000, 120_000, 600_000] as const

export function weightFor(kind: ActionKind, durationMs: number | null): number {
  const extra = durationMs === null ? 0 : LONG_CALL_STEPS_MS.filter(limit => durationMs >= limit).length
  return Math.min(MAX_WEIGHT, BASE_WEIGHT[kind] + extra)
}

const WEIGHT_COLORS = ['#7d8796', '#3ecf6e', '#f4c542', '#f08a3c', '#e0504a'] as const

export function weightColor(weight: number): string {
  return WEIGHT_COLORS[Math.max(1, Math.min(MAX_WEIGHT, weight)) - 1]!
}

/** `■■■□□`, for surfaces without Svg. */
export function weightPips(weight: number): string {
  return '■'.repeat(weight) + '□'.repeat(MAX_WEIGHT - weight)
}

export const WEIGHT_METER_WIDTH = 14
export const WEIGHT_METER_HEIGHT = 8
const BAR_HEIGHTS = [2, 3, 5, 6, 8] as const
const EMPTY_BAR = '#3a3f4b'
const METERS = new Map<number, string>()

/** Rising bars like a signal meter: heavier work lights more and taller bars in a hotter color. */
export function weightMeter(weight: number): string {
  const cached = METERS.get(weight)
  if (cached) return cached
  const color = weightColor(weight)
  const bars = BAR_HEIGHTS.map((h, i) => {
    const fill = i < weight ? color : EMPTY_BAR
    return `<rect x="${i * 3}" y="${WEIGHT_METER_HEIGHT - h}" width="2" height="${h}" fill="${fill}"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WEIGHT_METER_WIDTH} ${WEIGHT_METER_HEIGHT}" shape-rendering="crispEdges">${bars}</svg>`
  METERS.set(weight, svg)
  return svg
}

export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return minutes < 60 ? `${minutes}m ${seconds % 60}s` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

const fileName = (path: unknown) => String(path ?? '').split(/[\\/]/).pop() ?? ''
const shorten = (text: string, max = 58) => (text.length > max ? text.slice(0, max - 1) + '…' : text)

/** One-line summary of what the call does, taken from its arguments. */
export function summarize(tool: string, input: Record<string, unknown>): string {
  const t = tool.toLowerCase()
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const description = text(input.description)
  if (t === 'bash' || t === 'powershell') return shorten(description || text(input.command))
  if (t === 'read') return `Reads ${fileName(input.file_path)}`
  if (t === 'edit') return `Edits ${fileName(input.file_path)}`
  if (t === 'write') return `Writes ${fileName(input.file_path)}`
  if (t === 'grep') return shorten(`Searches “${text(input.pattern)}”`)
  if (t === 'glob') return shorten(`Finds files ${text(input.pattern)}`)
  if (t === 'skill') return `Opens the ${text(input.skill)} technique`
  if (t === 'agent') return shorten(`Ally: ${description || 'task'}`)
  if (text(input.url)) return shorten(`Visits ${text(input.url).replace(/^https?:\/\//, '')}`)
  if (text(input.query)) return shorten(`Searches “${text(input.query)}”`)
  if (text(input.action_summary)) return shorten(text(input.action_summary))
  if (description) return shorten(description)
  return shorten(tool.replace(/^mcp__[^_]+__/, '').replace(/_/g, ' '))
}
