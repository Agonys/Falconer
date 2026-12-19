# Insight

Insight's pages show every character at once, in both modes (step H).

## Overview

Per character: XP, profit, waste and balance per hour and in total, capacity, damage and healing
by spell, rune, weapon or ammo (with the game's pictures from the [library](library.md)), and the
party's kills (`screens/insight/overview/`).

- **Party panel** (parties only; a character alone is just its card): tiles for hunt time (with
  its start time), balance, XP, profit and waste, each total with its rate per hour. Money is
  our characters' only; each counts since its own moment, so the party's rate is the sum of their
  rates. XP is the whole party's, over the tally that counted longest.
- **Damage share:** one bar over every member, strangers too, from the party list's `damage`
  counters, ordered by member id so segments keep their place and colour.
- **Kills** (beside them): total and per hour, then a row per species (picture, name, rate, share
  as a bar, count), scrolling when long. Rates are over the longest tally, so they jump with the
  bestiary counts (below).
- **Layout** (`overviewLayout.ts`): cards stay about 420 px or wider; columns follow the number
  of our characters, so four are 2×2 or 4×1, never 3+1.
- **Card:** HP and mana side by side, stamina (with "×1.5" under the Twitch boost) and capacity,
  then the level bar, then rates and damage or healing by source.
- **Session left** (hourglass by the Watch button): `player-stats.huntSessionRemainingMs` (a
  number of ms, as the game's own code checks it; null in the city; the catalog shows a string
  only because the recorder redacts keys containing "n") plus the time the message
  came, kept as `SessionState.huntSessionEndsAt`. The game sends a number to free accounts while they hunt and null to premium ones
  (its tooltip: "Free hunt session: … left"; "premium hunts have no session limit"). The tooltip
  says free or premium from `prey-state.premium`, which comes right after `welcome` (kept as
  `SessionState.isPremium`; only free accounts were in the recordings, so `true` is unseen). Only our own characters have it, not strangers in the party.

## Kills per party

From `bestiary-progress`, not from creatures seen dying: each character's message gives its
absolute bestiary counts (the first after `welcome` lists every species, later ones only what
changed). What a count rose by during the hunt is that many kills.

A party's kill raises every member's count, so ours in one party each count the same kills: the
party's are the most any of ours counted per species, never the sum. A repeated message or two
connections of one character add nothing, the counts being absolute. In the recordings, after the
first minutes the server sends each connection its counts only every minute or two, in one jump,
so the four drift apart between updates and agree again after; the most recent is the highest.
Each species' picture is the outfit `creature-appear` showed for that name.
