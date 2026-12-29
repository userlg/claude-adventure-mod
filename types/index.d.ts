// The mod's shared vocabulary and its state contract. Self-contained: the engine reads it alone.

export type ActionKind =
  | 'forge' | 'gear' | 'scroll' | 'magnifier' | 'portal' | 'dove'
  | 'ally' | 'spellbook' | 'compass' | 'clapper' | 'microphone' | 'oracle' | 'spark'

export type ActionStatus = 'running' | 'done' | 'failed'

export type StageStatus = 'done' | 'active' | 'pending'

/** 0 fresh, 1 sweating, 2 tired, 3 very tired, 4 exhausted (walks slower). */
export type Fatigue = 0 | 1 | 2 | 3 | 4

/** What the hero raises above the head in a celebration: a gear piece (by slot) or the prestige medal. */
export type Trophy = 'gear1' | 'gear2' | 'gear3' | 'gear4' | 'medal'

/** The selectable characters; all share levels, fatigue, prestige and sounds. */
export type HeroClassId = 'adventurer' | 'explorer' | 'knight' | 'farmer' | 'king' | 'mage' | 'cowboy'

export type EmoteKind = 'prestige' | 'evolution' | 'levelup' | 'victory' | 'defeat'

/** A short scene that overrides the base state until `until` (ms of $.clock.now()). */
export type Emote = {
  kind: EmoteKind
  title: string
  until: number
  /** Raised above the head in a celebration. */
  trophy?: Trophy
}

/** One tool call in the log. */
export type ActionEntry = {
  id: string
  kind: ActionKind
  summary: string
  /** ms of $.clock.now() */
  startedAt: number
  finishedAt: number | null
  status: ActionStatus
  /** 1 (light) to 5 (heavy) */
  weight: number
}

export type QuestStage = { id: string; name: string; status: StageStatus }

/** What Claude (or tool_1) writes to D:\MenteInvencible\estado\quest.json. */
export type Quest = { id: string; title: string; stages: QuestStage[] }

/** Claude's current turn: the hero's "task". */
export type Turn = { busy: boolean; startedAt: number; lastToolFailed: boolean }

/** A shell or monitor Claude left running in the background; it ends with its task notification. */
export type BackgroundTask = { id: string; label: string; startedAt: number; /** the log row of the call that started it */ actionId?: string }

/** Appearance forced by /adventure-preview, to look at any evolution. */
export type Preview = { prestige: number; evolution: number; until: number; heroClass?: HeroClassId }

declare module 'claude-code' {
  interface PluginState {
    adventure_mod: {
      actions: Shaped<ActionEntry[]>
      quest: Shaped<Quest | null>
      /** Built from Claude's own task list (TodoWrite, TaskCreate, TaskUpdate) in this session. */
      sessionQuest: Shaped<Quest | null>
      xp: number
      turn: Shaped<Turn>
      fatigue: Shaped<Fatigue>
      emote: Shaped<Emote | null>
      preview: Shaped<Preview | null>
      /** When each done stage was first seen done (ms of $.clock.now()), by stage id. */
      stageDoneAt: Shaped<Record<string, number>>
      /** Done stages older than 5 minutes: no longer listed. */
      hiddenStages: Shaped<string[]>
      heroClass: Shaped<HeroClassId>
      /** Background shells and monitors still running; the hero keeps working while any is. */
      background: Shaped<BackgroundTask[]>
      /** The id of the theme behind the hero, or null with themes off. */
      season: Shaped<string | null>
      /** True in a scheduled task's session: no sounds there. */
      quiet: boolean
      /** The start of this session's first request: it names the session in system notifications. */
      sessionRequest: string
    }
  }
}
