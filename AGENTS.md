# adventure_mod: guide for AI agents

This file is for an AI agent (Claude Code or similar) that has to install, check or use this mod for a person. Work through it in order. Each step has an action, a check and what to do if the check fails. Don't skip a check, and stop at the first step that fails twice.

Facts you can rely on:

- The mod is a folder. Claude Code loads it from the path in `CLAUDE_CODE_PLUGIN_DIRS` or from `--plugin-dir`.
- It needs no build step, no API key and no network access once the folder is on disk.
- Progress is stored by Claude Code under the plugin name `adventure_mod`. Moving or updating the folder keeps it.

## Part 1. Install

### Step 1. Get the folder

Action: clone the repository into a folder the person chooses. If they don't choose, use `~/mods/adventure_mod`.

```bash
git clone https://github.com/userlg/claude-adventure-mod.git ~/mods/adventure_mod
```

Check: the folder contains `.claude-plugin/plugin.json` and `hooks/register.tsx`.

If it fails: confirm the URL with the person. Don't download the files from anywhere else.

### Step 2. Register the folder

Action: edit `~/.claude/settings.json` (on Windows `C:/Users/<name>/.claude/settings.json`).

1. Copy the file to `settings.json.bak` first.
2. Read it. Keep every existing key.
3. Inside the top-level `"env"` object (create it if missing), set `"CLAUDE_CODE_PLUGIN_DIRS"` to the absolute path of the folder, written with forward slashes, even on Windows.
4. If the key already has a value, append the new path with `;` on Windows or `:` on macOS and Linux. Don't add it twice.

```json
{
  "env": {
    "CLAUDE_CODE_PLUGIN_DIRS": "C:/Users/me/mods/adventure_mod"
  }
}
```

Check: the file still parses as JSON, and the path in it exists on disk.

If it fails: restore `settings.json.bak` and tell the person what went wrong.

### Step 3. Validate

Action:

```bash
claude plugin validate <path-to-adventure_mod>
```

Check: the output ends with `Validation passed` (warnings are fine).

If it fails: show the person the first error line. If `claude` is not the Claude Code binary on this machine, say so instead of guessing another command.

### Step 4. Hand over

Tell the person, in one short message:

1. Start a new Claude Code session (the desktop app's Code tab draws the full pixel-art pane).
2. The **Adventure** pane opens by itself. If not, type `/adventure`.
3. Optional: `/adventure-hero cowboy` (or another id) and `/adventure-sound test`.

You can't do these yourself: they happen in the person's next session.

## Part 2. Use it while you work

You don't need to do anything for the mod to work. It reacts to what you already do:

| You do | The pane shows |
|---|---|
| Call any tool | A log row with an icon, a summary, a duration and a 1 to 5 weight. Success gives +5 XP. |
| Work for a long time in one turn | The hero gets tired at 5, 10, 20 and 30 minutes. |
| Start a command with `run_in_background` or a `Monitor` | A row under the hero while it runs; the hero keeps working until the task's notification arrives. |
| End a turn | Victory, or defeat if your last tool call failed or was denied. |
| Plan with `TodoWrite`, `TaskCreate` or `TaskUpdate` | A quest checklist titled `Tasks · <project folder>`. Each stage you mark completed gives +50 XP. |

Good habits that make the pane useful:

1. For any job with three or more steps, write the plan with your task tool before starting. Use short stage names (under 40 characters).
2. Keep exactly one stage `in_progress` and mark it `completed` as soon as it's done, not in a batch at the end.
3. Don't create stages just to earn XP.

### Optional: a quest file for jobs that span sessions

Only when the person asks for it, or the job will outlive this session:

1. Run `/adventure-quest` to see which file the pane reads, or `/adventure-quest <path>` to choose one.
2. Write the stages there:

   ```json
   {
     "id": "release-2-4",
     "title": "Release 2.4",
     "stages": [
       { "id": "tests", "name": "Tests green", "status": "done" },
       { "id": "publish", "name": "Publish", "status": "active" }
     ]
   }
   ```

3. Change `status` to `active` when a stage starts and `done` when it ends. Keep `id`s stable.
4. Write to a temporary file and rename it over the real one, so the pane never reads half a file.
5. While this file has stages, it replaces the task-list quest. To go back, set `"stages": []` or run `/adventure-quest reset`.

## Part 3. Troubleshooting

Go down the list and stop at the first match.

| What you see | Do this |
|---|---|
| `/adventure` is an unknown command | The mod isn't loaded. Repeat the check in Step 2, then Step 3. |
| The mod loads twice | The folder is listed in two places. Keep only the `CLAUDE_CODE_PLUGIN_DIRS` entry. |
| No sound | Ask the person to run `/adventure-sound test` and read its reply. `/adventure-sound on` if it's off. |
| No quest in the pane | Use your task tool once. If a quest file is set, check it with `/adventure-quest`. |
| Plain text instead of pixel art | The surface is a terminal. Suggest the desktop app. |

## Commands reference

| Command | Effect |
|---|---|
| `/adventure` | Open the pane. |
| `/adventure-hero [id]` | `adventurer`, `explorer`, `knight`, `farmer`, `king`, `mage`, `cowboy`. Without an id, show the current one. |
| `/adventure-preview <prestige 0-50> <evolution 0-4> [id]` | Show a look for 30 seconds. No arguments ends it. |
| `/adventure-sound on \| off \| test [name]` | Sound effects. |
| `/adventure-quest [path \| reset]` | Show, set or reset the quest file. |
