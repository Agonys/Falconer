# The Market screen

Minimal mode only (`screens/market/`). The two traders can be traded with (FAL-155); in the auction
house offers can be accepted and created (FAL-166), but not cancelled. Two tabs in
the screen's title row: "NPC & Valuables" (the game's two traders, each in a card of its own, as
they take different currencies) and Auction. Right of them: on Auction, your listings running out
of the limit (once the game said), and your gold.
Inside Auction, [Offers | My listings | History] sits on the line over the content
(`ListingBar`), with the picked item's name on Offers. The game's Store and RMT aren't here.
Reading works in a hunt too.

**Trading with the traders.** A click on a row docks a panel at the bottom of its card
(`TradePanel`): amount (− + Max), total with every currency asked, Confirm and Cancel. As on the
game's page, a purchase starts at 1 and a sale at all that is carried; Max is what the gold or
tokens (and every extra item) pay for, or what the backpack may sell (`findMaxTraded`). Outside
the city Confirm is dead. Confirm sends one message and closes the panel
(`core/market/createTradeMessage`): `shop-buy`, `shop-sell` or `valuables-buy`, each
`{ itemId, amount }`. The first two are in the recordings and the game's script, `valuables-buy`
only in the script. Nothing else sends them. The NPC shop buys from the backpack only (never
locked, bound, imbued or tiered copies); Valuables only sells to the player. The server's answer
line (`system-message`), a refusal included, isn't shown yet: gold and counts are what change.

**Where it was left** is kept per character in `workspace.json` (`marketSpots`): both tabs, the
traders' Buy/Sell and the picked item (Huntera Coins until one is). Search, filters and sort last only while the app runs.

**Favorites** (FAL-166): the star beside the picked item's name keeps the item, all its tiers, or
Huntera Coins in `workspace.json` (`marketFavorites`, by character id). Nothing is sent, and the
list is apart from the one the game's own window keeps.

**Offers** (`AuctionTab`). Left: search, category, "All | Owned | Favorites" and, apart from it, "Buy
offers | Sell offers" (both apply; the chosen one clicked again is off), sort by name or level,
one line per item and tier, under category headings while every category is listed. Right: the
item with its tooltip's numbers as badges in a row or two (`describeCompactStats`; one row in a
short pane, "+n" for those left out), then its buy offers and sell offers, side by side or stacked. A click on someone else's
offer docks a panel at the bottom of its column, "+ Buy order" and "+ Sell" a form for a new one.
**Creating an offer** (FAL-166): "Create offer" sends one `market-create-offer`
(`core/market/createOfferMessage`: `tier` only above 0, `anonymous` only when true) and closes the
form. It is dead outside the city and for what the game wouldn't list (`isOfferAllowed`). The
server's answer (`market-result`) is said over the offers; the lists and counts follow by
themselves. Cancelling an offer isn't built.

**Accepting offers** (FAL-166), as the game does it: the offers of one side are served best price
first, and one confirmation may take several. A click on any row starts the amount at 1 (the
player's rule; the game fills in every offer down to the row), and the rows the amount takes from,
best first, are the lit ones. "Max" is the clicked offer's quantity, or less where the gold or
what is owned stops short of it (`findListingMax`, FAL-184); − + and typing may still go on over
further offers.
"Confirm buy/sell" sends one `market-accept-offer` (`core/market/createAcceptMessage`): the
worst priced offer taken and the amount over all of them. A purchase needs gold for every piece at
that worst price; the difference comes back at once. It is dead outside the city. That the server
fills the better offers first was read in the game's page, not yet seen in a recording.

**The answer to a buy or sale** (FAL-167): the `market-result` of an accept, done or refused, is a
card at the top center of the character's pane, whatever screen is open there, with the server's
line (`shell/notices/MarketNotices`, `stores/marketNotices`). At most 3, gone after 6 s or on a
click. It is not one of the
[in-app notifications](../hunt-return-notifications.md#in-app-notifications): no switch in
Settings. A new offer's answer stays over the offers. NPC trades raise nothing.

**It loads by itself** (FAL-150, the player's exception to "one click, one message", for these
reads only; each message is built by `core/market/createMarketMessage`). While the screen is open
and the character is in the game, it asks for what the shown tab lacks
(`screens/market/listMissingMarketActions`), however it got there: the rail, app start, Back and
Forward, reconnect, another character, a tab. A spinner waits for the answer (`MarketLoading`).

- "NPC & Valuables": `shop-open` and `valuables-open`.
- Offers: `market-open` (the list), then, once it is here, `market-browse` for the picked item if
  the offers kept aren't its own. The game's page sends the two in the same order.
- "My listings" and "History": `market-my-offers`, `market-my-history`.

`stores/marketRequests` keeps what is on its way, so nothing is asked twice: no timer or redraw
sends again. An answer, or the connection leaving the game, forgets it. With none in 10 s
(`ANSWER_WAIT_MS`) the spinner gives way to "Try again".

A click still asks anew, also for what is here already:

- the rail's click that opens the screen and a click on a tab: what that tab shows
  (`marketPages.load`); "Auction" clicked while on Offers: `market-open`, the list anew;
- "Refresh" in the Valuables card: `valuables-open`;
- an item, a tier of it or Huntera Coins: `market-browse` (`itemId` null: the coins). A browse
  carries no tier: the answer holds every tier's offers, each with its `tier` (absent: none).
- `market-close` is never sent: leaving the tab is a click that asks for something else.

**What is drawn.** `state.market` (`core/market/Market`, `handlers/market.ts`), told as three
views: `market` (offers, history, coins, gold), `marketCatalog` (the 1,200-odd items of
`market-items`, told again only when they change) and `traders` (both traders' lists, and how
many of each item the backpack may sell: not locked, bound, imbued or tiered).

**Rules the game's page has built in**, copied since no message says them:

- the categories' names, and the item whose picture stands for each
  (`screens/market/marketCategories.ts`);
- a tier row per tier up to 2, 3, 4 or 10 for classification 1 to 4, on weapons, armours,
  helmets and legs (`findMaxTier`);
- a tier nobody trades and the character has none of is dimmed; 300 items are listed at once; a
  search looks in every category; sorting by level is within a category (`listAuctionRows`);
- the traders' categories and the shop's order, by category then price (`listTraderRows`; a
  potion is told by its name);
- a new offer: at most 999,999,999 gold a piece and 10,000 items (10 without premium, which also
  can't list coins); a buy order's gold must cover the fee; none may cross another's offer
  (`tradeRules`). The fee itself comes in `market-enter` (`feePercent`, `feeMinimum`).
