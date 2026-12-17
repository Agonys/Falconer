# Insight

Insight's pages show every character at once, in both modes (step H).

## Overview

Per character: XP, profit, waste and balance per hour and in total, capacity, damage and healing
by spell, rune, weapon or ammo (with the game's pictures from the [library](library.md)), and the
party's kills (`screens/insight/overview/`).

- **Party header:** hunt time, then the sums of profit (green) and waste (red) of our characters
  in it, from their own tallies; kills at the far right, one row per species (64 px picture, name,
  count), wrapping.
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
