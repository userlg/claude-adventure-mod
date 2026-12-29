// adventure_mod: a pixel-art RPG side pane. A hero walks while Claude works, tires on long tasks,
// celebrates or mourns the outcome, levels up with XP, evolves every 20 levels and earns prestige.
// This file only wires engine events to the pure modules beside it.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ActionEntry, BackgroundTask, HeroClassId, Preview, Quest, Turn } from '../types'
import { actionIcon, actionKindFor } from './action-icons'
import { formatDuration, summarize, weightColor, weightFor, weightMeter, weightPips } from './actions'
import { note, play, setQuietSession, setSoundEnabled, soundLog, SOUNDS, testSound, type Sound } from './audio'
import { backdrop, SCENE_HEIGHT, SCENE_WIDTH } from './backdrop'
import { dayOf, isSeasonId, SEASON_IDS, seasonFor, type SeasonId } from './seasons'
import { confetti, hero, HERO_HEIGHT, HERO_WIDTH, material, type Appearance } from './hero'
import { DEFAULT_HERO_CLASS, HERO_CLASS_IDS, HERO_CLASSES, isHeroClassId } from './heroes'
import {
  EMOTE_DURATION_MS,
  FATIGUE_LABELS,
  FATIGUE_SOUNDS,
  fatigueFor,
  outcomeEmote,
  poseFor,
  shouldReplace,
  CELEBRATION_MIN_TASK_MS,
  type Emote,
  type EmoteKind,
  type Fatigue,
} from './hero-state'
import { medal } from './medal'
import { announce, rememberRequest, setNotifyEnabled } from './notify'
import { checkbox, type StageStatus } from './pixel'
import {
  GEAR_COUNT,
  MAX_PRESTIGE,
  milestoneBetween,
  nextGoal,
  progressFor,
  XP_PER_ACTION,
  XP_PER_LEVEL,
  XP_PER_STAGE,
  type GearSlot,
  type Trophy,
} from './progression'
import { addTask, backgroundTaskId, dropStale, endTask, parseNotification, workClock } from './background'
import { applyTaskCall, sessionQuestTitle, TASK_TOOLS } from './session-tasks'
import { DEFAULT_QUEST_FILE_NAME, expiredIds, newlyDone, parseQuest, QUEST_FILE_KEY, updateDoneAt } from './quests'

const PANE = 'adventure'
const PANE_TITLE = 'Adventure'
const PREVIEW_MS = 30_000
const HERO_CLASS_KEY = 'hero-class'
const SEASON_KEY = 'season' // 'off', a theme id to pin, or unset to follow the date
const SEASON_PLAYED_KEY = 'season-sound-day'
const PANE_WIDTH = 300
const TOUR_STEP_MS = 3000
let tourStartedAt: number | null = null // /adventure-season tour: every theme in turn, silent
const LOG_LIMIT = 30
const IDLE_TURN: Turn = { busy: false, startedAt: 0, lastToolFailed: false }

const actions = atom({ plugin: 'adventure_mod', key: 'actions' } as const, [] as ActionEntry[], { shape: 'actions-1' })
const quest = atom({ plugin: 'adventure_mod', key: 'quest' } as const, null as Quest | null, { shape: 'quest-1' })
const xp = atom({ plugin: 'adventure_mod', key: 'xp' } as const, 0)
const turn = atom({ plugin: 'adventure_mod', key: 'turn' } as const, IDLE_TURN, { shape: 'turn-1' })
const fatigue = atom({ plugin: 'adventure_mod', key: 'fatigue' } as const, 0 as Fatigue, { shape: 'fatigue-1' })
const emote = atom({ plugin: 'adventure_mod', key: 'emote' } as const, null as Emote | null, { shape: 'emote-1' })
const preview = atom({ plugin: 'adventure_mod', key: 'preview' } as const, null as Preview | null, { shape: 'preview-1' })
const sessionQuest = atom({ plugin: 'adventure_mod', key: 'sessionQuest' } as const, null as Quest | null, { shape: 'session-quest-1' })
const stageDoneAt = atom({ plugin: 'adventure_mod', key: 'stageDoneAt' } as const, {} as Record<string, number>, { shape: 'stage-done-at-1' })
const heroClass = atom({ plugin: 'adventure_mod', key: 'heroClass' } as const, DEFAULT_HERO_CLASS as HeroClassId, { shape: 'hero-class-1' })
const hiddenStages = atom({ plugin: 'adventure_mod', key: 'hiddenStages' } as const, [] as string[], { shape: 'hidden-stages-1' })
const background = atom({ plugin: 'adventure_mod', key: 'background' } as const, [] as BackgroundTask[], { shape: 'background-1' })

