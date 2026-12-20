// The window's copy of `@core/prey/Prey`: core and shared import nothing from each other.
import type { HuntMonster } from './HuntSummary';

export interface PreyMonster {
  name: string;
  outfitId: number;
  outfitColors: HuntMonster['outfitColors'];
}

export interface PreyBonus {
  /** `damage`, `defense`, `experience`, `loot`; a new one is kept as the game writes it. */
  type: string;
  /** 1 to 10. */
  stars: number;
  percent: number;
}

export interface PreySlot {
  /** `list-selection`: "Pick any creature" was chosen, in the game's page. */
  state: 'locked' | 'selection' | 'active' | 'list-selection';
  /** The list to pick from; the game's order, which `prey-pick` counts in. */
  candidates: PreyMonster[];
  monster: PreyMonster | null;
  /** While selecting, the bonus the pick will get; null when none was said. */
  bonus: PreyBonus | null;
  remainingMs: number;
  totalMs: number;
  /** `none`, `auto-reroll` or `lock`. */
  option: string;
  /** When the next new list costs nothing, ms since 1970; null: not said. */
  freeRerollAt: number | null;
  unlock: 'premium' | 'store' | null;
}

export interface Prey {
  slots: PreySlot[];
  wildcards: number;
  wildcardMax: number;
  /** Gold for a new list, while it isn't free. */
  rerollPrice: number;
  /** In wildcards. */
  bonusRerollCost: number;
  /** In wildcards: "Pick any creature" and "Lock prey". */
  selectCost: number;
  /**
   * Since when the slots' `remainingMs` count down (prey time only runs on a hunt); null while
   * they don't.
   */
  countingSince: number | null;
  /** Bumped by every `prey-state`: the game's answer to a click came. */
  revision: number;
}

/** The game's answer to a pick or a new list. */
export interface PreyResult {
  slot: number;
  ok: boolean;
  /** How many came this session: a new one even when it says the same. */
  count: number;
}

/** What the Prey screen is told of a slot's character. */
export interface PreyView {
  prey: Prey | null;
  /** The gold carried, which the game spends; null until said. */
  gold: number | null;
  result: PreyResult | null;
}
