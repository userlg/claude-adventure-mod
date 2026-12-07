// Hero state machine. The base state comes from how long the current task (Claude's busy turn)
// has been running; short-lived emotes (celebrations, victory, defeat) sit on top of it by priority.
// Pure functions: register.tsx feeds them the clock and stores the results.

import type { Emote, EmoteKind, Fatigue } from '../types'
export type { Emote, EmoteKind, Fatigue }

/** Minutes of continuous work that move the hero to the next fatigue step. */
const FATIGUE_THRESHOLDS_MIN = [5, 10, 20, 30] as const

export const FATIGUE_LABELS: Record<Fatigue, string> = {
  0: 'On the move…',
  1: 'Sweating',
  2: 'Getting tired',
  3: 'Very tired',
  4: 'Exhausted',
}

/** The cue played when the hero reaches each fatigue step. */
export const FATIGUE_SOUNDS = { 1: 'sweat', 2: 'tired', 3: 'panting', 4: 'exhausted' } as const

export function fatigueFor(busyMs: number): Fatigue {
  const minutes = busyMs / 60_000
  return FATIGUE_THRESHOLDS_MIN.filter(limit => minutes >= limit).length as Fatigue
}

/** How long each emote stays on screen. */
export const EMOTE_DURATION_MS: Record<EmoteKind, number> = {
  prestige: 7000,
  evolution: 5000,
  // The sound starts a second or two late (PowerShell), so the pose has to outlast it.
  levelup: 6000,
  victory: 7000,
  defeat: 7000,
}

const EMOTE_PRIORITY: Record<EmoteKind, number> = { prestige: 3, evolution: 2, levelup: 1, victory: 1, defeat: 1 }

/** A new emote replaces the current one unless the current one is still showing and matters more. */
export function shouldReplace(current: Emote | null, next: EmoteKind, now: number): boolean {
  if (!current || now >= current.until) return true
  return EMOTE_PRIORITY[next] >= EMOTE_PRIORITY[current.kind]
}

export type HeroPose = 'idle' | 'walk' | 'celebrate' | 'victory' | 'defeat'

/** Priority: emote > working (walk) > idle. */
export function poseFor(busy: boolean, emote: Emote | null): HeroPose {
  if (emote) return emote.kind === 'victory' || emote.kind === 'levelup' ? 'victory' : emote.kind === 'defeat' ? 'defeat' : 'celebrate'
  return busy ? 'walk' : 'idle'
}

/** The task's outcome when the turn ends: it failed if its last tool call failed. */
export function outcomeEmote(lastToolFailed: boolean, now: number): Emote {
  return lastToolFailed
    ? { kind: 'defeat', title: 'The task failed… regroup and try again', until: now + EMOTE_DURATION_MS.defeat }
    : { kind: 'victory', title: 'Task complete!', until: now + EMOTE_DURATION_MS.victory }
}

/** A turn shorter than this ends with no celebration at all: pose and sound always come together. */
export const CELEBRATION_MIN_TASK_MS = 15_000