const season = atom({ plugin: 'adventure_mod', key: 'season' } as const, null as string | null, { shape: 'season-1' })

// ---------- Seasons ----------

async function refreshSeason($: EngineInterface): Promise<SeasonId | null> {
  const chosen = await $.store.get(SEASON_KEY)
  const now = await $.clock.now()
  const touring = tourStartedAt === null ? undefined : SEASON_IDS[Math.floor((now - tourStartedAt) / TOUR_STEP_MS)]
  if (!touring) tourStartedAt = null
  const wanted = touring ?? (chosen === 'off' ? null : isSeasonId(chosen) ? chosen : seasonFor(dayOf(now)))
  if (wanted !== (await read($, season))) await update($, season, () => wanted)
  return wanted
}

const stampFor = (now: number, theme: SeasonId) => {
  const { year, month, day } = dayOf(now)
  return `${year}-${month}-${day}:${theme}`
}

/** The theme's jingle: once a day, at the first request someone types (a scheduled task never types). */
async function greetSeason($: EngineInterface) {
  const today = await refreshSeason($)
  if (!today) return
  const now = await $.clock.now()
  const stamp = stampFor(now, today)
  if ((await $.store.get(SEASON_PLAYED_KEY)) === stamp) return
  await $.store.set(SEASON_PLAYED_KEY, stamp) // before playing, so parallel sessions do not repeat it
  await play($, `season_${today}`, now)
}

// ---------- Emotes and progression ----------

async function showEmote($: EngineInterface, kind: EmoteKind, title: string, trophy?: Trophy): Promise<boolean> {
  const now = await $.clock.now()
  if (!shouldReplace(await read($, emote), kind, now)) {
    await note($, `pose ${kind}`, 'skipped: a more important pose is showing')
    return false
  }
  await note($, `pose ${kind}`, `shown: ${title}`)
  const next: Emote = { kind, title, until: now + EMOTE_DURATION_MS[kind], ...(trophy ? { trophy } : {}) }
  await update($, emote, () => next)
  return true
}

async function celebrate($: EngineInterface, kind: 'prestige' | 'evolution', title: string, trophy: Trophy) {
  if (await showEmote($, kind, title, trophy)) await play($, kind, await $.clock.now())
  $.ui.toast(title)
}

async function gainXp($: EngineInterface, points: number) {
  const before = await read($, xp)
  const after = before + points
  await update($, xp, () => after)
  await $.store.set('xp', after)
  const milestone = milestoneBetween(progressFor(before), progressFor(after))
  if (!milestone) return
  if (milestone.kind === 'prestige') {
    const ending = milestone.prestige >= MAX_PRESTIGE ? ' Max prestige!' : ' Back to level 1, keeping all your gear.'
    await celebrate($, 'prestige', `🏅 Prestige ${milestone.prestige}!${ending}`, 'medal')
    await announce($, 'prestige', `🏅 Prestige ${milestone.prestige}!`)
  } else if (milestone.kind === 'evolution') {
    const piece = HERO_CLASSES[await read($, heroClass)].gear[milestone.slot - 1]!
    await celebrate($, 'evolution', `⚔️ Evolution: ${piece.unlocked}`, `gear${milestone.slot}`)
    await announce($, 'evolution', `⚔️ Evolution: ${piece.name} unlocked`)
  } else {
    await showEmote($, 'levelup', `⭐ Level ${milestone.level}!`)
    await play($, 'level_up', await $.clock.now())
    $.ui.toast(`⭐ Level ${milestone.level}!`)
    await announce($, 'levelup', `⭐ Level ${milestone.level}!`)
  }
}

