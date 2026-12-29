import type { ActionCatalog } from '@shared/views/ActionBar';

/** Which actions are of which kind; the kinds not given have none. */
export function createActionCatalog(fields: Partial<ActionCatalog> = {}): ActionCatalog {
  return {
    spellIds: [],
    attackSpellIds: [],
    areaSpellIds: [],
    targetAreaSpellIds: [],
    focusSpellIds: [],
    nearbySpellIds: [],
    healFriendSpellIds: [],
    massHealSpellIds: [],
    healingSpellIds: [],
    healthPotionIds: [],
    healingRuneIds: [],
    singleRuneIds: [],
    itemIds: {},
    actions: [],
    ...fields,
  };
}
