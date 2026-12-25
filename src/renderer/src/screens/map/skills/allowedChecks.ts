import type { ActionCatalog, ActionCondition, ActionRule } from '@shared/views/ActionBar';

/**
 * What the game's own "Configure action" editor lets each action check, written as our own
 * rules over the lists read from its script (docs/skill-configurator.md).
 */
export interface ActionKind {
  group:
    | 'unknown'
    | 'self'
    | 'attack'
    | 'area'
    | 'focus'
    | 'friend'
    | 'mass-heal'
    | 'rune'
    | 'single-rune'
    | 'heal-rune';
  /** Its area is a count of enemies nearby, with any comparison. */
  isNearby: boolean;
  /** It can check what is on screen and who targets the player, with any comparison. */
  isScreen: boolean;
  /** Aims at a target, and still counts enemies. */
  isTargetArea: boolean;
  isSharpshooter: boolean;
}

export interface Choice {
  value: string;
  label: string;
  isDisabled: boolean;
}

export const MAX_CONDITIONS = 8;
export const ALLY_COUNTS = [1, 2, 3, 4, 5, 6];
/** `+` and `−` move a number by this much, and a count of enemies by one. */
const VALUE_STEP = 5;

const FLAGS = ['trapped', 'paralyzed'];
const ENEMY_COUNTS = ['targets', 'attackers'];
const ATTRIBUTES = ['health', 'mana', 'targets', 'trapped', 'paralyzed', 'shield', 'attackers'];
const OPERATORS = [
  ['<', 'less than'],
  ['<=', 'less than or equal to'],
  ['=', 'equal to'],
  ['>=', 'greater than or equal to'],
  ['>', 'greater than'],
];

const UNKNOWN_KIND: ActionKind = {
  group: 'unknown',
  isNearby: false,
  isScreen: false,
  isTargetArea: false,
  isSharpshooter: false,
};

function getRuneKind(runeId: string, catalog: ActionCatalog): ActionKind {
  if (catalog.healingRuneIds.includes(runeId)) return { ...UNKNOWN_KIND, group: 'heal-rune' };
  if (catalog.singleRuneIds.includes(runeId)) return { ...UNKNOWN_KIND, group: 'single-rune' };

  return { ...UNKNOWN_KIND, group: 'rune' };
}

function getSpellGroup(spellId: string, catalog: ActionCatalog): ActionKind['group'] {
  if (catalog.healFriendSpellIds.includes(spellId)) return 'friend';
  if (catalog.massHealSpellIds.includes(spellId)) return 'mass-heal';
  if (catalog.areaSpellIds.includes(spellId)) return 'area';
  if (catalog.attackSpellIds.includes(spellId)) return 'attack';

  return catalog.focusSpellIds.includes(spellId) ? 'focus' : 'self';
}

/** Without the lists, or for an id they don't have, the kind is unknown. */
export function getActionKind(rule: ActionRule, catalog: ActionCatalog | null): ActionKind {
  if (!catalog) return UNKNOWN_KIND;

  const { spellId, runeId, potionId } = rule;
  if (potionId) return { ...UNKNOWN_KIND, group: 'self', isScreen: true };
  if (runeId) {
    return catalog.itemIds[runeId] === undefined ? UNKNOWN_KIND : getRuneKind(runeId, catalog);
  }
  if (!spellId || !catalog.spellIds.includes(spellId)) return UNKNOWN_KIND;

  const group = getSpellGroup(spellId, catalog);
  const isNearby = catalog.nearbySpellIds.includes(spellId);

  return {
    group,
    isNearby,
    isScreen: group === 'self' && !isNearby,
    isTargetArea: catalog.targetAreaSpellIds.includes(spellId),
    isSharpshooter: spellId === 'sharpshooter',
  };
}

function isFriendly({ group }: ActionKind): boolean {
  return group === 'friend' || group === 'mass-heal' || group === 'heal-rune';
}

function countsEnemies(kind: ActionKind): boolean {
  const { group, isNearby, isScreen, isTargetArea } = kind;

  return (
    group === 'rune' ||
    group === 'area' ||
    group === 'mass-heal' ||
    isTargetArea ||
    isNearby ||
    isScreen
  );
}

function canTarget(kind: ActionKind): boolean {
  return !['unknown', 'self', 'focus'].includes(kind.group) && !isFriendly(kind);
}

function getAreaLabel({ group, isNearby, isSharpshooter }: ActionKind): string {
  if (group === 'mass-heal') return 'Allies';
  if (isSharpshooter) return 'In range';

  return isNearby ? 'Nearby' : 'Area';
}

function getFriendLabel({ group }: ActionKind): string {
  if (group === 'mass-heal') return 'Heal targets';

  return group === 'heal-rune' ? 'Heal target' : 'Friend';
}

export function getSubjectChoices(kind: ActionKind): Choice[] {
  const self = { value: 'player', label: 'Self', isDisabled: false };
  const target = { value: 'target', label: 'Target', isDisabled: !canTarget(kind) };
  const area = { value: 'area', label: getAreaLabel(kind), isDisabled: !countsEnemies(kind) };
  const friend = { value: 'friend', label: getFriendLabel(kind), isDisabled: !isFriendly(kind) };

  return kind.group === 'mass-heal' ? [friend, area, self, target] : [self, target, area, friend];
}

