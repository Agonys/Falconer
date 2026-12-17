# Simple icons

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
