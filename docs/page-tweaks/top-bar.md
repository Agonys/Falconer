# Top bar

Settings → Top bar shows or hides, in every game view: the logo, Huntera Coins, Store, NPC Shop,
Auction, Discord, Twitch, Float, Invite, Ranking and Players online. Defaults as in Multiview
(the logo, the coins, Discord and Float hidden), except Twitch, shown.

- **Hiding:** one class per item on `<html>` (`falconer-hide-<id>`) and a `display: none` rule by
  selector (`topBarSelectors.ts`): whatever the game renders follows.
- **NPC Shop and Auction:** copies of the game's Store button, put after it (without its glow,
  the picture's hue turned). A click calls the game's own `selectTradeTab('npc' | 'auction')`,
  which sends one message only when that tab isn't loaded yet. Multiview clicked the Store first
  and switched the tab after, two messages for one click: not allowed here.
- **The game's state** (`src/page/game/GameStateHook.ts`): its class is found by its methods
  (`dispatch`, `configureQuickSellItem`, `selectTradeTab`), and its `dispatch`, run for every
  server message, gives the live instance. The two buttons stay hidden until it is found.
