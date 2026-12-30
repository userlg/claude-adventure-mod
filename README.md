<div align="center">

# Claude Adventure Mod (adventure_mod)

**A pixel-art RPG pet for Claude Code: a coding companion that shows your agent's work as it happens.**

[Website](https://userlg.github.io/claude-adventure-mod/) · [Install](#quick-start) · [Characters](#characters) · [Commands](#commands)

![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-d97757)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Version](https://img.shields.io/badge/version-1.4.0-3fa34d)
![Setup](https://img.shields.io/badge/setup-one%20line-6b5bd6)
[![GitHub](https://img.shields.io/badge/GitHub-userlg%2Fclaude--adventure--mod-181717?logo=github)](https://github.com/userlg/claude-adventure-mod)

<img src="docs/screenshots/pane.png" alt="The Adventure pane during a task: a knight at level 37, prestige 3, a task list turned into a quest, and a log of tool calls with weight meters" width="900">

</div>

**Claude Adventure Mod** (`adventure_mod`) is a free, open-source plugin (mod) for Claude Code that turns agentic coding into a pixel-art RPG: a live progress panel, task tracker and XP system for your AI coding agent.

While Claude works, a hero walks beside the chat. Each tool call shows up in a log with an icon, a duration and a weight meter, and Claude's own task list appears as a quest checklist. On a long task the hero starts to sweat, then pants, then drags its feet. A turn ends in a victory jump or, if the last call failed, under a rain cloud. Every successful call earns XP, so over weeks of work the hero levels up, unlocks gear and collects prestige medals.

Once installed, it works in every project and session. It reacts only to what Claude Code already does: tool calls, turns and the task list.

> All art and sounds are generated from code (SVG pixel maps and synthesized 8-bit WAVs). The art and sound effects are original, the holiday jingles use original or public-domain melodies, and nothing is taken from existing games.

## Contents

- [A coding pet for Claude Code](#a-coding-pet-for-claude-code)
- [Features](#features)
- [Characters](#characters)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Quests](#quests)
- [Game rules](#game-rules)
- [Architecture](#architecture)
- [Development](#development)
- [Installing with a Claude agent](#installing-with-a-claude-agent)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)
- [License](#license)

## A coding pet for Claude Code

adventure_mod gives Claude Code a pet you can watch: a pixel-art hero that lives in a pane beside the chat. It walks while Claude works, tires on long tasks, celebrates when a turn ends well and keeps its level between sessions.

If you miss the `/buddy` pet that left Claude Code in April 2026, this is a different kind of companion, not a copy of it. There is nothing to feed or hatch: it grows from the tool calls your agent makes.

## Features

| | |
|---|---|
| **Live hero** | Idles and breathes while Claude waits and walks while it works. The sprites are SVG with CSS animation, so the pane never has to redraw to animate. |
| **Fatigue** | One long task wears the hero down: sweat at 5 minutes, tired eyes at 10, panting at 20, an exhausted shuffle at 30. Each step has its own sound. |
| **Turn outcome** | A victory jump when a turn ends well, a rain cloud when the last tool call failed or was denied. |
| **Progression** | Levels 1 to 100, a new piece of gear every 20 levels, then prestige: back to level 1 with the gear recolored, up to prestige 50. A medal appears from prestige 1 and shines every 3 minutes. |
| **Action log** | Every tool call gets an animated pixel icon, a one-line summary, its duration and a weight from 1 (light) to 5 (heavy). |
| **Background tasks** | A shell or monitor Claude leaves running (`run_in_background`, `Monitor`) is listed under the hero with a running icon. The hero keeps working, and gets tired, until the task's notification arrives. |
| **Automatic quest** | Claude's own task list (TodoWrite, TaskCreate, TaskUpdate) becomes a checklist titled after the project folder. A JSON quest file can replace it for longer jobs. |
| **Notifications** | A victory, a defeat, a level up, an evolution, a prestige or a cleared stage in a session you are not looking at raises a system notification. It says what happened and which session: the project folder and the start of its first request. Sessions run by a schedule stay silent. |
| **8-bit sounds** | For checks, failures, level ups, cleared stages, evolutions, prestige, victory, defeat and each fatigue step. One command mutes them. |

<img src="docs/screenshots/states.png" alt="The explorer in each state: working, sweating, tired, very tired, exhausted, victory, defeat and item get" width="900">

## Seasonal scenes

The scene under the hero changes with the date: falling snow and a nativity at Christmas, the Three Kings in early January, bats and pumpkins for Halloween, candles for the Day of the Dead, fireworks at New Year, and more (`/adventure-season list`). Days without a holiday wear their season, by the northern hemisphere. Each theme has an 8-bit jingle that plays once a day; `/adventure-sound off` mutes it, and `/adventure-season off` removes scene and jingle. The jingles are generated by `sounds/generate_seasons.py`.

<img src="docs/screenshots/seasons.png" alt="Six seasonal scenes: Nativity, Three Kings, Halloween, New Year, Easter and Day of the Dead" width="900">

## Characters

Choose one with `/adventure-hero <id>`. The choice is saved, and all seven share the same level, XP and prestige.

<img src="docs/screenshots/heroes.png" alt="The seven characters fully geared: adventurer, explorer, knight, farmer, king, mage and cowboy" width="900">

| id | Look | Gear at levels 20 / 40 / 60 / 80 | Ranks (evolution 0 to 4) | Ambient touch |
|---|---|---|---|---|
| `adventurer` (default) | Green hood | Sword, shield, armor, hero's cape | Adventurer, Swordswoman, Guardian, Knight, Hero | None |
| `explorer` | Khaki shirt, brown hair | Pickaxe, flickering lantern, satchel, pith helmet | Wanderer, Scout, Pathfinder, Cartographer, Worldwalker | Trail dust while walking |
| `knight` | Blue tabard, blond hair | Lance with pennant, crested kite shield, plate armor, plumed helm | Page, Squire, Knight, Paladin, Champion | Metal glints |
| `farmer` | Green shirt, ginger beard | Pitchfork, harvest basket, overalls, straw hat | Sprout, Tiller, Harvester, Harvestmaster, Earthkeeper | Falling leaf and seed |
| `king` | Royal purple, grey beard | Scepter, royal orb, ermine mantle, crown | Heir, Duke, Regent, Sovereign, High King | Gold sparkles |
| `mage` | Deep hood, white beard | Crystal staff, floating spellbook, starry mantle, wizard hat | Apprentice, Adept, Arcanist, Archmage, Starcaller | Rising arcane motes |
| `cowboy` | Teal shirt, jeans | Lasso, bandana, sheriff vest with star, cowboy hat | Greenhorn, Wrangler, Deputy, Sheriff, Frontier Legend | Trail dust while walking |

<img src="docs/screenshots/progression.png" alt="The adventurer at levels 1, 20, 40, 60 and 80, and the mage at prestige 1, 10, 20, 30, 40 and 50" width="900">

Gear made of wood, straw, cloth or gold keeps its natural colors. A prestige tints only its light tone, so a straw hat never turns into grey steel.

Prestige extras stack on every character: an aura from prestige 1, a halo at 10, wings at 20, rising particles at 30, a crown at 40 (hidden under hats) and a rainbow shimmer at 50.

## Quick start

### Requirements

- **Claude Code with mod support.** Built and tested on 2.1.335. The pane draws in the desktop app's Code tab and in other surfaces that draw panes; a terminal gets a text fallback.
- **Sound.** The mod plays its WAVs through PowerShell's `System.Media.SoundPlayer`, which works on Windows. Where PowerShell is not available it falls back to Claude Code's audio API, which plays them if the surface supports audio.
- **Node.js** only for development (type checking). Using the mod does not need it.

### Install

1. Put the folder anywhere on your disk:

   ```bash
   git clone https://github.com/userlg/claude-adventure-mod.git adventure_mod
   ```

2. Tell Claude Code to load it. Choose one option.

   **Every session (recommended).** Add the folder to the `env` block of `~/.claude/settings.json`, with forward slashes even on Windows:

   ```json
   {
     "env": {
       "CLAUDE_CODE_PLUGIN_DIRS": "C:/path/to/adventure_mod"
     }
   }
   ```

   To load several plugin folders, separate them with `;` on Windows or `:` on macOS and Linux.

   **One session.** Start Claude Code from a terminal:

   ```bash
   claude --plugin-dir /path/to/adventure_mod
   ```

3. Start a new session. The **Adventure** pane opens by itself; if you close it, run `/adventure`.

4. Optional: run `/adventure-sound test` to check the sound.

Progress (XP, character, sound setting, quest file path) is kept in Claude Code's plugin store under the name `adventure_mod`, so moving or updating the folder doesn't reset it.

### Update

```bash
cd adventure_mod
git pull
```

An interactive session watches the folder and reloads the mod when its files change. Otherwise the next session loads the new version.

## Commands

| Command | What it does |
|---|---|
| `/adventure` | Opens the Adventure pane. |
| `/adventure-hero [id]` | Picks a character: `adventurer`, `explorer`, `knight`, `farmer`, `king`, `mage` or `cowboy`. Without an id it shows the current one. |
| `/adventure-preview <prestige> <evolution> [id]` | Shows any look for 30 seconds and plays its celebration, for example `/adventure-preview 12 4 mage` (prestige 0 to 50, evolution 0 to 4). Without arguments it ends the preview. |
| `/adventure-sound on` / `off` | Turns sound effects on or off. |
| `/adventure-season [auto \| off \| list \| tour \| theme]` | The animated holiday scene under the hero and its jingle. It follows the date by itself; a theme name pins one, for example `/adventure-season halloween`, and `tour` shows every scene for 3 seconds each. |
| `/adventure-notify on` / `off` / `test` | Turns system notifications on or off, or sends a test one after 5 seconds (switch to another session to see it). |
| `/adventure-sound log` | The last 100 poses and sounds, with their session and what happened to each, to track a sound or celebration that does not match the pane. |
| `/adventure-sound test [name]` | Plays one sound, waits for it and reports how it played. Names: `check`, `fail`, `level_up`, `stage_clear`, `evolution`, `prestige`, `victory`, `defeat`, `sweat`, `tired`, `panting`, `exhausted`. |
| `/adventure-quest [path \| reset]` | Shows the quest file in use, sets another one, or goes back to the default with `reset`. |

## Quests

The quest section shows the stages of the current job and how many are done. It has two sources.

### 1. Claude's task list (automatic)

When Claude plans work with its task tools, the plan shows up in the pane on its own:

| Claude calls | The quest |
|---|---|
| `TodoWrite` | Replaces the stages with the new list. `in_progress` shows as active and `completed` as done. |
| `TaskCreate` | Adds a pending stage. |
| `TaskUpdate` | Changes the stage's status or name. `deleted` removes it. |

The title is `Tasks · <project folder>`. This quest belongs to the session, so each session starts with an empty one. You don't need to set anything up or ask Claude for anything.

### 2. A quest file (optional)

For a job that spans sessions, such as a release, a migration or a video, keep its stages in a JSON file. When the file has stages, it takes the place of the session quest. The pane reads it every 2 seconds.

- Default path: `quest.json` in the mod folder (ignored by git).
- Another path: `/adventure-quest D:/work/state/quest.json`.

```json
{
  "id": "release-2-4",
  "title": "Release 2.4",
  "stages": [
    { "id": "tests", "name": "Tests green", "status": "done" },
    { "id": "changelog", "name": "Changelog", "status": "active" },
    { "id": "publish", "name": "Publish", "status": "pending" }
  ]
}
```

| Field | Meaning |
|---|---|
| `id` | Quest id. A new id starts a new quest, so done stages are not counted twice. |
| `title` | Shown above the checklist. |
| `stages[].id` | Stable stage id. XP is counted by id, so renaming a stage is safe. |
| `stages[].name` | The text in the checklist. |
| `stages[].status` | `done`, `active` (highlighted, blinking box) or `pending`. Any other value reads as `pending`. |

To have Claude keep a file up to date, add a note like this to your `CLAUDE.md`:

```markdown
For multi-step jobs that span sessions, write the stages to the adventure_mod quest file
(run /adventure-quest to see the path) using the schema in the adventure_mod README.
Mark each stage "active" when you start it and "done" when you finish it.
Write to a temporary file and rename it, so the pane never reads half a file.
```

### Behavior (both sources)

- A stage that becomes `done` gives **+50 XP**, a fanfare and a toast. Stages that were already done when the session started give no XP.
- A done stage stays listed for 5 minutes, then folds into a "✓ N stages done" line.
- Five minutes after every stage is done, the quest section leaves the pane and the log gets its space until new stages arrive.
- An empty or missing file, or `"stages": []`, hides the file quest. A half-written file is skipped until the next read.

## Game rules

| Rule | Value |
|---|---|
| XP per successful tool call | 5 |
| XP per cleared quest stage | 50 |
| XP per level | 200 |
| Levels | 1 to 100 |
| Evolution | at levels 20, 40, 60 and 80, one gear piece each |
| Prestige | reaching level 100 gives +1 prestige and restarts at level 1, up to prestige 50 |
| Gear after a prestige | kept, recolored in the previous prestige's material until it is earned again |
| Fatigue (one busy turn) | 5 min sweating, 10 min tired, 20 min very tired, 30 min exhausted |
| Victory or defeat | pose and sound together, for 7 s, at the end of a turn of 15 seconds or more with no background task still running; shorter turns end quietly |
| Defeat | the last tool call of the turn failed or was denied |
| Check sound | at most one every 1.5 seconds, so bursts of quick calls stay quiet |
| Scheduled tasks | silent, until someone types in that session |

**Action weight.** Each tool kind has a base weight: reading or searching 1, editing or shell 2, voice 3, video editing or a subagent 4. Calls past 30 seconds, 2 minutes and 10 minutes add 1 each, up to 5. The meter runs from grey through green, yellow and orange to red.

**Emote priority.** Prestige beats evolution, which beats victory and defeat. A lower emote never cuts a higher one short.

## Architecture

The module that talks to the engine only does the wiring. Everything else is pure functions and data.

```
adventure_mod/
├── .claude-plugin/plugin.json   # manifest: name, version, types contract
├── hooks/
│   ├── hooks.json               # points the engine at register.tsx
│   ├── register.tsx             # wiring: events, commands, timers, the pane
│   ├── heroes.ts                # the seven characters as data: palette, head, gear, ranks, ambient
│   ├── hero.ts                  # sprite engine: any character in any pose, cached
│   ├── hero-state.ts            # fatigue steps, emotes and their priority
│   ├── progression.ts           # XP, levels, evolutions, prestige, milestones
│   ├── session-tasks.ts         # Claude's task list turned into the session quest
│   ├── background.ts            # background shells and monitors: start, notification, work clock
│   ├── quests.ts                # quest file parsing, validation, stage timers
│   ├── medal.ts                 # prestige medal and its shine
│   ├── actions.ts               # log summaries, action weight, weight meter, durations
│   ├── action-icons.ts          # animated icon per tool kind, frozen when done
│   ├── audio.ts                 # playback, mute, rate limit, test
│   ├── notify.ts                # system notifications for other sessions
│   ├── seasons.ts               # which theme a date wears
│   ├── backdrop.ts              # the animated scene of each theme
│   └── pixel.ts                 # SVG pixel-art helpers and quest checkboxes
├── sounds/                      # 8-bit WAVs with the volume baked in
├── docs/screenshots/            # images used in this README
├── types/index.d.ts             # shared types and the $.state contract (no imports)
└── tsconfig.json
```

```mermaid
flowchart LR
  A[tool.call] -->|summary, weight, status| L[actions]
  A -->|+5 XP| X[xp + store]
  A -->|TodoWrite / TaskCreate / TaskUpdate| SQ[session quest]
  S[session.state] -->|busy / idle| T[turn]
  T -->|1 s tick| F[fatigue]
  T -->|turn ends| E[emote]
  X -->|milestone| E
  Q[quest file, 2 s poll] --> QA[file quest]
  QA & SQ -->|stage done| X
  D[date, 1 s tick] --> SE[season]
  L & X & F & E & QA & SQ & SE --> P[Adventure pane]
```

Design choices:

- **State machine with priorities.** The clock sets the hero's base state (idle, walking or a fatigue step). Short emotes such as prestige, evolution, victory and defeat sit on top with a deadline and a priority, and `hero-state.ts` picks the winner.
- **Characters as data.** `heroes.ts` has no drawing code. Each gear piece lists its pixel maps, its layer (back, body, head, right hand, left hand), its base material, whether it is a hat and which clothes it recolors. `hero.ts` draws every character with the same rules, so a new character is one object.
- **Cheap redraws.** Atoms are written only when their value changes. Sprites, icons, medals and meters are cached SVG strings, and all animation is CSS inside the SVG.
- **Sound on Windows.** `$.audio.play` is silent in some Windows surfaces, so the mod calls the OS player first and falls back to the engine. If both fail, one toast says so, once.

## Development

Stack: TypeScript 5 and JSX, compiled by Claude Code. The mod runs in the engine's sandbox with no DOM and no Node APIs; it reaches everything outside through `$`.

The engine writes the API types into `.claude-plugin/types/` the first time it loads the mod (git ignores that folder). Then:

```bash
# run the pane tests
claude plugin test .

# type check
npx -y -p typescript@5 tsc -p . --noEmit

# validate the manifest, hooks and state contract the way the engine will
claude plugin validate .
```

Rules the validator enforces:

- `types/index.d.ts` must have no imports. Shared unions live there and the hooks re-export them.
- Atom references must be inline literals: `atom({ plugin: 'adventure_mod', key: 'xp' } as const, 0)`.
- Inside a hook, don't name a local variable `next`; it shadows the continuation.

Common changes:

- **New character:** add an object to `HERO_CLASSES` in `hooks/heroes.ts` and its id to `HeroClassId` in `types/index.d.ts`.
- **New sound:** add the WAV to `sounds/` (mono 16-bit PCM, under 1 MiB, volume baked in) and its name to `Sound` and `SOUNDS` in `hooks/audio.ts`.
- **New tool icon:** draw it in `hooks/action-icons.ts`, map tools to it in `actionKindFor` and give it a base weight in `hooks/actions.ts`.

To review sprites, write a small `npx tsx` script that imports `hero()` and renders an HTML page of `<img src="data:image/svg+xml;...">` tiles. The README screenshots were made that way and captured with headless Chrome at 2x.

## Installing with a Claude agent

[AGENTS.md](AGENTS.md) walks an AI agent through the install one step at a time, with a check and a fallback after each step, and explains how to use the mod while working. Paste this into Claude Code:

```text
Install the adventure_mod Claude Code mod from https://github.com/userlg/claude-adventure-mod.
Follow AGENTS.md in that repository step by step, run every check, and stop and tell me if a step fails twice.
```

After the install, an agent has nothing else to do: its task list already feeds the quest. Only jobs that span sessions need the [quest file](#2-a-quest-file-optional).

## Troubleshooting

| Symptom | Fix |
|---|---|
| No pane in a new session | Run `/adventure`. If the command doesn't exist, the mod isn't loaded: check the path in `CLAUDE_CODE_PLUGIN_DIRS` (forward slashes, folder exists) and run `claude plugin validate <folder>`. |
| The mod loads twice | The same folder is listed in more than one place (`--plugin-dir`, `CLAUDE_CODE_PLUGIN_DIRS`, a mods folder). Keep one. |
| No sound | Run `/adventure-sound test` and read the reply. Make sure sound is on (`/adventure-sound on`). On Windows, PowerShell must be able to start. |
| The quest doesn't show | Claude may not have used its task tools yet in this session. For a file quest, run `/adventure-quest` to see the path, and check the JSON is valid and `stages` is a list. |
| The session quest doesn't show while a file is set | A file with stages takes priority. Run `/adventure-quest reset` or empty its `stages`. |
| A stage gave no XP | XP counts by stage id. A stage that was already done when the session started, or that reuses the id of a done stage, gives none. |
| Too many sounds | `/adventure-sound off`, or test each one and replace the WAV you don't like. |
| The hero idles while a long render runs | Only tasks started with `run_in_background` or `Monitor` are tracked. A command Claude waits on in the foreground counts as the busy turn. If a notification never arrives, the task is dropped after 6 hours. |
| Plain text instead of pixel art | Terminals draw a text version. The full pane needs a surface that draws SVG, such as the desktop app. |

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Keywords

Claude Code plugin, Claude Code mod, Claude Code pet, coding companion, Claude Code extension, Anthropic Claude, AI coding agent, agentic coding, agent progress panel, task tracker, quest log, developer productivity, gamification, pixel art, 8-bit, RPG, TypeScript, SVG.

## License

Released under the [MIT License](LICENSE). To report a bug or suggest a character, [open an issue](https://github.com/userlg/claude-adventure-mod/issues).
