# Back and Forward

The mouse's side buttons step through what the focused character looked at: screens, and the pages
inside them (a hunt's details and Analysis, the Bosses page and a boss,
Bestiary or Bosstiary and a monster), jumps by link included (`src/renderer/src/navigation/`).

- The history is per character, for this run, and starts over when the character switches to
  minimal mode. Every change of place is recorded as it happens, so a new link needs nothing.
- A step sends at most what a click to that page does: one message, or none. It never repeats or
  undoes an action.
- With the depot or Dispatch open, Back closes it and goes nowhere. Popups are no step, but the [imbuement shrine](imbuement-shrine.md) is.
- A new screen with pages of its own needs them in `readScreenLocation` and `showScreenLocation`.
