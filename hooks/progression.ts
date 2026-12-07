// Progression rules: levels 1-100, one evolution every 20 levels, and at level 100
// one more prestige and back to level 1 keeping all gear. Pure functions, no engine calls.

export const XP_PER_LEVEL = 200
export const XP_PER_ACTION = 5
export const XP_PER_STAGE = 50
export const MAX_LEVEL = 100
export const LEVELS_PER_EVOLUTION = 20
export const MAX_PRESTIGE = 50
const LEVEL_UPS_PER_PRESTIGE = MAX_LEVEL - 1 // from level 1 to level 100

/** Gear pieces per hero class, one per evolution: levels 20, 40, 60 and 80 (see heroes.ts). */
export const GEAR_COUNT = 4
export type GearSlot = 1 | 2 | 3 | 4
export type { Trophy } from '../types'

export type Progress = {
  prestige: number
  level: number
  /** 0 to 4: how many gear pieces are in the current prestige's material */
  evolution: number
  /** XP inside the current level */
  xpInLevel: number
}

export function progressFor(xp: number): Progress {
  const total = Math.max(0, xp)
  const levelUps = Math.floor(total / XP_PER_LEVEL)
  const prestige = Math.min(MAX_PRESTIGE, Math.floor(levelUps / LEVEL_UPS_PER_PRESTIGE))
  const level = Math.min(MAX_LEVEL, levelUps - prestige * LEVEL_UPS_PER_PRESTIGE + 1)
  const evolution = Math.min(GEAR_COUNT, Math.floor(level / LEVELS_PER_EVOLUTION))
  const xpInLevel = level === MAX_LEVEL ? XP_PER_LEVEL : total % XP_PER_LEVEL
  return { prestige, level, evolution, xpInLevel }
}

export type Milestone =
  | { kind: 'prestige'; prestige: number }
  | { kind: 'evolution'; slot: GearSlot }
  | { kind: 'level'; level: number }

/** The biggest milestone between two moments: prestige, else evolution, else level. */
export function milestoneBetween(before: Progress, after: Progress): Milestone | null {
  if (after.prestige > before.prestige) return { kind: 'prestige', prestige: after.prestige }
  if (after.evolution > before.evolution) return { kind: 'evolution', slot: after.evolution as GearSlot } // 1..4 here
  if (after.level > before.level) return { kind: 'level', level: after.level }
  return null
}

/** Text under the XP bar: what the next big step is. */
export function nextGoal(progress: Progress): string {
  if (progress.prestige >= MAX_PRESTIGE && progress.level >= MAX_LEVEL) return 'max prestige reached'
  if (progress.evolution < GEAR_COUNT) return `next evolution: level ${(progress.evolution + 1) * LEVELS_PER_EVOLUTION}`
  return `prestige at level ${MAX_LEVEL}`
}
