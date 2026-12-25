import type {
  ActionCatalog,
  ActionCondition,
  ActionRule,
  CatalogAction,
  PickedAction,
} from '@shared/views/ActionBar';

/** The game's suggestions for a newly picked action, written as our own rules. */
const HEALING_AT_MOST = 75;
const MAGIC_SHIELD_AT_MOST = 25;
const MANA_POTION_AT_MOST = 50;
const HEALING_RUNE_AT_MOST = 60;
const MASS_HEAL_AT_MOST = 60;
const HEAL_FRIEND_AT_MOST = 65;
/** Blood Rage and Sharpshooter wait for this much health; Protector for a low one. */
const FOCUS_HEALTH_AT_LEAST = 80;
const PROTECTOR_AT_MOST = 40;
const AREA_AT_LEAST = 2;
const NEARBY_AT_LEAST = 1;
/** In the area or nearby lists, but suggested with no condition at all. */
const UNCONDITIONED = ['challenge', 'chivalrous-challenge', 'divine-dazzle'];

function health(subject: 'player' | 'friend', operator: '<=' | '>=', value: number) {
  return { subject, attribute: 'health', operator, value, percent: true };
}

function enemies(value: number): ActionCondition {
  return { subject: 'area', attribute: 'targets', operator: '>=', value, percent: false };
}

function suggestForNearby(id: string): ActionCondition[] {
  if (id === 'magic-shield') return [health('player', '<=', MAGIC_SHIELD_AT_MOST)];

  const nearby = enemies(NEARBY_AT_LEAST);
  if (id === 'protector') return [health('player', '<=', PROTECTOR_AT_MOST), nearby];
  if (id === 'blood-rage' || id === 'sharpshooter') {
    return [health('player', '>=', FOCUS_HEALTH_AT_LEAST), nearby];
  }

  return [nearby];
}

function suggestConditions(action: CatalogAction, catalog: ActionCatalog): ActionCondition[] {
  const { id, kind } = action;
  if (kind === 'potion') {
    if (catalog.healthPotionIds.includes(id)) return [health('player', '<=', HEALING_AT_MOST)];

    const mana = { subject: 'player', attribute: 'mana', operator: '<=', percent: true };

    return [{ ...mana, value: MANA_POTION_AT_MOST }];
  }
  if (kind === 'rune') {
    if (catalog.healingRuneIds.includes(id)) {
      return [health('friend', '<=', HEALING_RUNE_AT_MOST)];
    }

    return catalog.singleRuneIds.includes(id) ? [] : [enemies(AREA_AT_LEAST)];
  }
  if (UNCONDITIONED.includes(id)) return [];
  if (catalog.nearbySpellIds.includes(id)) return suggestForNearby(id);
  if (catalog.areaSpellIds.includes(id)) return [enemies(AREA_AT_LEAST)];
  if (catalog.massHealSpellIds.includes(id)) return [health('friend', '<=', MASS_HEAL_AT_MOST)];
  if (catalog.healFriendSpellIds.includes(id)) {
    return [health('friend', '<=', HEAL_FRIEND_AT_MOST)];
  }

  return catalog.healingSpellIds.includes(id) ? [health('player', '<=', HEALING_AT_MOST)] : [];
}

/** What the slot is to hold once saved, from a rule or a draft of one. */
export function toPickedAction(rule: ActionRule): PickedAction {
  const { spellId, runeId, potionId, friendMode, healMode } = rule;
  const action: PickedAction = spellId
    ? { kind: 'spell', id: spellId }
    : runeId
      ? { kind: 'rune', id: runeId }
      : { kind: 'potion', id: potionId ?? '' };
  if (friendMode === 'party-lowest') action.friendMode = friendMode;
  if (healMode === 'self') action.healMode = healMode;

  return action;
}

/** The draft of an action just picked from the list: switched on, with the game's suggestion. */
export function createRule(action: CatalogAction, catalog: ActionCatalog): ActionRule {
  const { id, kind } = action;

  return {
    [`${kind}Id`]: id,
    conditions: suggestConditions(action, catalog),
    ...(catalog.healFriendSpellIds.includes(id) && { friendMode: 'party-lowest' }),
    ...(catalog.healingRuneIds.includes(id) && { healMode: 'self' }),
  };
}
