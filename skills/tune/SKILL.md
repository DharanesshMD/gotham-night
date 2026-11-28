---
name: tune
description: Adjust the gotham-night theme for the Claude desktop app — how often Batman swings, the grapple cable, bat flocks, searchlight beams and beacon, the colors, the narrow-window layout, the sounds and the music setting. Use this whenever the user wants to change, tweak, fix or ask about how the Gotham / Batman / night-city theme looks, moves or sounds, even if they don't name the skill or the file.
---

# Tune gotham-night

gotham-night is a mod. Code in `hooks/register.tsx` paints the app: the colors, the
night-city backdrop, the swings, the bats and the sound. This skill is the guide for
changing that code safely.

## Where things are

The plugin root is the folder that holds `.claude-plugin/plugin.json`, two levels above
this skill's folder (normally `~/.claude/mods/gotham-night`). Paths below are relative
to it.

| The user wants to change | Edit in `hooks/register.tsx` |
| --- | --- |
| How often Batman swings, how long a swing lasts | `swings()`: `cycle` (seconds for both sides to take a turn), `swing` (seconds per swing) |
| Where the swings hang from, and how far they swing | `swings()`: `rigs[].anchor`, `from`, `to` (degrees) |
| The grapple cable and launcher | `CABLE`, `LAUNCHER`, `L` (cable length) |
| Bat flocks | `flocks(5)` (how many flocks), and inside `flocks()`: `cycle`, `cross`, `y`, `size` |
| Searchlight beams | the `.beam` / `.beam2` CSS and the two `<polygon>`s under `<!-- searchlights -->` |
| Beacon glow | the `<g class="right beacon">` block |
| Clouds, skyline, lit windows | the `<!-- cloud deck -->`, `<!-- skyline -->` and `<!-- lit windows -->` blocks |
| Layout when the window is narrow or halved | the `@media (max-aspect-ratio …)` rules |
| App colors | `makeColors({ roles, dark.gray.anchors })` at the top |
| Message bubbles, headings, tool rows | `LOOK.style` |
| Glass blur over the scene | `LOOK.backdrop.glass` |
| Rain and hum, the "done" chime | `LOOK.sound` |
| Music file and volume | the user changes these in the plugin's settings (`userConfig` in `plugin.json`); only edit the code if they want new behavior |

Before an edit that touches layout, timing or colors, read
`references/scene.md`. It explains the coordinate system, how the swings avoid
overlapping, the narrow-window bands and the color rules.

## Rules

- **Never edit `hooks/beacon-bat.ts` or `hooks/swinging-batman.ts`.** They are the
  user's own artwork. Position, scale or wrap them from `register.tsx` only.
- The scene must stay pure vector: no `<image>`, no `data:` URLs, no external links.
  It has to stay under 131,072 characters.
- Keep the two swing sides from overlapping. See "Swings" in the reference.
- `only: 'dark'` and `overrideColorScheme: 'dark'` stay as they are. The theme is
  dark-only by design.
- Make the smallest change that does what the user asked. Keep the existing
  comments accurate when you change what they describe.

## Workflow

1. Find the knob in the table above. Read the code around it.
2. Make the edit.
3. Run `scripts/check.sh` from this skill's folder. It type-checks the mod, validates
   the plugin, builds the scene, and reports its size and any `data:` URL. Fix
   anything it reports before going on.
4. For a visual change, render the part you changed and look at it. See "Checking a
   change visually" in the reference.
5. Tell the user what changed, then tell them to run `/reload-plugins` (or quit and
   reopen the app) to see it. Edits don't show up in a session that's already open
   until it reloads.
