# Resizable market

## What the player gets

Settings → Game views → Resizable market (`marketWindow/page/MarketResizeController.ts`, setting
`gameViews.resizableMarket`, on by default): the market (`section.trade-window`: Store, NPC,
Valuables, Auction, RMT) gets a grip in its bottom right corner. Multiview only made it bigger
(1480 × 900); here it's dragged to any size.

- **The grip is the game's own** (`resize-handle grip-bottom-right`, as on Chat): same look and
  cursor. Not on the game's phone layout (≤ 640 px wide or ≤ 480 px high), which fills the screen.
- **The top left stays put:** the game centres the market with a transform until it's dragged, so
  a resize first places it where it is, as the game does when a drag starts.
- **Sizes in the page's pixels** (`currentCSSZoom` divides out the game's `--ui-zoom`), at least
  640 × 400, never past the screen's right or bottom edge; `max-height: 96vh` when ours.
- **Kept per game view** in the page's `localStorage` (`falconer:market-size`), saved at the end of
  a drag; double-clicking the grip forgets it and gives the game's size back. Off: the game's size.
- Nothing is sent to the game.

## Where the code is

`src/features/marketWindow/page/` (the game page's side):

- `page/MarketResizeController.ts`: Store, NPC, Valuables, Auction and RMT in one window.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `MarketResizeController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/Logger`
- `@page/PageSettings`
- `@page/dom/DomObserver`
- `@page/dom/addStyles`
