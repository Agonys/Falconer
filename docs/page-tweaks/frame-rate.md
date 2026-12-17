# Frame rate

Each game view draws 60 times a second, even when small. Every frame costs CPU, GPU and memory.

- **The limit** is Phaser's own: `game.loop.setFPSLimit(n)`. "Game" puts back the limit the game
  had (remembered per loop), not 0, which would mean as often as the screen refreshes. Set again
  for a new scene, and only when it differs, because it restarts the loop.
- **The counter** counts the game's real frames by wrapping `loop.callback` (the game's step).
  Phaser's `actualFps` counts every screen refresh, also the ones its limit skips.
- **In the tiles the counter is drawn 3 times bigger** (`transform: scale(3)` from its corner).
  There the page is zoomed out to 0.5, which would leave it at half size. The page can't tell
  that zoom from its own screen scale, so main sends it (`falconerPage.applyZoom`, on every load
  and on every change), and anything zoomed out below 1 counts.
