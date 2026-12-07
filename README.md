# adventure_mod

![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-d97757)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Version](https://img.shields.io/badge/version-1.0.0-3fa34d)

A pixel-art RPG side pane for Claude Code. While Claude works, a hero walks beside the chat, gets tired on long tasks, celebrates when a task succeeds and sulks under a rain cloud when it fails. Every tool call earns XP, so over days of work the hero levels up, unlocks gear, evolves and earns prestige medals. You can pick one of six characters, and they all share the same progress.

It turns "Claude is thinking" into something you can glance at and enjoy: what Claude is doing right now, how heavy each step is, and how far along a multi-step job is.

> All art and sounds are original, generated from code (SVG pixel maps and synthesized 8-bit WAVs). Nothing is copied from existing games.

## Contents

- [Features](#-features)
- [Characters](#-characters)
- [Quick start](#-quick-start)
- [Commands](#-commands)
- [Quests](#-quests-multi-step-jobs)
- [Game rules](#-game-rules)
- [Architecture](#-architecture)
- [Development](#-development)
- [Installing with a Claude agent](#-installing-with-a-claude-agent)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

- **Live hero.** Stands idle and breathes while Claude waits, walks while Claude works. Pixel art drawn as SVG with CSS animation, so it runs smoothly with no redraw cost.
- **Fatigue state machine.** The longer one task runs, the more tired the hero looks: sweat at 5 minutes, tired eyes at 10, panting and a drooping head at 20, and at 30 an exhausted, slower walk. Each step plays its own sound.
- **Outcome poses.** When Claude finishes a turn the hero jumps for joy, or slumps under a rain cloud if the last tool call failed.
- **Progression.** Levels 1 to 100, a gear evolution every 20 levels with an "item get" pose and confetti, then prestige: back to level 1 with your gear recolored in that prestige's material, up to prestige 50. A medal appears from prestige 1 and catches the light every 3 minutes.
- **Action log.** Every tool call gets an animated pixel icon (forge, gear, scroll, magnifier, crystal ball and more), a one-line summary, its duration and a weight meter from 1 (light) to 5 (heavy).
- **Quest tracker.** A checklist of the stages of a multi-step job, read from a JSON file that Claude (or any script) writes. Each cleared stage gives XP and a fanfare, and finished stages fold away after 5 minutes.
- **8-bit sounds** for checks, failures, level ups, stages, evolutions, prestige, victory, defeat and every fatigue step. They can be muted.

## 🧙 Characters

Choose with `/adventure-hero <id>`. The choice is saved, and level, XP and prestige are shared by all six.

| id | Look | Gear at levels 20 / 40 / 60 / 80 | Ranks (evolution 0 to 4) | Ambient touch |
|---|---|---|---|---|
| `adventurer` (default) | Green hood | Sword, shield, armor, hero's cape | Adventurer, Swordswoman, Guardian, Knight, Hero | None |
| `explorer` | Khaki shirt, brown hair | Pickaxe, flickering lantern, satchel, pith helmet | Wanderer, Scout, Pathfinder, Cartographer, Worldwalker | Trail dust while walking |
| `knight` | Blue tabard, blond hair | Lance with pennant, crested kite shield, plate armor, plumed helm | Page, Squire, Knight, Paladin, Champion | Metal glints |
| `farmer` | Green shirt, ginger beard | Pitchfork, harvest basket, overalls, straw hat | Sprout, Tiller, Harvester, Harvestmaster, Earthkeeper | Falling leaf and seed |
| `king` | Royal purple, grey beard | Scepter, royal orb, ermine mantle, crown | Heir, Duke, Regent, Sovereign, High King | Gold sparkles |
| `mage` | Deep hood, white beard | Crystal staff, floating spellbook, starry mantle, wizard hat | Apprentice, Adept, Arcanist, Archmage, Starcaller | Rising arcane motes |

Gear made of wood, straw, cloth or gold keeps its natural colors. A prestige tints only its light tone, so a straw hat never turns grey steel and a pitchfork handle stays wood.

Prestige extras stack on every character: an aura from prestige 1, a halo at 10, wings at 20, rising particles at 30, a crown at 40 (hidden under hats), and a rainbow shimmer at 50.

## 🚀 Quick start

### Requirements

- **Claude Code with mod support** (built and tested on 2.1.335). The pane shows in the desktop app's Code tab and in other surfaces that draw panes; a terminal draws a text fallback.
- **Sound:** on Windows the mod plays WAVs through PowerShell's `System.Media.SoundPlayer`, which always works. On macOS and Linux it hands the sound to Claude Code, which plays it where the surface supports audio.
- Node.js is only needed for development (type checking), not to use the mod.

### Install

1. Get the folder anywhere on your disk:

   ```bash
   git clone <repository-url> adventure_mod
   ```

2. Tell Claude Code to load it. Pick one option.

   **Every session (recommended).** Add the folder to the `env` block of `~/.claude/settings.json`. Use forward slashes, even on Windows:

   ```json
   {
     "env": {
       "CLAUDE_CODE_PLUGIN_DIRS": "C:/path/to/adventure_mod"
     }
   }
   ```

   To load several plugin folders, separate them with `;` on Windows or `:` on macOS and Linux.

   **One session only.** Start Claude Code from a terminal:

   ```bash
   claude --plugin-dir /path/to/adventure_mod
   ```

3. Start a new session. The **Adventure** pane opens by itself. If you close it, run `/adventure`.

4. Optional: check the sound with `/adventure-sound test`.

Your progress (XP, chosen character, sound setting, quest file path) lives in Claude Code's plugin store under the name `adventure_mod`, so moving or updating the folder keeps it.

### Update

```bash
cd adventure_mod
git pull
```

An interactive session watches the folder and reloads the mod when its files change; otherwise the next session picks the update up.

## 🎮 Commands

| Command | What it does |
|---|---|
| `/adventure` | Opens the Adventure pane. |
| `/adventure-hero [id]` | Picks a character (`adventurer`, `explorer`, `knight`, `farmer`, `king`, `mage`). Without an id it shows the current one. |
| `/adventure-preview <prestige> <evolution> [id]` | Shows any look for 30 seconds, for example `/adventure-preview 12 4 mage` (prestige 0 to 50, evolution 0 to 4). It plays the evolution or prestige celebration. Without arguments it turns the preview off. |
| `/adventure-sound on` / `off` | Turns sound effects on or off. |
| `/adventure-sound test [name]` | Plays one sound, waits for it and reports how it was played. Names: `check`, `fail`, `level_up`, `stage_clear`, `evolution`, `prestige`, `victory`, `defeat`, `sweat`, `tired`, `panting`, `exhausted`. |
| `/adventure-quest [path]` | Shows the quest file in use, sets a new one, or with `reset` goes back to the default. |

## 🗺️ Quests (multi-step jobs)

The pane can track the stages of a longer job: a release, a video, a migration. It re-reads a JSON file every 2 seconds.

- Default file: `quest.json` in the mod folder (ignored by git).
- Another file: `/adventure-quest D:/work/state/quest.json`.

### Schema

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
| `id` | Quest id. A new id starts a fresh quest, so its done stages are not counted twice. |
| `title` | Shown above the checklist. |
| `stages[].id` | Stable stage id. Clearing is counted by id, so renaming a stage is safe. |
| `stages[].name` | Text shown in the checklist. |
| `stages[].status` | `done`, `active` (highlighted, blinking box) or `pending`. Any other value reads as `pending`. |

Behavior:

- A stage that becomes `done` gives **+50 XP**, a fanfare and a toast. Stages that were already done when the session started only count as done, with no XP.
- A done stage stays listed for 5 minutes, then folds into a "✓ N stages done" line.
- When every stage has been done for 5 minutes, the whole quest section leaves the pane and the log takes its room until a new quest arrives.
- An empty file, a missing file or `"stages": []` hides the section. A half-written file is skipped and read again on the next poll.

### Asking Claude to keep the quest updated

Add a note like this to your `CLAUDE.md`, or say it at the start of a job:

```markdown
When you start a multi-step job, write its stages to the adventure_mod quest file
(run /adventure-quest to see the path) using the schema in the adventure_mod README.
Mark each stage "active" when you start it and "done" when you finish it.
Write the file to a temporary name and rename it, so the pane never reads half a file.
```

## 📈 Game rules

| Rule | Value |
|---|---|
| XP per successful tool call | 5 |
| XP per cleared quest stage | 50 |
| XP per level | 200 |
| Levels | 1 to 100 |
| Evolution | every 20 levels (20, 40, 60, 80), one gear piece each |
| Prestige | reaching level 100 gives +1 prestige and restarts at level 1, up to prestige 50 |
| Gear after a prestige | kept, recolored in the previous prestige's material until it is earned again |
| Fatigue (one busy turn) | 5 min sweating, 10 min tired, 20 min very tired, 30 min exhausted |
| Victory / defeat | shown at the end of every turn; the sound plays only for turns of 60 seconds or more |
| Defeat condition | the last tool call of the turn failed or was denied |
| Check sound | at most one every 1.5 seconds, so bursts of quick calls stay quiet |

**Action weight.** Each tool kind has a base weight (reading or searching 1, editing or shell 2, voice 3, video editing or a subagent 4), plus 1 for calls past 30 seconds, 2 minutes and 10 minutes, capped at 5. The meter goes from grey to green, yellow, orange and red.

**Emote priority.** Prestige beats evolution, which beats victory and defeat. A lower one never cuts a higher one short.

## 🏗️ Architecture

The module that talks to the engine is thin; everything else is pure functions and data.

```
adventure_mod/
├── .claude-plugin/plugin.json   # manifest (name, version, types contract)
├── hooks/
│   ├── hooks.json               # points the engine at register.tsx
│   ├── register.tsx             # wiring only: events, commands, timers, the pane
│   ├── heroes.ts                # the six characters as data: palette, head, gear, ranks, ambient
│   ├── hero.ts                  # sprite engine: draws any character in any pose, cached
│   ├── hero-state.ts            # state machine: fatigue steps, emotes and their priority
│   ├── progression.ts           # XP, levels, evolutions, prestige, milestones
│   ├── medal.ts                 # prestige medal with its 3-minute shine
│   ├── actions.ts               # log summaries, action weight, weight meter, durations
│   ├── action-icons.ts          # animated icon per tool kind, frozen once finished
│   ├── quests.ts                # quest file parsing, validation, stage timers
│   ├── audio.ts                 # sound playback, mute, rate limit, test
│   └── pixel.ts                 # tiny SVG pixel-art helpers and quest checkboxes
├── sounds/                      # 8-bit WAVs, volume baked in
├── types/index.d.ts             # shared types and the $.state contract (self-contained)
└── tsconfig.json
```

**Data flow**

```mermaid
flowchart LR
  A[tool.call] -->|summary, weight, status| L[actions atom]
  A -->|+5 XP| X[xp atom + store]
  S[session.state] -->|busy / idle| T[turn atom]
  T -->|1 s tick| F[fatigue atom]
  T -->|turn ends| E[emote atom]
  X -->|milestone| E
  Q[quest file, 2 s poll] --> QA[quest atom]
  QA -->|stage done| X
  L & X & F & E & QA --> P[Adventure pane]
```

**Design choices**

- **State machine with priorities.** The hero's base state comes from the clock (idle, walking, fatigue step). Short emotes (prestige, evolution, victory, defeat) sit on top with a deadline and a priority, and `hero-state.ts` decides which one wins.
- **Characters as data.** `heroes.ts` holds no drawing code. Each gear piece lists its pixel maps, the layer it goes on (back, body, head, right hand, left hand), its natural base material, whether it is a hat, and which clothes it recolors. `hero.ts` draws any of them with the same rules, so a new character is one object.
- **Cheap redraws.** Atoms are written only when their value changes. Sprites, icons, medals and the weight meter are cached SVG strings, and every animation is CSS inside the SVG, so the pane never redraws to animate.
- **Sound that works on Windows.** The engine's `$.audio.play` is silent in some Windows surfaces, so the mod calls the OS player and falls back to the engine. A failure shows one toast, once.

## 🛠️ Development

Stack: TypeScript 5 and JSX, compiled by Claude Code itself. The mod runs in the engine's sandbox, with no DOM and no Node APIs; everything outside goes through `$`.

The engine writes the API types into `.claude-plugin/types/` the first time it loads the mod (git ignores that folder). After that:

```bash
# type check
npx -y -p typescript@5 tsc -p . --noEmit

# validate the manifest, hooks and state contract as the engine will
claude plugin validate .
```

Rules the validator enforces, worth knowing before editing:

- `types/index.d.ts` must be self-contained, with no imports. Shared unions live there and the hooks re-export them.
- Atom references must be inline literals: `atom({ plugin: 'adventure_mod', key: 'xp' } as const, 0)`.
- Inside a hook, don't name a local variable `next`; it shadows the continuation.

Common changes:

- **New character:** add an object to `HERO_CLASSES` in `hooks/heroes.ts` and its id to `HeroClassId` in `types/index.d.ts`.
- **New sound:** add the WAV to `sounds/` (mono 16-bit PCM, under 1 MiB, volume baked in) and its name to `Sound` and `SOUNDS` in `hooks/audio.ts`.
- **New tool icon:** add a drawing in `hooks/action-icons.ts`, map tools to it in `actionKindFor`, and give it a base weight in `hooks/actions.ts`.

To review sprites, render them with a small `npx tsx` script that imports `hero()` and writes an HTML page of `<img src="data:image/svg+xml;...">` tiles.

## 🤖 Installing with a Claude agent

Paste this into Claude Code, after replacing the path and repository URL:

```text
Install the adventure_mod Claude Code mod for me:
1. Clone <repository-url> into C:/Users/me/mods/adventure_mod (create the parent folder if needed).
2. Read ~/.claude/settings.json and add "CLAUDE_CODE_PLUGIN_DIRS": "C:/Users/me/mods/adventure_mod"
   to its "env" block, keeping every other setting. If CLAUDE_CODE_PLUGIN_DIRS already has a value,
   append the new folder with the platform's path separator (";" on Windows, ":" elsewhere).
   Use forward slashes in the path. Back up settings.json first and check that the result is valid JSON.
3. Run `claude plugin validate C:/Users/me/mods/adventure_mod` and show me the result.
4. Tell me to start a new session, then run /adventure, /adventure-hero and /adventure-sound test.
```

A Claude agent using the mod in later sessions only needs the [Quests](#-quests-multi-step-jobs) section. Everything else is automatic.

## 🧯 Troubleshooting

| Symptom | Fix |
|---|---|
| No pane after a new session | Run `/adventure`. If the command doesn't exist, the mod isn't loaded: check the path in `CLAUDE_CODE_PLUGIN_DIRS` (forward slashes, folder exists) and run `claude plugin validate <folder>`. |
| The mod loads twice | The same folder is listed in more than one place (`--plugin-dir`, `CLAUDE_CODE_PLUGIN_DIRS`, a mods folder). Keep one. |
| No sound | Run `/adventure-sound test` and read the answer. Check that sound isn't off (`/adventure-sound on`). On Windows, PowerShell must be able to start. |
| The quest never shows | Run `/adventure-quest` to see the path being read. Check the JSON is valid and `stages` is a list. |
| A stage didn't give XP | Stages count by `id`. A stage that was already `done` when the session started, or that reuses the id of a done stage in the same quest, gives no XP. |
| Too many sounds | `/adventure-sound off`, or test each one and replace the WAV you don't like. |
| Wrong colors in the terminal | The terminal draws text instead of pixel art; the full pane needs a surface that draws SVG, such as the desktop app. |

## 📄 License and contact

There is no license file yet, so all rights stay with the author until one is added. Open an issue in the repository to report a bug or suggest a character.
