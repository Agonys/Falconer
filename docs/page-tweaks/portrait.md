# Portrait

The top bar's tile shows the character as the game draws it in its header (`#header-portrait
canvas`, 88×88, transparent), in place of the vocation's letters (`portrait/page/`).

- **Read with `toDataURL`**, a PNG of about 2 kB. The game draws it once and again only when the
  outfit or its colours change, which is done in character details (`section.outfit-window`).
- **When it's read:** canvas pixels don't show in the DOM, so a MutationObserver can't see a new
  drawing. The canvas is in the page before the game draws in it, so once it's there it's read
  every 0.5 s until it holds a drawing (at most 5 min): that's the portrait once the game is
  loaded. After that, read when character details closes (its `hidden` comes back) and on any
  click inside it, each time at 0.3, 1.5 and 4 s, as the game may draw a moment later. Only a
  portrait that changed, and not a blank canvas, is sent.
- Another name in the header (back through the character list on the same canvas) reads it again
  at 0.3, 1.5 and 4 s.
- The window keeps it per slot, through leaving and coming back; another character entering drops
  it until their own comes, with the letters meanwhile.
- Read only: nothing is sent to the game.