/** The quest file: the path chosen with /adventure-quest, else quest.json inside the mod folder. */
async function questFileFor($: EngineInterface): Promise<string> {
  const chosen = await $.store.get(QUEST_FILE_KEY)
  return typeof chosen === 'string' && chosen ? chosen : `${$.plugin.root}/${DEFAULT_QUEST_FILE_NAME}`
}

/** After either quest changes: note when stages were done, and reward stages just cleared. */
async function questChanged($: EngineInterface, cleared: number) {
  const now = await $.clock.now()
  const stages = [...((await read($, quest))?.stages ?? []), ...((await read($, sessionQuest))?.stages ?? [])]
  await update($, stageDoneAt, marks => updateDoneAt(marks, { id: 'all', title: '', stages }, now))
  if (cleared <= 0) return
  await play($, 'stage_clear', now)
  $.ui.toast(`🏆 Stage cleared (+${XP_PER_STAGE * cleared} XP)`)
  await announce($, 'stage', cleared > 1 ? `🏆 ${cleared} stages cleared` : '🏆 Stage cleared')
  await gainXp($, XP_PER_STAGE * cleared)
}

// ---------- Engine wiring ----------

export const register: Register = on => {
  let questText = ''

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'adventure', description: 'Open the adventure pane' })
    await $.command.register({
      name: 'adventure-preview',
      description: 'Preview a look for 30 s: /adventure-preview <prestige 0-50> <evolution 0-4> [hero]; no args turns it off',
    })
    await $.command.register({ name: 'adventure-hero', description: `Choose your hero: /adventure-hero ${HERO_CLASS_IDS.join(' | ')}` })
    const chosen = await $.store.get(HERO_CLASS_KEY)
    if (isHeroClassId(chosen)) await update($, heroClass, () => chosen)
    await $.command.register({ name: 'adventure-sound', description: 'Sound effects: /adventure-sound on | off | log | test [sound name]' })
    await $.command.register({ name: 'adventure-notify', description: 'System notifications from other sessions: /adventure-notify on | off | test' })
    await $.command.register({ name: 'adventure-quest', description: 'Quest file: /adventure-quest shows it, /adventure-quest <path> sets it, /adventure-quest reset' })
    await $.command.register({ name: 'adventure-season', description: 'Seasonal scene: /adventure-season auto | off | list | tour | <theme>' })
    await refreshSeason($)
    const saved = Number((await $.store.get('xp')) ?? 0)
    await update($, xp, current => Math.max(current, Number.isFinite(saved) ? saved : 0))
    void $.ui.open({ id: PANE, title: PANE_TITLE })

    // Once a second: fatigue, expired emotes and previews, done stages to fold away.
    // Atoms are written only when their value changes, so the pane redraws only then.
    $.clock.every(1000, async () => {
      const now = await $.clock.now()
      await refreshSeason($)
      const tasks = await read($, background)
      const fresh = dropStale(tasks, now)
      if (fresh.length !== tasks.length) await update($, background, () => fresh)
      const work = workClock(await read($, turn), fresh)
      const level: Fatigue = work.busy ? fatigueFor(now - work.startedAt) : 0
      const previous = await read($, fatigue)
      if (level !== previous) {
        await update($, fatigue, () => level)
        if (level > previous) await play($, FATIGUE_SOUNDS[level as 1 | 2 | 3 | 4], now)
      }
      const shown = await read($, emote)
      if (shown && now >= shown.until) await update($, emote, () => null)
      const look = await read($, preview)
      if (look && now >= look.until) await update($, preview, () => null)
      const expired = expiredIds(await read($, stageDoneAt), now)
      if (expired.join('|') !== (await read($, hiddenStages)).join('|')) await update($, hiddenStages, () => expired)
    })

    // The quest file is re-read every 2 s.
    $.clock.every(2000, async () => {
      const text = await $.fs.read(await questFileFor($)).catch(() => '')
      if (text === questText) return
      let parsed: Quest | null
      try {
        parsed = parseQuest(text)
      } catch {
        return // half-written or invalid: try again on the next round
      }
      questText = text
      const before = await read($, quest)
      await update($, quest, () => parsed)
      // The first read of a session only takes note: those stages were cleared earlier.
      await questChanged($, before === null ? 0 : newlyDone(before, parsed))
    })

    return next(e)
  })

  on('command.run', { command: 'adventure' }, async $ => {
    await $.ui.open({ id: PANE, title: PANE_TITLE })
    return { text: 'Adventure pane open.' }
  })

  on('command.run', { command: 'adventure-preview' }, async ($, e) => {
    const [pText = '', evText = '0', classText = ''] = e.args.trim().split(/\s+/)
    const p = pText ? Number(pText) : NaN // no args: turn the preview off
    const ev = Number(evText)
    if (!Number.isFinite(p)) {
      await update($, preview, () => null)
      await update($, emote, () => null)
      return { text: 'Preview off. Usage: /adventure-preview <prestige 0-50> <evolution 0-4> [hero]' }
    }
    const prestige = Math.max(0, Math.min(MAX_PRESTIGE, Math.round(p)))
    const evolution = Math.max(0, Math.min(GEAR_COUNT, Math.round(Number.isFinite(ev) ? ev : 0)))
    const cls = isHeroClassId(classText) ? classText : await read($, heroClass)
    const now = await $.clock.now()
    await update($, preview, () => ({ prestige, evolution, until: now + PREVIEW_MS, heroClass: cls }))
    await $.ui.open({ id: PANE, title: PANE_TITLE })
    const piece = HERO_CLASSES[cls].gear[evolution - 1]
    if (piece) await celebrate($, 'evolution', `⚔️ Preview: ${piece.unlocked}`, `gear${evolution as GearSlot}`)
    else if (prestige > 0) await celebrate($, 'prestige', `🏅 Preview: prestige ${prestige}`, 'medal')
    return { text: `30 s preview: ${HERO_CLASSES[cls].name}, prestige ${prestige}, evolution ${evolution} (${HERO_CLASSES[cls].ranks[evolution]}).` }
  })

  on('command.run', { command: 'adventure-hero' }, async ($, e) => {
    const choice = e.args.trim().toLowerCase()
    if (!isHeroClassId(choice)) {
      const current = HERO_CLASSES[await read($, heroClass)].name
      return { text: `Current hero: ${current}. Choose one: /adventure-hero ${HERO_CLASS_IDS.join(' | ')}` }
    }
    await update($, heroClass, () => choice)
    await $.store.set(HERO_CLASS_KEY, choice)
    await $.ui.open({ id: PANE, title: PANE_TITLE })
    await play($, 'level_up', await $.clock.now())
    return { text: `${HERO_CLASSES[choice].name} joins the adventure! Same level, prestige and XP.` }
  })

  on('command.run', { command: 'adventure-quest' }, async ($, e) => {
    const arg = e.args.trim().replace(/^["']|["']$/g, '')
    if (arg === 'reset') await $.store.delete(QUEST_FILE_KEY)
    else if (arg) await $.store.set(QUEST_FILE_KEY, arg.replace(/\\/g, '/'))
    questText = '' // re-read on the next poll
    return { text: `Quest file: ${await questFileFor($)}` }
  })

  on('command.run', { command: 'adventure-season' }, async ($, e) => {
    const choice = e.args.trim().toLowerCase()
    if (choice === 'tour') {
      tourStartedAt = await $.clock.now()
      await refreshSeason($)
      await $.ui.open({ id: PANE, title: PANE_TITLE })
      return { text: `Tour: ${SEASON_IDS.length} scenes, ${TOUR_STEP_MS / 1000} s each.` }
    }
    if (choice === 'list') return { text: `Themes: ${SEASON_IDS.join(', ')}` }
    if (choice === 'auto') await $.store.delete(SEASON_KEY)
    else if (choice === 'off' || isSeasonId(choice)) await $.store.set(SEASON_KEY, choice)
    else return { text: `Showing: ${(await refreshSeason($)) ?? 'off'}. Usage: /adventure-season auto | off | list | <theme>` }
    const shown = await refreshSeason($)
    await $.ui.open({ id: PANE, title: PANE_TITLE })
    if (shown && isSeasonId(choice)) {
      const now = await $.clock.now()
      await $.store.set(SEASON_PLAYED_KEY, stampFor(now, shown)) // the next request does not play it again
      await play($, `season_${shown}`, now)
    }
    return { text: shown ? `Scene: ${shown}.` : 'Seasonal scenes off.' }
  })

  on('command.run', { command: 'adventure-notify' }, async ($, e) => {
    const choice = e.args.trim().toLowerCase()
    if (choice === 'on' || choice === 'off') {
      await setNotifyEnabled($, choice === 'on')
      return { text: `Notifications ${choice}.` }
    }
    if (choice === 'test') {
      await announce($, 'test', '🧪 Adventure test notification')
      return { text: 'Switch to another session now: the test notification arrives in 5 s if you are not looking at this one. /adventure-sound log shows whether it was sent.' }
    }
    return { text: 'Usage: /adventure-notify on | off | test' }
  })

  on('command.run', { command: 'adventure-sound' }, async ($, e) => {
    const choice = e.args.trim().toLowerCase()
    if (choice === 'on' || choice === 'off') {
      await setSoundEnabled($, choice === 'on')
      return { text: `Sound ${choice}.` }
    }
    if (choice === 'log') return { text: await soundLog($) }
    const [verb, name = 'level_up'] = choice.split(/\s+/)
    if (verb === 'test') {
      if (!SOUNDS.includes(name as Sound)) return { text: `Unknown sound. Try one of: ${SOUNDS.join(', ')}` }
      return { text: await testSound($, name as Sound) }
    }
    return { text: `Usage: /adventure-sound on | off | log | test [${SOUNDS.join(' | ')}]` }
  })

  // A "task" is one busy turn: it starts when Claude gets to work and ends when it goes idle.
  on('session.state', async ($, e, next) => {
    const now = await $.clock.now()
    const current = await read($, turn)
    const busy = e.status !== 'idle'
    if (busy && !current.busy) {
      await update($, turn, () => ({ busy: true, startedAt: now, lastToolFailed: false }))
    } else if (!busy && current.busy) {
      await update($, turn, () => IDLE_TURN)
      // With a background task still running the work is not over: no victory yet, the hero keeps walking.
      if ((await read($, background)).length > 0) return next(e)
      if (now - current.startedAt < CELEBRATION_MIN_TASK_MS) return next(e)
      const outcome = outcomeEmote(current.lastToolFailed, now)
      if (await showEmote($, outcome.kind, outcome.title)) await play($, outcome.kind as Sound, now)
      await announce($, outcome.kind === 'defeat' ? 'defeat' : 'victory', outcome.kind === 'defeat' ? '⚠️ Task failed' : '✅ Task complete')
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const kind = actionKindFor(e.tool)
    const startedAt = await $.clock.now()
    const entry: ActionEntry = {
      id: e.tool_use_id,
      kind,
      summary: summarize(e.tool, e as unknown as Record<string, unknown>),
      startedAt,
      finishedAt: null,
      status: 'running',
      weight: weightFor(kind, null),
    }
    await update($, actions, list => [...list, entry].slice(-LOG_LIMIT))

    const finish = async (failed: boolean) => {
      const finishedAt = await $.clock.now()
      const weight = weightFor(kind, finishedAt - startedAt)
      await update($, actions, list =>
        list.map(a => (a.id === entry.id ? { ...a, finishedAt, weight, status: failed ? 'failed' : 'done' } : a)),
      )
      await update($, turn, t => (t.busy ? { ...t, lastToolFailed: failed } : t))
      await play($, failed ? 'fail' : 'check', finishedAt)
      if (!failed) await gainXp($, XP_PER_ACTION)
    }

    try {
      const result = await next(e)
      const failed = result.deny !== undefined || result.isError === true
      await finish(failed)
      // A shell or monitor left running in the background is tracked until its notification arrives.
      const taskId = failed ? '' : backgroundTaskId(result.result)
      if (taskId) {
        await update($, background, list => addTask(list, { id: taskId, label: entry.summary, startedAt, actionId: entry.id }))
        // Its log row stays running: the call answered, the work did not end.
        await update($, actions, list => list.map(a => (a.id === entry.id ? { ...a, finishedAt: null, status: 'running' as const } : a)))
      }
      // Claude's own task list becomes the session quest, in any project, with no setup.
      if (!failed && TASK_TOOLS.has(e.tool)) {
        const title = sessionQuestTitle(await $.session.root())
        const before = await read($, sessionQuest)
        const after = applyTaskCall(before, title, e.tool, e as unknown as Record<string, unknown>, result.result)
        if (after !== before) {
          await update($, sessionQuest, () => after)
          await questChanged($, newlyDone(before, after))
        }
      }
      return result
    } catch (error) {
      await finish(true)
      throw error
    }
  })

  // A background task's notification reaches the session as a prompt of its own kind.
  on('prompt.submit', async ($, e, next) => {
    // The app wraps a scheduled task's prompt in this tag; /loop does not. Someone typing there unmutes it.
    if (e.text.trimStart().startsWith('<scheduled-task ')) await setQuietSession($, true)
    else if (e.origin.kind === 'composer' || e.origin.kind === 'bridge') {
      await setQuietSession($, false)
      await rememberRequest($, e.text)
      await greetSeason($)
    }
    if (e.origin.kind === 'task-notification') {
      const { id, status } = parseNotification(e.text)
      const before = await read($, background)
      if (before.length > 0) {
        const after = endTask(before, id)
        await update($, background, () => after)
        const failed = status === 'failed' || status === 'killed'
        const ended = before.find(t => !after.some(a => a.id === t.id))
        const finishedAt = await $.clock.now()
        await update($, actions, list =>
          list.map(a =>
            a.id === ended?.actionId
              ? { ...a, finishedAt, weight: weightFor(a.kind, finishedAt - a.startedAt), status: failed ? ('failed' as const) : ('done' as const) }
              : a,
          ),
        )
        // Its end is celebrated like a task of its own: pose and sound together.
        const kind = failed ? 'defeat' : 'victory'
        const title = failed ? 'A background task failed' : 'Background task complete!'
        if (await showEmote($, kind, title)) await play($, kind, await $.clock.now())
        $.ui.toast(failed ? `⚠️ ${title}` : `✅ ${title}`)
        await announce($, 'background', failed ? `⚠️ ${title}` : `✅ ${title}`)
      }
    }
    return next(e)
  })

  // ---------- Pane ----------

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Progress, Svg } = $.ui.resolve(e) as any
    const log = await read($, actions)
    // A quest file with stages wins; otherwise the quest is Claude's own task list for this session.
    const fileQuest = await read($, quest)
    const currentQuest = fileQuest?.stages.length ? fileQuest : await read($, sessionQuest)
    const progress = progressFor(await read($, xp))
    const tasks = await read($, background)
    const { busy } = workClock(await read($, turn), tasks)
    const tiredness = await read($, fatigue)
    const scene = await read($, emote)
    const look = await read($, preview)
    const hidden = new Set(await read($, hiddenStages))
    const chosenClass = await read($, heroClass)
    const theme = await read($, season)

    const appearance: Appearance = look
      ? { prestige: look.prestige, evolution: look.evolution, heroClass: look.heroClass ?? chosenClass }
      : { prestige: progress.prestige, evolution: progress.evolution, heroClass: chosenClass }
    const ranks = HERO_CLASSES[appearance.heroClass].ranks
    const pose = poseFor(busy, scene)
    // Every happy emote (also a level up or a victory) makes the hero bigger and drops confetti, so nobody misses it.
    const celebrating = !!scene && scene.kind !== 'defeat'
    const rankColor = appearance.prestige > 0 ? material(appearance.prestige).M : '#3fa34d'
    const heroWidth = celebrating ? 88 : 64
    const status = scene
      ? scene.title
      : tourStartedAt !== null
        ? `Scene: ${theme}`
        : `${busy ? FATIGUE_LABELS[tiredness] : 'Awaiting orders'} · ${nextGoal(progress)}`
    const backgroundLine = tasks.length > 0 ? `⏳ ${tasks.length} background ${tasks.length === 1 ? 'task' : 'tasks'} running` : ''
    const statusColor = scene?.kind === 'defeat' ? '#e0504a' : scene ? '#f4c542' : undefined

    const stages = currentQuest?.stages ?? []
    const doneCount = stages.filter(s => s.status === 'done').length
    const visible = stages.filter(s => !(s.status === 'done' && hidden.has(s.id)))
    const folded = stages.length - visible.length
    // A quest with nothing left to show (none, or all stages done over 5 min ago) leaves the pane,
    // and the log takes its room until the next quest arrives.
    const showQuest = visible.length > 0
    const logRows = Math.max(3, (e.viewport?.rows ?? 30) - (showQuest ? 20 : 12) - (theme ? 6 : 0))

    // Without Svg (terminal) everything falls back to text.
    const mark = (s: StageStatus) =>
      Svg ? <Svg source={checkbox(s)} alt={s} width={16} height={16} /> : <Text>{s === 'done' ? '[x]' : s === 'active' ? '[>]' : '[ ]'}</Text>
    const textHero = scene?.kind === 'defeat' ? '(╥﹏╥)' : scene ? '\\(^o^)/' : busy ? 'ᕕ( ᐛ )ᕗ' : '(ᵔᴥᵔ)'

    return (
      <Box flexDirection="column" gap={1}>
        <Box position="relative" flexDirection="row" gap={1} alignItems="center">
          {Svg ? (
            // Keyed by pose and named after it, so the app draws a fresh image instead of keeping the walking one.
            <Box key={`hero-${pose}`}>
              <Svg
                source={hero(appearance, { pose, fatigue: busy ? tiredness : 0, ...(scene?.trophy ? { trophy: scene.trophy } : {}) })}
                alt={`${ranks[appearance.evolution]}, prestige ${appearance.prestige}, ${pose}`}
                width={heroWidth}
                height={Math.round((heroWidth * HERO_HEIGHT) / HERO_WIDTH)}
              />
            </Box>
          ) : (
            <Text>{textHero}</Text>
          )}
          <Box flexDirection="column" flexGrow={1}>
            <Box flexDirection="row" gap={1} alignItems="center">
              <Text bold>
                Level {progress.level}
                {progress.prestige > 0 ? ` · Prestige ${progress.prestige}` : ''}
              </Text>
              {appearance.prestige > 0 && Svg && (
                <Svg source={medal(appearance.prestige, scene?.kind === 'prestige')} alt={`Prestige ${appearance.prestige} medal`} width={24} height={26} />
              )}
            </Box>
            <Text bold color={rankColor}>
              {ranks[appearance.evolution]}
              {look ? ' (preview)' : ''}
            </Text>
            {Progress ? (
              <Progress label="Experience" value={progress.xpInLevel} max={XP_PER_LEVEL} valueText={`${progress.xpInLevel} / ${XP_PER_LEVEL} XP`} color="#3fa34d" />
            ) : (
              <Text dimColor>
                {progress.xpInLevel} / {XP_PER_LEVEL} XP
              </Text>
            )}
            <Text dimColor={!scene} bold={!!scene} color={statusColor}>
              {status}
            </Text>
          </Box>
          {celebrating && Svg && (
            <Box position="absolute" top={0} left={0}>
              <Svg source={confetti(scene?.kind === 'prestige')} alt="Confetti" width={300} height={100} />
            </Box>
          )}
        </Box>

        {/* In a strip of its own: drawn over the header it hides the text. */}
        {Svg && isSeasonId(theme) && (
          <Box flexDirection="row" justifyContent="center">
            <Svg source={backdrop(theme)} alt={`${theme} scene`} width={PANE_WIDTH} height={(PANE_WIDTH * SCENE_HEIGHT) / SCENE_WIDTH} />
          </Box>
        )}

        {showQuest && (
        <Box flexDirection="column" gap={1}>
          <Text bold>🗺️ {currentQuest?.title ?? 'Quest'}</Text>
          {Progress && (
            <Progress label="Stages" value={doneCount} max={stages.length} valueText={`${doneCount} of ${stages.length} stages`} color="#f4c542" />
          )}
          <Box flexDirection="column">
            {visible.map(s => (
              <Box key={s.id} flexDirection="row" gap={1} alignItems="center" paddingX={1} backgroundColor={s.status === 'active' ? '#f4c54222' : undefined}>
                {mark(s.status)}
                <Text
                  bold={s.status === 'active'}
                  strikethrough={s.status === 'done'}
                  dimColor={s.status !== 'active'}
                  color={s.status === 'done' ? '#3ecf6e' : undefined}
                >
                  {s.name}
                </Text>
              </Box>
            ))}
            {folded > 0 && <Text dimColor>{`✓ ${folded} ${folded === 1 ? 'stage' : 'stages'} done`}</Text>}
          </Box>
        </Box>
        )}

        {tasks.length > 0 && (
          <Box flexDirection="column">
            <Text bold>{backgroundLine}</Text>
            {tasks.map(t => (
              <Box key={t.id} flexDirection="row" gap={1} alignItems="center" paddingX={1} backgroundColor="#3fa34d22">
                {Svg ? <Svg source={actionIcon('gear', 'running')} alt="background task" width={18} height={18} /> : <Text>•</Text>}
                <Text bold>{t.label}</Text>
                <Text dimColor>…</Text>
              </Box>
            ))}
          </Box>
        )}

        <Box flexDirection="column">
          <Text bold>📒 Log</Text>
          {log.length === 0 && <Text dimColor>No actions yet.</Text>}
          {[...log]
            .sort((a, b) => b.startedAt - a.startedAt) // newest first
            .slice(0, logRows)
            .map(a => (
              <Box key={a.id} flexDirection="row" gap={1} alignItems="center" paddingX={1} backgroundColor={a.status === 'running' ? '#3fa34d22' : undefined}>
                {Svg ? <Svg source={actionIcon(a.kind, a.status)} alt={a.kind} width={18} height={18} /> : <Text>•</Text>}
                {Svg ? (
                  <Svg source={weightMeter(a.weight)} alt={`Weight ${a.weight} of 5`} width={21} height={12} />
                ) : (
                  <Text color={weightColor(a.weight)}>{weightPips(a.weight)}</Text>
                )}
                <Text dimColor={a.status === 'done'} bold={a.status === 'running'} color={a.status === 'failed' ? '#e0504a' : undefined}>
                  {a.summary}
                </Text>
                <Text dimColor>
                  {a.status === 'running' ? '…' : `${a.status === 'failed' ? '✗' : '✓'} ${formatDuration((a.finishedAt ?? a.startedAt) - a.startedAt)}`}
                </Text>
              </Box>
            ))}
        </Box>
      </Box>
    )
  })
}
