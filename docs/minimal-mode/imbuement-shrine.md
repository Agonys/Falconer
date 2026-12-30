# The imbuement shrine

A window of ours over the Character screen (`screens/character/imbuing/`, FAL-151), in the place of
the game's shrine. It opens from "Imbue" on the Imbuements window, a click on an empty slot there,
and "Imbue" in the menu of a worn or carried item with imbuement slots (on its first free slot).
Items: worn, backpack and satchel.

**In the city only**, as in the game, whose page refuses it elsewhere; the server answers nothing
there. Outside it the window says so and nothing is sent.

**Three messages, each only by a click** (`core/imbuing/createImbuementMessage`, which checks the
item is still at its place): `imbuement-open` (opening the window, or coming back to it),
`imbuement-apply { ref, slot, imbuementId, protect, useGoldTokens, durationMultiplier }` and
`imbuement-clear { ref, slot }`. Both of the last ask first, with Cancel focused. "Add hours" is
the same `imbuement-apply` on the filled slot with the imbuement it holds.

**The question before applying** (`ImbuingSummary`, FAL-183) is shown, not written: the item, the
imbuement going into it and its hours (`+20h` when adding), then Gold, Materials or Tokens (cells
with their counts, names on hover) and Success chance, with a warning under 100%. Removing asks in
words.

- **The steps:** the items and their slots; a slot's imbuements, by tier; the chosen one's bill
  (20, 40 or 60 hours, Materials or Tokens, Protection, success chance, price, and why the button
  is off). A filled slot shows what it holds, with "Add hours" and "Remove".
- **The bill** is the offer times the duration (price, protection, materials and gold tokens), as
  the game's page counts it. "Add hours" offers only what fits under the most a slot holds.
- **A material's row** has a green border when enough is owned, a red one when not (FAL-182).
- **What's owned** is `imbuement-shrine`'s `available` (the depot included), moved by what the
  character carries changes while the window is open (`countOwned`). The depot changing alone
  shows with the next shrine message.
- **A material** (click or right click): "Market" opens the Market on it (the gold token: "NPC &
  Valuables"); "Cyclopedia" is disabled. Buying there isn't part of this.
- **The window is a step of Back and Forward:** Back from the Market brings it with the same item,
  slot, imbuement, duration, payment and protection, and asks `imbuement-open` again.
- The answer is `imbuement-shrine` and `imbuement-result` (`state.imbuing`, the `imbuing` view).
  With none in 10 s (`IMBUING_WAIT_MS`) the window stops waiting and offers "Try again". Nothing is
  sent again by itself.
