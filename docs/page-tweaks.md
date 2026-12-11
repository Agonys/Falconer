# Page tweaks (regular mode)

Changes we make inside a game view's page, carried over from Multiview one at a time
([module review](module-review.md)). They are a display aid only: they change what the page
draws, never what it sends.

## How they get into the page

- `src/page/main.ts` and the tweaks it starts (`src/features/*/page/`) are built into one
  self-contained script (an IIFE). Main imports it as a string (`virtual:page-script`, a plugin
  in `electron.vite.config.mts`), so a packaged app carries no extra file.
- `runPageTweaks` (`src/main/game/`) runs it in the game view on `dom-ready` of every page load
  of the site, with `webContents.executeJavaScript`. That is the page's own world, where the game's
  code can be reached through its chunks. The game view gets no preload and no IPC: main sends the
  settings in (`window.falconerPage.applySettings`), and the page sends back nothing but its
  console, which the log reads (`[falconer] tweaks: …` lines under `game view slot-N`).
- `Registry` starts each tweak (a `BaseController`); one that throws is logged and left out.

## Settings

`settings.json` in the data folder (`AppSettings`, `src/shared/settings/`), read through the
`JsonFileStore` and held by `Settings` (`src/main/settings/`). The Settings window
(`overlay/SettingsDialog.svelte`) reads them with `overlay:settings` and sends all of them back
with `overlay:save-settings` on every change. Main applies them to every game view at once, then
saves. The window is laid out as in Multiview: a side menu of pages, headed sections, and cards
of rows (`SettingRow`) with the setting on the left and its control on the right, a switch
(`ToggleSetting`) or buttons side by side (`ChoiceSetting`). Until C6 builds it from feature
manifests, its pages are written by hand; General and About come with C6.

## Finding game code

Chunk names and minified names change with every deploy of the game, so nothing is looked up by
name. The page's loaded chunks (`/chunk-HASH.js`, from `performance`) are imported again, which
loads nothing new, and their exports are checked by shape.

## The world scene

The map is a Phaser scene. Its class has `showSayById`, `queueMergedFloat` and
`showFloatingText`; its chunk may load only when a character enters the game, so the search
repeats every 2 s (every 10 s after about 10 minutes, with a warning). The game keeps no
reference to the instance: every method of the class is wrapped until the first call on a
running scene (one with its Phaser `game.loop`), which hands over `this` and puts them all back.
Phaser binds `update` when the scene starts, so wrapping it alone wouldn't work. The site's front
page already loads the class and calls its methods on a scene that isn't set up, so a call
without `game` hands nothing over. The tweaks' listeners run inside the game's own call, so the
hook catches and logs anything they throw. (`GameSceneHook`, `hookGameScene`.)

## Game state

The game's state service (Angular) holds the player's options, among much else. Its class has
`configureQuickSellItem` and `dispatch`, and every server message goes through `dispatch`, so
that method is wrapped for good and hands over `this` (`GameStateHook`, `hookGameState`). The
class is looked for for about a minute after a page loads: it is in the game page's first chunks,
and the other pages of the site don't have it.

## Lighting

Below ground and in caves the game covers the map with a dark layer and paints light onto it
(around the character, equipment, creatures, lit items, spell effects). The setting turns all of
it off with the game's own switch, not by skipping its methods:

- The scene reads `devVisualFeatures.lighting` on every frame. When it's false, it hides the
  dark layer and still drops the spell lights that ended. Skipping its lighting method instead
  would leave the last dark layer on screen and let spell lights pile up.
- `devVisualFeatures` is a frozen object the game only replaces in its developer mode. We give
  the scene a copy with `lighting: false`, and put the game's own object back when the setting is
  on again; both are kept per scene, so a new scene starts from what the game gave it.
- Off also saves work: the dark layer is redrawn on every frame a light changes.

## Frame rate

Each game view draws 60 times a second, even when small. Every frame costs CPU, GPU and memory.

- **The limit** is Phaser's own: `game.loop.setFPSLimit(n)`. "Game" puts back the limit the game
  had (remembered per loop), not 0, which would mean as often as the screen refreshes. Set again
  for a new scene, and only when it differs, because it restarts the loop.
- **The counter** counts the game's real frames by wrapping `loop.callback` (the game's step).
  Phaser's `actualFps` counts every screen refresh, also the ones its limit skips.

## Floating texts

Damage, healing and experience numbers, spell words and speech are drawn over the map. The game
creates them in `queueMergedFloat` → `showFloatingText` and `showSayById`, and fades them out with
tweens. These three methods are skipped (`GameSceneHook.skipMethods`):

- **When the setting is off.** Only the drawing: the chat and the game's own logs still get
  everything.
- **While the view draws no frames, and for a second after** (`FrameMonitor`, `isCatchingUp`). A
  hidden or covered view gets no animation frames, so the game stops too. The server's events
  keep coming, and when the view draws again the game creates a text for each of them at once:
  hundreds of them, and a jump of several hundred MB of memory. None of them would be seen
  anyway.

`showHitById` isn't skipped: it also plays the hit's effect.

## Spell effects

The game has its own option for this (Options → "Spell effects opacity", 30–100 % in steps of
10): it makes spell effects and missiles see-through, so the fight under them can be followed.
It's stored in the page's `localStorage`, so each slot keeps its own. Our setting sets it in every
game view through the game's own `setSpellEffectOpacity`, so the game's slider shows the same.

- **"Game"** (the default) leaves each view's own value alone. Going back to it keeps the last
  value we set, since that's what the game stored; each view's Options can change it again.
- Set again for a new game state, and only when it differs.
- The game doesn't send this to the server: it only changes what the page draws.
