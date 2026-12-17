# Features

A feature is one folder under `src/features/`. It brings together everything one thing the
player sees needs, in both modes. Most features use only some of the parts.

```
src/features/sessionStats/
  feature.ts                   manifest
  core/SessionStatsCore.ts     state from messages (both modes)
  core/handlers/…              one file per message type it reads
  ui/SessionStatsView.svelte   its Insight page (every character)
  ui/SessionStatsTile.svelte   optional: the line on the character tile
```

```
src/features/lootPresets/
  feature.ts
  core/LootPresetsCore.ts      reads the current loot rules from messages
  actions.ts                   applyPreset: minimal → send `import-loot-config`,
                               regular → ask the page tweak
  ui/LootPresetsView.svelte
  page/LootPresetsTweak.ts     the regular-mode half: calls game.state.importLootConfig
```

## Manifest

```ts
export const lootPresets = defineFeature({
  id: 'loot-presets',
  label: 'Loot presets',
  rail: { group: 'insight', order: 40 }, // or 'game', or none (tile-only, background)
  // Insight: one page in place of the panes, the same in both modes, so no availability.
  // Game: availability: { minimal: 'screen', regular: 'hidden' } (or 'background').
  core: LootPresetsCore, // optional
  actions: lootPresetActions, // optional
  view: () => import('./ui/LootPresetsView.svelte'),
});
```

`availability` drives the rail's Game group (see `layout.md`): what's listed, and whether a
click opens a pane screen or nothing. Insight features have their own page instead, about every
character at once. One table, no `if (mode === …)` scattered through the UI.

## Core

- Runs in the main process, once per `GameSession`, the same in both modes.
- Registers handlers on the session's router: `defineHandler('loot-drop', …)` as in Light.
  Validates every field it reads.
- Keeps plain data and exposes `snapshot()`. The slot snapshot carries it under
  `features[id]`.
- No sending from a core, ever. Cores only read.

## Actions

An action is something the player asked for with one click. The window sends
`{ slot, feature, action, args }`. The main process checks the arguments and runs the action
for the slot's mode:

```ts
export const lootPresetActions = defineActions({
  applyPreset: {
    validate: isPresetId,
    minimal: (session, presetId) => session.send('import-loot-config', toEntries(presetId)),
    regular: (page, presetId) => page.call('loot-presets/apply', presetId),
  },
});
```

- `minimal` gets the `GameSession` and sends exactly one message.
- `regular` gets a `PageBridge` and calls the feature's page tweak over IPC. The tweak calls the
  game's own method. If an action has no `regular`, the button isn't shown in regular mode.
- No action runs from a timer or a handler: the rule from Light, checked in review and by a
  unit test that calls every core's handlers with a spy session.

## Page tweaks (regular mode)

Multiview's controllers, reviewed one at a time (`planning/module-review.md`). They keep Multiview's
pattern (`BaseController`, scan → enhance once → sync, `domObserver`, guarded writes). A tweak
belongs to a feature folder (`page/`). `src/page/` is only the runtime they share. Tweaks no
longer report data to the app: the tap does that for every message. So Multiview's
`MultiviewFeed`, `CharacterReader` and the `lootDrops` page service are not needed.

## Settings

A feature can declare settings (`settings: [{ key, label, kind: 'toggle' | 'choice', default }]`).
The Settings window builds its pages from them, so a new setting is one entry, not four places
to edit, as in Multiview.

## Views must fit a quarter pane

Every `ui/` view is shown in a pane that can be a quarter of the window (~640×360 on 1440p).
Size it with container queries on the pane, never on the window (`layout.md`).
