// Native notifications: a victory, a defeat, a level up or a cleared stage in a session you are not
// looking at still reaches you, with what happened and which session it was (its folder and the
// start of its first request). Each session announces only its own events.

import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'
import { isQuietSession, note } from './audio'

const NOTIFY_ENABLED_KEY = 'notify-enabled'
/** The client waits this long and drops the notice if you come back to the session first. */
const DELAY_MS = 1500
const TEST_DELAY_MS = 5000
const REQUEST_CHARS = 40

/** The start of this session's first request, kept so every notice names the same session. */
const request = atom({ plugin: 'adventure_mod', key: 'sessionRequest' } as const, '')

export type NoticeKind = 'victory' | 'defeat' | 'levelup' | 'evolution' | 'prestige' | 'stage' | 'background' | 'test'

/** A request's text as a short label: tags and extra spaces removed, cut at a word. */
export function requestLabel(text: string): string {
  const plain = text.replace(/<([a-z-]+)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (plain.length <= REQUEST_CHARS) return plain
  const cut = plain.slice(0, REQUEST_CHARS)
  const space = cut.lastIndexOf(' ')
  return `${space > 20 ? cut.slice(0, space) : cut}…`
}

/** Keeps the first request typed in this session (later ones do not rename it). */
export async function rememberRequest($: EngineInterface, text: string): Promise<void> {
  if (await read($, request)) return
  const label = requestLabel(text)
  if (label) await update($, request, () => label)
}

/** "folder · “first request”": read from the transcript when the session was resumed. */
async function sessionLabel($: EngineInterface): Promise<string> {
  const folder = String(await $.session.root()).split(/[\\/]/).filter(Boolean).pop() ?? 'session'
  let asked = await read($, request)
  if (!asked) {
    try {
      const rows = await $.session.messages({})
      const first = Array.isArray(rows) ? rows.find(r => r.role === 'user' && requestLabel(r.text)) : undefined
      if (first) await rememberRequest($, first.text)
      asked = await read($, request)
    } catch {
      // No transcript to read: the folder alone names it.
    }
  }
  return asked ? `${folder} · “${asked}”` : folder
}

export async function isNotifyEnabled($: EngineInterface): Promise<boolean> {
  return (await $.store.get(NOTIFY_ENABLED_KEY)) !== false
}

export async function setNotifyEnabled($: EngineInterface, enabled: boolean): Promise<void> {
  await $.store.set(NOTIFY_ENABLED_KEY, enabled)
}

/**
 * Raises a system notification for this session's event. It never throws: a failed or denied
 * notice is written to the diary and can't turn a tool call into an error. Silent when turned
 * off and in scheduled tasks. One notice per session and kind is kept, so a newer level up
 * replaces the older.
 */
export async function announce($: EngineInterface, kind: NoticeKind, headline: string): Promise<void> {
  try {
    if (kind !== 'test' && (!(await isNotifyEnabled($)) || (await isQuietSession($)))) return
    const id = String(await $.session.id())
    const result = await $.ui.notify(`Session: ${await sessionLabel($)}`, {
      title: headline,
      key: `${id}:${kind}`,
      delayMs: kind === 'test' ? TEST_DELAY_MS : DELAY_MS,
      untilBack: true,
    })
    await note($, `notify ${kind}`, result.isSent ? `sent (${result.channel})` : `not sent: ${result.reason}`)
  } catch (error) {
    await note($, `notify ${kind}`, `failed: ${String(error).slice(0, 120)}`).catch(() => {})
  }
}
