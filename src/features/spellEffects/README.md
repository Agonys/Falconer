# Spell effects

## What the player gets

The game has its own option (Options → "Spell effects opacity"), but it only goes from 30 to 100 %
in steps of 10, kept per slot in the page's `localStorage`. Ours goes from 0 to 100 % by 1 and
applies to every game view.

- The scene draws each new spell effect and missile with its `spellEffectAlpha`. On every scene,
  that property becomes an accessor that reads our setting; what the game writes to it (its
  option, at start and on every change) is kept but unused. The game's own option therefore has
  no effect while the tweak runs.
- Effects already on the map keep their alpha: they last well under a second. The game's own
  option also sets those when it changes, briefly with its value.
- 0 % hides them. Nothing is sent to the server: it only changes what the page draws.

## Where the code is

`src/features/spellEffects/page/` (the game page's side):

- `page/SpellEffectsController.ts`: How see-through spell effects and missiles are, 0–100 %.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `SpellEffectsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/Logger`
- `@page/PageSettings`
- `@page/game/GameScene`
- `@page/game/GameSceneHook`
