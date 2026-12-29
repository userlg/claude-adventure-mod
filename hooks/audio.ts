// 8-bit sound effects. On Windows the engine's $.audio.play stays silent in this app, so each WAV
// is played by the system's own SoundPlayer through PowerShell; $.audio.play is the fallback.
// Volume is baked into each WAV, so no gain is passed here.

import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import { SEASON_IDS, type SeasonId } from './seasons'

export type Sound =
  | 'check'
  | 'fail'
  | 'level_up'
  | 'stage_clear'
  | 'evolution'
  | 'prestige'
  | 'victory'
  | 'defeat'
  | 'sweat'
  | 'tired'
  | 'panting'
  | 'exhausted'
  | `season_${SeasonId}`

export const SOUNDS: readonly Sound[] = [
  'check', 'fail', 'level_up', 'stage_clear', 'evolution', 'prestige', 'victory', 'defeat', 'sweat', 'tired', 'panting', 'exhausted',
  ...SEASON_IDS.map(id => `season_${id}` as const),
]

const CHECK_TAKES = 3
/** Checks closer than this stay quiet, so a burst of quick tool calls does not rattle. */
const CHECK_MIN_GAP_MS = 1500
const SOUND_ENABLED_KEY = 'sound-enabled'

// A short diary of poses and sounds (checks left out), read with /adventure-sound log: when a
// celebration is heard but not seen, or seen but not heard, it says which session did what and what happened.
const LOG_KEY = 'sound-log'
const LOG_LIMIT = 100
type LogEntry = { at: number; what: string; outcome: string; session?: string }

async function shortId($: EngineInterface): Promise<string> {
  return String(await $.session.id()).slice(0, 8)
}

// A scheduled task runs with nobody watching its pane, so its session stays silent.
const quiet = atom({ plugin: 'adventure_mod', key: 'quiet' } as const, false)

export async function setQuietSession($: EngineInterface, value: boolean): Promise<void> {
  await update($, quiet, () => value)
}

export async function isQuietSession($: EngineInterface): Promise<boolean> {
  return read($, quiet)
}

export async function note($: EngineInterface, what: string, outcome: string): Promise<void> {
  const saved = await $.store.get(LOG_KEY)
  const list = Array.isArray(saved) ? (saved as LogEntry[]) : []
  await $.store.set(LOG_KEY, [...list, { at: await $.clock.now(), what, outcome, session: await shortId($) }].slice(-LOG_LIMIT))
}

export async function soundLog($: EngineInterface): Promise<string> {
  const saved = await $.store.get(LOG_KEY)
  const list = Array.isArray(saved) ? (saved as LogEntry[]) : []
  if (list.length === 0) return 'No poses or sounds recorded yet.'
  const now = await $.clock.now()
  const here = await shortId($)
  const where = (e: LogEntry) => (e.session === here ? 'this session' : `session ${e.session ?? '?'}`)
  return list.map(e => `${Math.round((now - e.at) / 1000)}s ago · ${where(e)} · ${e.what} · ${e.outcome}`).join('\n')
}

let lastCheckAt = 0
let lastCheckTake = 0
let warnedOnce = false

export async function isSoundEnabled($: EngineInterface): Promise<boolean> {
  return (await $.store.get(SOUND_ENABLED_KEY)) !== false
}

export async function setSoundEnabled($: EngineInterface, enabled: boolean): Promise<void> {
  await $.store.set(SOUND_ENABLED_KEY, enabled)
}

/** Which file plays: checks rotate between takes and never repeat the same one twice in a row. */
function fileFor(sound: Sound): string {
  if (sound !== 'check') return sound
  let take = 1 + Math.floor(Math.random() * CHECK_TAKES)
  if (take === lastCheckTake) take = (take % CHECK_TAKES) + 1
  lastCheckTake = take
  return `check${take}`
}

function playWithWindowsPlayer($: EngineInterface, path: string) {
  const script = `(New-Object System.Media.SoundPlayer '${path.replace(/'/g, "''")}').PlaySync()`
  return $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', script], { timeoutMs: 15_000 })
}

/** For /adventure-sound test [name]: plays one sound, waits for it and says which way worked. */
export async function testSound($: EngineInterface, sound: Sound = 'level_up'): Promise<string> {
  const file = sound === 'check' ? 'check1' : sound
  const path = `${$.plugin.root}/sounds/${file}.wav`.replace(/\//g, '\\')
  try {
    const result = await playWithWindowsPlayer($, path)
    if (result.exitCode === 0) return `Played ${path} with the Windows sound player. Did you hear it?`
    return `Windows sound player failed (exit ${result.exitCode}): ${result.stderr.trim().slice(0, 300)}`
  } catch (error) {
    try {
      await $.audio.play({ asset: `sounds/${file}.wav` })
      return `PowerShell could not start (${String(error).slice(0, 160)}); handed the sound to the app instead.`
    } catch (fallbackError) {
      return `No way to play sound here: ${String(error).slice(0, 160)} / ${String(fallbackError).slice(0, 160)}`
    }
  }
}

/** Plays a sound without waiting for it. `force` ignores the mute (used by /adventure-sound test). */
export async function play($: EngineInterface, sound: Sound, now: number, force = false): Promise<void> {
  const diary = (outcome: string) => (sound === 'check' ? Promise.resolve() : note($, `sound ${sound}`, outcome))
  if (!force && !(await isSoundEnabled($))) return diary('muted')
  if (!force && (await read($, quiet))) return diary('muted: scheduled task')
  if (sound === 'check') {
    if (now - lastCheckAt < CHECK_MIN_GAP_MS) return
    lastCheckAt = now
  }
  const file = fileFor(sound)
  const path = `${$.plugin.root}/sounds/${file}.wav`.replace(/\//g, '\\')
  await diary('started')
  void playWithWindowsPlayer($, path)
    .then(async result => {
      if (result.exitCode !== 0) throw new Error(result.stderr.trim() || `exit ${result.exitCode}`)
      await diary(`played in ${(await $.clock.now()) - now} ms`)
    })
    .catch(async (error: unknown) => {
      await diary(`Windows player failed: ${String(error).slice(0, 120)}`)
      try {
        await $.audio.play({ asset: `sounds/${file}.wav` })
      } catch {
        if (!warnedOnce) {
          warnedOnce = true
          $.ui.toast(`🔇 adventure_mod could not play sound: ${String(error).slice(0, 120)}`)
        }
      }
    })
}
