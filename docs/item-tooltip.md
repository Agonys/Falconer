# The item tooltip

The design the user approved (FAL-91), as `src/renderer/src/components/itemTooltip/` draws it. One
card serves every item: carried, stored, a hunt's loot, the drop history and the guild's altars. What
can be known of an item: [item-tooltip-fields.md](item-tooltip-fields.md).

## Look

A 288 px card on `surface-raised` with a `line-strong` border, 12 px, tabular figures. No rarity
colour in it (the hovered icon keeps its rarity border), no classification. Sections are divided
by a hairline; one with nothing to say is absent.

## Top to bottom

1. **Header:** the icon at 40 px with a stack's count (`×34`) on its corner; the name, then `T1` in
   forge cyan for a tiered item; badges under it: what it is (`Bow`, `Legs`, `Ring`…) and, for a
   weapon, `Two-handed` or `One-handed`; creature product (tan), imbuement material (green). Top
   right: `↑ Better` or `↓ Worse` than what is worn, faded when the character can't wear it.
2. **Numbers:** Attack, Range, Defense, Armor, Speed. Element damage stands beside Attack in its
   element's colour, with an icon.
3. **Bonuses:** skills, magic level, regeneration as multipliers (`×2.5`; ×1 is left out),
   protections, critical, leech. Gains green, losses red.
4. **Tier effects**, behind a forge cyan rail: `Tier 1 bonus`.
5. **Imbuement slots:** dot, name, time left (`19 h 42 m`); a hollow dot for `Empty slot`.
6. **Duration and charges**, with a thin bar only where the full amount is known, orange from a
   third down. Then `Bound to your character` and a loot's `Up to 5 a drop`.
7. **Requirements:** `Requires Level 200 ✕ · Paladin`; only the unmet part is red.
8. **Footer:** NPC over Auction, the higher figure in gold (both when equal, and a price on its
   own); the stack's weight at the right. A missing price has no row.
9. **Caution**, red, for the worn-out and discharged items.
10. **Flavour text**, italic.

## Where the data comes from

- Name, numbers, slot, tier, imbuements, charges, duration, bound: the item's own message, or the
  Cyclopedia for one in a list.
- Requirements: `item-requirements`. Prices: `item-values`. Materials: `imbuement-materials`,
  `market-items`.
- Flavour text: the library's appearances file, on the player's machine.
- In the game's code, so worked out or written here: the better or worse comparison
  (`compareWithWorn.ts`), tier effects (`describeTierEffects.ts`), the caution notes
  (`findCaution.ts`).
- A duration runs down only while worn on a hunt. The game counts it down itself from the last
  value sent, and so do we (`core/session/rebaseDurations.ts`, `describeGauges.ts`).

Prices not told with the item come from the window's copy of `item-values`, filled in by
`ItemTooltip.svelte` for every list; main pushes it on each such message
(`game-views:item-values`).

Nothing is asked of the game for a tooltip.

## Not shown

| Missing                                   | Why                                                       |
| ----------------------------------------- | --------------------------------------------------------- |
| Weapon proficiency                        | its level needs a table per item from the game's code     |
| Potion and rune effects, ammunition level | written in the game's code                                |
| Addon and mount material                  | lists in the game's code                                  |
| Boss access notes, the special bag        | written in the game's code                                |
| Perfect shot                              | never seen in a message                                   |
| Tier, imbuements, time left in lists      | a hunt's loot and a drop are a kind, not a carried item   |
| Better or worse, unmet in lists           | away from the Character screen there is nobody to compare |

## When it shows

While the pointer is on the item, or the keyboard's focus (`:focus-visible`): a focus that comes
back by itself, after a click and another window or an item's menu, shows nothing. Never two at
once (`claimTooltip.ts`), and losing the window's focus puts it away. The skill dock's slot
tooltip follows the same rules.
