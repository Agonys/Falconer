# The daily reward and training

## The daily reward

After the server's daily reset (4 AM CEST) the game offers a training weapon: `daily-reward-offer`
(`choices`: `itemId`, `name`, `recommended`) comes right after `welcome` on **every** entry until
it is claimed (recorded 2026-12-24: the offer reached the page, then came again on our own socket
for the same unclaimed character; none for one already claimed). So nothing has to be kept across a
switch of mode or a reconnect.

While a slot's socket has an offer, its pane shows the popup over any screen
(`shell/panes/DailyRewardDialog.svelte`): a tile per choice, the recommended ones "your vocation".
"Claim reward" sends one `claim-daily-reward` (`itemId`), only for an offered choice, and no other
for 5 s unless the game answers (`CLAIM_WAIT_MS`); `daily-reward-claimed` closes it, wherever it
was claimed. "Maybe later", the cross, Escape and a click outside put it off until minimal mode is opened again (or
Reconnect). Until then a "Daily reward pending" button has its own row at the top of the pane, over
every screen (`shell/panes/DailyRewardButton.svelte`): it reopens the popup and sends nothing. The
offer is forgotten when the socket closes. Not seen: what the game answers to a
claim it refuses.

The notification ("Daily reward", Settings → Notifications) comes from either mode's socket, once
a day for each character per run of the app (`main/notifications/DailyRewardNotices.ts`), since the
offer repeats on every entry. Its body ends with the time it was raised. Off by default; installs
from before that keep it on unless turned off (`SETTINGS_MIGRATIONS` for a settings.json,
`stores/writeFirstSettings` for a player who had none: workspace.json shows the app ran before).

## Training

A training weapon (`usable`, `trains` in the inventory messages; no equipment slot) is used by a
left click on it in the backpack or satchel (not with the depot open, where the click stores it),
or from
its menu on the Character screen: "Use: train <skill>", the game's Training tab's "Use exercise
weapon". It is one `equip-item` from the backpack or satchel (recorded: `training-update` follows
within 0.3 s; the server walks the character to the dummy, no `walk` is sent). Offered only in town
(`core/training/isInTown`), as the game's Training tab is, so it never ends a hunt, and not with the
depot open, where `equip-item` stores the item. While training, the menu says it replaces it. The
game shows no warning about the party, and neither do we.

While a slot's socket is in the game and training, a row at the top of its pane, over every screen
(`shell/panes/TrainingPanel.svelte`), has the skill, a bar, "17% · next in ~2h 58m" and "Cancel"
(one `leave-training`; disabled for 5 s). It follows `training-update` (`active`, `skill`, `etaMs`),
which also comes on entry, so training started in the game's page shows too. The percent is
`player-stats`' `skillProgress` over `skillProgressNeeded` (`magicProgress` for magic level), rounded
down. Online training (without a weapon) and the offline skill aren't offered; started in the page,
online training shows in the same panel. Not checked in the game yet.
