import type { LootRarity } from '@shared/views/HuntSummary';
import type { CharacterLayouts, OwnCharacterLayouts } from './CharacterLayouts';
import type { LayoutId } from './layoutIds';
import type { MarketFavorites } from './MarketFavorites';
import type { MarketSpots } from './MarketSpots';
import type { TrackedMonsters } from './TrackedMonsters';
import { SLOT_IDS } from './tileOrder';

/** What the window remembers between starts: workspace.json in the data folder. */
export interface WorkspacePreferences {
  layoutId: LayoutId;
  isRailCollapsed: boolean;
  /** The slot ids in tile order, as the player last dragged them. */
  tileOrder: string[];
  /**
   * The Character screen's windows, where the player moved or resized them. With "Sync layout" on
   * it is every character's; off, that of a character with none of its own.
   */
  characterLayouts: CharacterLayouts;
  ownCharacterLayouts: OwnCharacterLayouts;
  /** "Sync layout": all characters show and change `characterLayouts`. */
  isCharacterLayoutSynced: boolean;
  /** The Character screen's Equipment window: the bags beside the equipment, not under it. */
  isEquipmentSideBySide: boolean;
  /** The Character screen's windows can't be dragged or resized. One for all characters. */
  isCharacterLayoutLocked: boolean;
  /** The characters whose Character screen uses the static layout, by id. */
  staticLayoutCharacterIds: string[];
  /** The Character screen's Bestiary window: the monsters each character tracks. */
  trackedMonsters: TrackedMonsters;
  /** The Drops page's Notable panel: the lowest rarity it lists. */
  notableRarity: LootRarity;
  /** The minimal Market screen: the tabs and the item each character left it on. */
  marketSpots: MarketSpots;
  /** The minimal Market screen: the items each character starred. */
  marketFavorites: MarketFavorites;
}

/** A first start, or a file that can't be read. */
export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  layoutId: 'single',
  isRailCollapsed: false,
  tileOrder: [...SLOT_IDS],
  characterLayouts: {},
  ownCharacterLayouts: {},
  isCharacterLayoutSynced: false,
  isEquipmentSideBySide: false,
  isCharacterLayoutLocked: false,
  staticLayoutCharacterIds: [],
  trackedMonsters: {},
  notableRarity: 'rare',
  marketSpots: {},
  marketFavorites: {},
};
