# Changelog

All notable changes to this mod. Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.4.0] - 2026-12-29

### Added

- Seasonal scenes: an animated pixel-art scene under the hero for holidays through the year (Christmas and Nativity, New Year, Three Kings, Halloween, Day of the Dead, Easter, Carnival and many more), with the four seasons on the other days. Each has a short 8-bit jingle, played once a day at your first request. `/adventure-season auto | off | list | tour | <theme>` controls them; `tour` shows every scene for 3 seconds each. Seasons follow the northern hemisphere. Lunar and Hebrew dates are approximate and listed up to 2030.
- System notifications for what happens in other sessions: a finished or failed task, a background task, a level up, an evolution, a prestige and a cleared stage. Each one names the session by its folder and the start of its first request. A notice is dropped if you return to that session first, and scheduled sessions never send any. `/adventure-notify on | off | test` controls them, and `/adventure-sound log` lists each notice and whether it was sent.

### Fixed

- The victory and celebration poses raise both arms in a clear V, with outlined sleeves and hands beside the head. Before, the head covered the thin arms and only the hands showed above it, like two floating horns.
- The victory pose shows happy closed eyes with a blush. Before, the closed eyes were painted in skin color and the face looked blank.

## [1.3.5] - 2026-12-07

### Fixed

- Scheduled tasks no longer make sounds: they run with nobody watching their pane, so their victory was heard with no animation anywhere. Typing in such a session turns its sound back on.
- A background command's log row stays running until it ends and then shows its real duration (before, it showed the seconds it took to start).
- The flash at the start of a celebration now lights up the hero itself instead of drawing a white square.

### Changed

- `/adventure-sound log` keeps 100 entries and says which session each one came from.

## [1.3.4] - 2026-12-07

### Fixed

- The hero image is rebuilt on every pose change, for apps that kept showing the walking image during a victory.

### Added

- A pane test (`claude plugin test .`): a long turn must end with the victory pose on the open pane.

## [1.3.3] - 2026-12-07

### Added

- `/adventure-sound log`: the last 20 poses and sounds with their outcome (shown, played, muted or failed and why), to diagnose a celebration without sound.

## [1.3.2] - 2026-12-07

### Fixed

- The end of a turn no longer celebrates in silence: the pose and its sound now always come together. Turns under 15 seconds end with neither (before, turns under 60 seconds showed the pose without the sound).

## [1.3.1] - 2026-12-07

### Fixed

- The victory and defeat poses last 7 s instead of 3, so they are still on screen when the delayed sound is heard.
- A finished background task now shows the victory (or defeat) pose with its sound; before, it only played a sound.
- Reaching a new level now shows the celebration pose, not only its sound and toast.
- Victory and level up make the hero bigger and drop confetti, like evolution and prestige.
- No victory or defeat while a background task is still running: the hero keeps walking until the work is really over.

## [1.3.0] - 2026-12-07

### Added

- Background tasks: shells started with `run_in_background` and `Monitor` watches are tracked. They are listed under the hero, the hero keeps walking and gets tired while any runs, and each task leaves the list when its notification arrives (sound and toast).

### Changed

- Fatigue counts from the earliest busy turn or background task, whichever began first.

## [1.2.1] - 2026-12-07

### Changed

- Sprites respect the system's "reduce motion" setting: they hold a still pose instead of animating.
- The victory rays blink 2.5 times per second instead of 3.3, under the 3-flashes-per-second limit.

## [1.2.0] - 2026-12-06

### Added

- Cowboy, the seventh character: lasso, bandana, sheriff vest with a star and a cowboy hat; ranks from Greenhorn to Frontier Legend; trail dust while walking.
- `AGENTS.md`: a step-by-step install and usage guide for AI agents, with a check and a fallback after every step.

### Changed

- README and the characters screenshot now show seven characters; the agent install prompt points to `AGENTS.md`.

## [1.1.0] - 2026-12-06

### Added

- Automatic session quest: Claude's own task list (`TodoWrite`, `TaskCreate`, `TaskUpdate`) shows up as the quest checklist, titled after the project folder. It needs no setup and starts empty in each session.
- README screenshots in `docs/screenshots/`: the pane during a task, the six characters, evolution and prestige, and the hero's states.

### Changed

- A quest file now takes the place of the session quest only while it has stages.
- README rewritten: session quest, quest priority, troubleshooting for both quest sources, and the sound fallback described as it works.

## [1.0.0] - 2026-12-06

### Added

- Adventure pane with a live pixel-art hero: idle, walking, fatigue at 5, 10, 20 and 30 minutes, victory and defeat poses.
- Six characters (adventurer, explorer, knight, farmer, king, mage) with their own palettes, gear, ranks and ambient touches.
- XP, levels 1 to 100, an evolution every 20 levels and 50 prestiges with a medal.
- Action log with animated icons, durations and a 1 to 5 weight meter.
- Quest file tracker with XP per cleared stage and stages that fold away after 5 minutes.
- 8-bit sounds and the commands `/adventure`, `/adventure-hero`, `/adventure-preview`, `/adventure-sound` and `/adventure-quest`.
