# Adding a page tweak

A tweak changes what the game's own page draws, in regular mode. It runs inside the game's website
(one script, injected by main), so it can reach the game's code and DOM, and nothing else.
How the runtime works: [page-tweaks.md](../page-tweaks.md).

**Never:** send a game message or call the game's methods that act, other than one message for one
click of the player ([AGENTS.md](../../AGENTS.md), "Rules"; the friend invite button is one), or
import anything from `main/` or `renderer/`. The page has `src/page/` and `@shared/` types, nothing else.

## Files, in order

1. `src/features/<name>/page/<Name>Controller.ts`: a `BaseController` subclass with
   `readonly name` and `init()`. Constructor takes what it needs from `src/page/`
   (`PageSettings`, `DomObserver`, `GameSceneHook`, `GameStateHook`). Copy
   `src/features/spellEffects/page/SpellEffectsController.ts` (a hook on the scene) or
   `src/features/minimizeWindows/page/` (DOM work with styles).
2. `src/features/<name>/page/index.ts`: exports the controller and anything main needs.
3. `src/page/main.ts`: import it from `@features/<name>/page` and add one `new …Controller(…)` to
   the list given to `registry.loadAll`. A tweak that throws is logged and left out; the others run.
4. A setting that turns it on or off or tunes it: [adding-a-setting.md](adding-a-setting.md).
   The page reads it from `PageSettings.current`; main sends changes in on its own.
5. The feature's `README.md` ([features.md](../features.md)).

## Rules the code follows

- Nothing is found by the game's names (they change with every deploy): by shape, through the
  hooks in `src/page/game/`.
- Scan → enhance once → sync. Guard every write to the DOM so an observer can't loop.
- Style with `addStyles` (one `<style>` the page owns), not inline on every update.
- A failure to find the game's code is logged once (`Logger.warn`) and the tweak does nothing.

## Test and check

- Tests in `tests/features/<name>/page/`, with a fake scene or DOM (see
  `tests/features/spellEffects/page/SpellEffectsController.test.ts`). Pure helpers get their own.
- A tweak's look or behaviour is checked in the app: `pnpm run:headless`, then
  `pnpm page eval --port 9333 '<expression>'` on a signed-out game page, which still runs the
  tweaks ([running-the-app.md](running-the-app.md)). What needs the signed-in game, say you couldn't
  check.
