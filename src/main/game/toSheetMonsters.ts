import type { HuntMonster } from '@core/session/SessionState';
import type { SheetMonster } from '@shared/views/CharacterSheet';

/** A hunt's monsters with a bestiary entry, as the Character screen shows them. */
export function toSheetMonsters(monsters: HuntMonster[]): SheetMonster[] {
  return monsters.flatMap(({ bestiaryId, name, outfitId, outfitColors }) =>
    bestiaryId ? [{ id: bestiaryId, name, outfitId, outfitColors }] : [],
  );
}
