# Simple icons

## What the player gets

Settings → Top bar → "Simple icons" swaps the pictures of the game's top-bar buttons for Lucide
line icons, as in Multiview:

- **CSS `content: url(…)` on the game's `<img class="nav-glyph-art">`**, scoped by a class on
  `<html>`: whatever the game renders follows, with no DOM write or observer.
- **By button id** (`#nav-character`…): stable, unlike the pictures' paths.
- Twitch and Discord get their logos from Simple Icons (CC0; Lucide has no brands), filled in
  the same gold. Twitch's picture is an inline `<svg>`, which `content` can't replace: for the
  brands the logo is the glyph box's background, with the game's picture hidden. Float keeps its
  own (already a line icon).
- The icons are in the code, not fetched. Their ISC licence is kept in a `/*! */` comment, so the
  page build minifies with legal comments kept (`electron.vite.config.mts`).

## Where the code is

`src/features/navIcons/page/` (the game page's side):

- `page/NavIconsController.ts`: The same gold as Multiview's buttons.
- `page/brandNavIcons.ts`: The game's nav button.
- `page/getNavIconsStyles.ts`: Simple Icons fill the whole 24×24 box; Lucide's lines leave a margin: this evens them out.
- `page/simpleNavIcons.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `NavIconsController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/PageSettings`
- `@page/dom/addStyles`
- `@shared/twitch/twitchLogo`
