// The window's copy of `@core/actionBar`: core and shared import nothing from each other.

/** One line of a rule: who, what, how it compares, and with which number. */
export interface ActionCondition {
  /** `player`, `target`, `area`, `friend`. */
  subject: string;
  /** `health`, `mana`, `targets`, `trapped`, `paralyzed`, `shield`, `attackers`. */
  attribute: string;
  /** `<`, `<=`, `=`, `>=`, `>`. */
  operator: string;
  value: number;
  percent: boolean;
  /** How many allies must match (group heals); absent: one. */
  count?: number;
}

/**
 * A slot's rule as the server keeps it. It names one of the three ids. Fields we don't edit
 * (`excludedMonsters`, `friendMode`…) stay on the object and go back as they came.
 */
export interface ActionRule {
  spellId?: string;
  runeId?: string;
  potionId?: string;
  conditions: ActionCondition[];
  /** false: switched off; absent: on. */
  enabled?: boolean;
  [field: string]: unknown;
}

/** A slot held back by an earlier one, as the game says (slot indexes). */
export interface BlockedSlot {
  slot: number;
  by: number;
}

export interface ActionBar {
  /** Every slot in order; null: empty. */
  slots: (ActionRule | null)[];
  /** The game keeps this bar itself: read only. */
  managed: boolean;
  blocked: BlockedSlot[];
}

/** What the skill window shows: the bar and the active set's name (null until said). */
export interface ActionBarView extends ActionBar {
  setName: string | null;
  sets: ActionSets | null;
  /** What the game's list checks an action against. */
  player: ActionPlayer;
  /** The combat settings are known: a saved set takes them along. */
  hasStance: boolean;
}

export interface ActionPlayer {
  vocation: string | null;
  level: number | null;
  magicLevel: number | null;
}

/** The character's saved sets and which one is on the bar (its index). */
export interface ActionSets {
  names: string[];
  active: number;
}

/** One click on the sets; the names are what the window showed. */
export type ActionSetClick =
  | { kind: 'switch'; index: number; name: string }
  | { kind: 'save'; name: string }
  | { kind: 'delete'; index: number; name: string }
  | { kind: 'clear'; name: string };

/** What one click in the skill window changes; `change: null` removes the action. */
export interface ActionBarEdit {
  slot: number;
  /** What the slot held when clicked (null: empty): nothing is sent once it holds another. */
  actionId: string | null;
  change: ActionChange | null;
}

export interface ActionChange {
  /** The action the slot is to hold: the one it has, or one picked from the list. */
  action: PickedAction;
  conditions: ActionCondition[];
  isEnabled: boolean;
  /** The creatures (Cyclopedia ids) it never fires at; absent: as the rule has them. */
  excludedMonsters?: string[];
}

/** An action with its rule, saved to be put in any slot: a copy, tied to none. */
export interface SavedAction extends ActionChange {
  key: string;
}

export interface PickedAction {
  kind: ActionIdKind;
  id: string;
  /** Sent with a new friend heal, as the game does. */
  friendMode?: 'party-lowest';
  /** Sent with a new healing rune, as the game does. */
  healMode?: 'self';
}

/** A "Save order" click: where each slot's action comes from. */
export interface ActionBarOrder {
  /** The set worn when the dragging began: the one that is overwritten. */
  setName: string;
  /** The bar's action ids when the dragging began. */
  actionIds: (string | null)[];
  /** By slot: the old slot whose rule it gets; null: empty. */
  order: (number | null)[];
}

export type ActionIdKind = 'spell' | 'rune' | 'potion';

/** One action of the game's list, with what it asks of the character. */
export interface CatalogAction {
  id: string;
  kind: ActionIdKind;
  name: string;
  level?: number;
  magicLevel?: number;
  vocations?: string[];
  /** A Wheel of Destiny spell: no message says whether it is unlocked. */
  wheel?: string;
  mana?: number;
  cooldownMs?: number;
  /** A potion's restore; the spells' and runes' numbers are the game's formulas, not read. */
  effect?: string;
  /** What the game's dialog says it does. */
  description?: string;
}

/** Which actions are of which kind, read from the game's script: no message says it. */
export interface ActionCatalog {
  spellIds: string[];
  attackSpellIds: string[];
  areaSpellIds: string[];
  /** Spells that aim at a target and still count enemies (Divine Grenade). */
  targetAreaSpellIds: string[];
  /** Blood Rage and the like: "In range" or "Nearby", never a target. */
  focusSpellIds: string[];
  /** Spells whose area is a count of enemies nearby. */
  nearbySpellIds: string[];
  healFriendSpellIds: string[];
  massHealSpellIds: string[];
  healingSpellIds: string[];
  /** Spells of the game's support cooldown group; absent when its script changed shape. */
  supportSpellIds?: string[];
  /** Potions that give health back (and mana too, the spirit ones). */
  healthPotionIds: string[];
  healingRuneIds: string[];
  singleRuneIds: string[];
  /** Item ids of runes and potions, for their pictures. */
  itemIds: Record<string, number>;
  /** Every spell, rune and potion. */
  actions: CatalogAction[];
}

/** A cooldown running or just ended. */
export interface Cooldown {
  /** In ms since 1970. */
  endsAt: number;
  totalMs: number;
}

/** What the server said is cooling down. */
export interface Cooldowns {
  /** By group: `attack`, `heal`, `support`, `item`. */
  groups: Record<string, Cooldown>;
  /** By spell or rune id. */
  actions: Record<string, Cooldown>;
}
