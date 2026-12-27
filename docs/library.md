# The library: the game's pictures

Items, outfits (monsters and players) and spell icons, as the game draws them, for our own
screens. Built on the player's machine from the files the game page itself loads, and kept in
`<userData>/library/`. **Nothing from the game is in the repo or the installer** (the repo is
public); the tests use files made for them.

## Where the game keeps them

| File                                              | What                                                                                                                                                                                                |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `huntera.com.br/things/1332/catalog-content.json` | The list of everything below. `1332` is fixed in the game's code and changes with its updates.                                                                                                      |
| `appearances-<hash>.dat`                          | Every item, outfit, effect and missile (protobuf, the public `appearances.proto` of the Tibia 12+ format): which sprites draw each frame, direction and colour layer, and items' names. About 4 MB. |
| `sprites-<hash>.bmp.lzma`                         | 4,171 sheets of 384×384 pixels, in tiles of 32×32, 32×64, 64×32 or 64×64. Each is LZMA-packed BMP behind a small header. 8–150 KB each.                                                             |
| `huntera.com.br/assets/ui/<name>.png`             | Interface pictures, as they are (`prey-wildcard`: `falconer-icon://ui/prey-wildcard`).                                                                                                              |
| `huntera.com.br/assets/spells/<spellId>.gif`      | The game's spell icons, named by the same spell ids our messages have (`front-sweep`).                                                                                                              |

The ids line up with the messages: an `itemId` (loot, runes, potions) is its appearance id; a
creature's `outfitId` and `outfitColors` (head, body, legs, feet) are an outfit's.

## How it works (`src/main/library/`, `src/core/library/`)

- **Only what's shown.** A picture asked for loads the catalog (once per run, the kept copy when
  offline), the appearances (once), and the one sheet it's on. Everything downloaded is kept.
- **What the game pages download, the library keeps too** (`collectPageFiles`): through the
  debugger already attached to each game page, the bodies of its sheet, data and spell icon
  downloads are saved as they finish. Read only, after the page has its copy.
- **Named by content.** Sheets and the data file have their hash in their name, so a kept copy is
  never stale and a game update brings new names. Rendered pictures are kept per appearances
  file, so an update renders them again.
- **Animated where the game animates.** Items with phases (potions, fields) and outfits come as
  animated PNG (APNG: full alpha, unlike a GIF's 256 colours and on-off see-through). Outfits
  face south and always walk, one cycle in 540 ms, as the game's own windows play them (its
  hunts, prey and bestiary pictures). Spell icons are the game's GIFs as they are; imbuements' are its PNGs (`assets/imbuements/<id>.png`,
  `imbuementIconUrl`).
- **Still where there are many.** `item/<id>?still=1` (`itemIconUrl(id, { isStill: true })`) is an
  item's first frame alone, kept beside the animated picture. The Character screen's satchel and
  backpack use it.
- **Outfits without margins.** The art sits anywhere in its 64×64 tile, so each outfit is cut to
  one box over all its frames' visible pixels and centred in a square: drawn at one size, they all
  look about alike, as in the game.
- **Fast.** Rendered pictures are kept on disk and the last 600 in memory, decoded sheets the
  last 48. A sheet decodes in 4–40 ms; a kept picture comes in 0 ms.

## A player's picture

`falconer-icon://character/<outfitId>?colors=…&addons=3&mount=387&mounted=1&walking=1`
(`characterIconUrl`, drawn by `core/library/drawCharacter.ts`): the Character screen's. A player
outfit's sprites have patterns x (direction), y (0 the body, 1 and 2 the addons, drawn over it) and
z (1: riding); frame group 0 is standing, 1 walking. The mount is an outfit of its own, drawn under
the rider, moved up and left by its `flags.shift`. The picture is cut to what's visible, not made
square: still and walking share one box, so "Walk" keeps its size and place; mounted has its own.
The window shows it at twice the game's pixels.

`&portrait=1` (`characterPortraitUrl`, the minimal tile's) is 88×88 like the game's header canvas:
standing, on foot, a square around the head (`core/library/framePortrait.ts`; 22 pixels for a
character one tile tall) scaled in whole pixels.

## Using it in the window

- `<img src={itemIconUrl(3161)}>`, `outfitIconUrl(130, colors)`, `spellIconUrl('front-sweep')`
  (`renderer/src/library/iconUrls.ts`): `falconer-icon://` URLs main serves. `GameIcon` shows
  our own icon while one loads or if the game has none.
- Item names: `itemNames.get(id)` (`library/itemNames.svelte.ts`), asked from main in batches
  and kept for the run; a tooltip's flavour text the same way (`itemDescriptions.get(id)`).

## Decoders

All small and our own, written from the formats' public descriptions:

- `lzma.ts`: LZMA1, from the LZMA SDK's specification.
- `spriteSheet.ts`: the sheet header (zero padding, 5 fixed bytes, a 7-bit varint), then a
  bottom-up BGRA BMP; magenta is see-through.
- `protobuf.ts` and `appearances.ts`: only the fields a picture needs.
- `outfitColors.ts`: the 133 outfit colours and the mask layer (yellow head, red body, green
  legs, blue feet), as the open-source clients do it.
