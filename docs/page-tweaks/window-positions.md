# Window positions

The game saves where some windows were left (chat, loot, character, friends…), in pixels from the
top left, on the server. About twenty have no saved spot (Party, Blessings, Quick sell, Hunt
report, Minimap, Report…) and open in the game's default place every time. `WindowPositions`
remembers those, and the inventory (`REMEMBERED_WINDOWS`, by class), as Multiview did:

- **The game's own saving is left alone**, except for the inventory: its pixels from the top left
  put a spot near the right edge of a ¼ view in the middle of a full one. Ours places it after the
  game does, so ours wins; the game's stays on the server.
- **Pixels from the nearer edge of the map**, per axis (`{edge: 'start' | 'end', offsetPx}`), so
  a window against the right edge or under the top bar stays there at any size: going from ¼ to
  full (the page's zoom changes too), resizing the app window. It's kept on the page.
- **Saved at the end of a drag on the header**, read after the game's last move; nothing is sent
  to the game.
- **Placed a few times after opening and after the view changes size** (0–600 ms): the game may
  still move a window next to its button, or back to its saved pixels once the map's canvas
  resizes. Picking the window up stops the rest.
- **Shared by every game view**: `window-spots.json` in the data folder, sent to every view when
  one saves. Not on the game's phone layout (≤ 480 px).
- **Settings → Game views → Remember window positions** turns it off; the spots stay.

The windows the game saves itself still go back to its pixels from the top left at another size.