function isAttributeAllowed(kind: ActionKind, subject: string, attribute: string): boolean {
  if (attribute === 'health') return subject !== 'area';
  if (attribute === 'targets') return subject === 'area';
  if (attribute === 'attackers') return subject === 'area' && kind.isScreen;

  return subject === 'player';
}

function getAttributeLabel(kind: ActionKind, attribute: string): string {
  const labels: Record<string, string> = {
    health: 'HP',
    mana: 'Mana',
    targets: kind.isScreen ? 'On screen' : 'Targets',
    trapped: 'Trapped',
    paralyzed: 'Paralyzed',
    shield: 'Magic shield',
    attackers: 'Targeted by',
  };

  return labels[attribute] ?? attribute;
}

export function getAttributeChoices(kind: ActionKind, subject: string): Choice[] {
  return ATTRIBUTES.map((value) => ({
    value,
    label: getAttributeLabel(kind, value),
    isDisabled: !isAttributeAllowed(kind, subject, value),
  }));
}

function isAnyComparison({ isNearby, isScreen }: ActionKind): boolean {
  return isNearby || isScreen;
}

export function getOperatorChoices(kind: ActionKind, subject: string): Choice[] {
  const isAtLeastOnly = subject === 'area' && !isAnyComparison(kind);

  return OPERATORS.map(([value, label]) => ({
    value,
    label,
    isDisabled: isAtLeastOnly && value !== '>=',
  }));
}

/** Trapped and paralyzed are only ever true: no comparison, no number. */
export function isFlag({ attribute }: ActionCondition): boolean {
  return FLAGS.includes(attribute);
}

export function hasPercent(condition: ActionCondition): boolean {
  return condition.subject !== 'area' && !isFlag(condition);
}

export function hasAllyCount(kind: ActionKind, { subject }: ActionCondition): boolean {
  return kind.group === 'mass-heal' && subject === 'friend';
}

/** What a count of enemies starts at. */
function getStartCount({ isNearby, isScreen }: ActionKind): number {
  if (isScreen) return 0;

  return isNearby ? 1 : 2;
}

/** Brings the other fields in line after "who" or "what" changed, as the game's editor does. */
function settle(
  kind: ActionKind,
  previous: ActionCondition,
  changed: ActionCondition,
): ActionCondition {
  const next = { ...changed };
  if (next.subject === 'friend') next.attribute = 'health';
  if (next.subject === 'area') {
    if (next.attribute !== 'attackers' || !kind.isScreen) next.attribute = 'targets';
    if (!isAnyComparison(kind)) next.operator = '>=';
  } else if (ENEMY_COUNTS.includes(next.attribute)) {
    next.attribute = 'health';
  }
  if (next.attribute !== changed.attribute) {
    next.value = ENEMY_COUNTS.includes(next.attribute) ? getStartCount(kind) : 50;
  }
  if (isFlag(next)) next.operator = '=';
  if (!hasPercent(next)) next.percent = false;
  else if (!hasPercent(previous)) next.percent = true;
  if (!hasAllyCount(kind, next)) delete next.count;

  return next;
}

export function changeSubject(
  kind: ActionKind,
  condition: ActionCondition,
  subject: string,
): ActionCondition {
  return settle(kind, condition, { ...condition, subject });
}

export function changeAttribute(
  kind: ActionKind,
  condition: ActionCondition,
  attribute: string,
): ActionCondition {
  const next = { ...condition, attribute };
  if (isFlag(next)) next.value = 1;
  else if (isFlag(condition)) next.value = 50;

  return settle(kind, condition, next);
}

/** The condition "+ Add condition" puts in. */
export function createCondition(kind: ActionKind): ActionCondition {
  if (kind.group === 'friend' || kind.group === 'mass-heal') {
    return { subject: 'friend', attribute: 'health', operator: '<=', value: 40, percent: true };
  }
  if (countsEnemies(kind) && !kind.isScreen) {
    const value = getStartCount(kind);

    return { subject: 'area', attribute: 'targets', operator: '>=', value, percent: false };
  }

  return { subject: 'player', attribute: 'health', operator: '<=', value: 50, percent: true };
}

/** The value as it may be saved: a whole number, from 0, a percent no higher than 100. */
export function clampValue({ percent }: ActionCondition, value: number): number {
  const highest = percent ? 100 : Number.MAX_SAFE_INTEGER;

  return Math.max(0, Math.min(highest, Math.round(value) || 0));
}

/** One press of `−` or `+`: to the next multiple of the step. */
export function stepValue(condition: ActionCondition, direction: 1 | -1): number {
  const step = condition.attribute === 'targets' ? 1 : VALUE_STEP;
  const { value } = condition;
  const next =
    direction === 1
      ? Math.floor(value / step) * step + step
      : Math.ceil(value / step) * step - step;

  return clampValue(condition, next);
}
