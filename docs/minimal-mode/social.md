# The Social screen

The Social screen (minimal mode only, `screens/social/`): Friends, Ignored and Party cards under
one header with "Referrals" and "Join Discord". The data is `vip-list` (at login, and after every
`vip-add` and `vip-remove`), `vip-status` (one friend came or went) and `ignore-list`; the game calls
friends "VIP". `OwnConnections` pushes them as the `social` view (`stores/ownViews`). Nothing
is asked of the game: both lists come by themselves.

- **Layout:** from 880 px of pane the three side by side (Friends, Ignored, Party); from 560 px
  Friends beside Party over Ignored; under that one column, Friends, Party, Ignored. A card is as
  tall as its content, up to the pane's height, then its list scrolls. The screen is as wide as the
  pane, like the others.
- **Friends:** online first, then offline, each by name; a dot, the name, the class initials and
  the level, and "last seen" for who is offline. What the game leaves out (a level, a class, a
  last-seen time) isn't shown.
- **One message per click:** "Add" sends `vip-add` or `ignore-add` with what's typed (which also
  filters the list), right-click → "Remove" sends `vip-remove` or `ignore-remove`, and the button
  on an online friend's row sends `party-invite-name` (`core/social/createSocialMessage.ts`).
- **A refusal** is the server's `system-message`, shown on the card that was clicked. The lines
  known as refusals are in `core/social/isSocialRefusal.ts`, read from the game's translations;
  only "There is no character named …" is in the recordings. A line not listed there isn't shown.
- **Party:** each member's name, class initials and level, a crown on the leader
  (`party-update`, `main/game/social/toPartyCard.ts`). The leader has "Share hunt costs"
  (`party-costs-offer`; "Stop sharing costs", `party-costs-cancel`, while shared), and on each
  other member promote (`party-pass-leader`) and X (`party-kick`: a vote while the party hunts,
  hidden while one runs). A member has "Accept all leader proposals" / "Stop accepting all"
  (`party-follow-leader`). Both have "Leave party" (`party-leave`), which asks nothing first.
- **Shared costs:** what was spent divided equally, less the player's own, as the game counts it;
  it is what would be paid or received if settled now. While a proposal waits, the card says so.
- **Proposals and votes** to answer are notices (below), so they show on every screen.
- **Join Discord** is the invite the game's own Discord button opens, in the player's browser.
- **Referrals** opens a window over the pane (Close, Escape, a click outside). Unlike the rest of
  the screen it is an HTTP call, not a message: `GET /api/referrals`, asked each time the window
  opens, through the slot's page or, once closed, from main (`main/game/social/askReferrals.ts`). The
  answer is `rate`, `enabled`, `invitedTotal`, `coinsEarned` and `invited` (`name`, null without a
  character yet, and `atMs`), read from the game's code, not from a recording. The link isn't in
  it: the game builds `https://huntera.com.br/?r=<character name, spaces as _>`. The share shown
  is `rate` (10% today), not a number of ours.
