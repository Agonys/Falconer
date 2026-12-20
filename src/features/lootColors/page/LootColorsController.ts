import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import type { AuctionPrices } from '@page/game/AuctionPrices';
import type { GameInventory, GameItem, GameStateHook } from '@page/game/GameStateHook';
import type { PageSettings } from '@page/PageSettings';
import { pickItemValue } from '@shared/lootColors/pickItemValue';
import { findLootColorRule } from '@shared/settings/lootColors';
import { getLootColorsStyles } from './getLootColorsStyles';

const SLOTS =
  '.inventory-window .slot[data-pack], .inventory-window .slot[data-satchel], .inventory-window .slot[data-equip]';
const MARK_ATTRIBUTE = 'data-falconer-loot';
const COLOR_PROPERTY = '--falconer-loot-color';
/** Prices change without the page changing (a new auction price, a new Analyzer value). */
const REPAINT_MS = 2000;

/**
 * Settings → Loot: each inventory slot (backpack, satchel, worn) takes the colour of the first
 * gold range its item's value is in. The value follows the item's own menu → Analyzer value. See
 * src/features/lootColors/README.md. Read only: nothing is sent to the game.
 */
export class LootColorsController extends BaseController {
  readonly name = 'lootColors';

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
    private readonly gameState: GameStateHook,
    private readonly auctionPrices: AuctionPrices,
  ) {
    super();
  }

  init(): void {
    addStyles(getLootColorsStyles(MARK_ATTRIBUTE, COLOR_PROPERTY));
    this.settings.onChange(() => this.paint());
    this.domObserver.onChangedFrame(() => this.paint());
    setInterval(() => this.paint(), REPAINT_MS);
  }

  private paint(): void {
    const { isOn, rules } = this.settings.current.lootColors;
    const state = this.gameState.instance;
    const inventory = state?.inventory?.() ?? null;
    const npcPrices = state?.npcSellPrices?.();
    const analyzerValues = state?.analyzerValues?.();

    for (const slot of document.querySelectorAll<HTMLElement>(SLOTS)) {
      const item = isOn && inventory ? findItem(inventory, slot) : null;
      const value = item
        ? pickItemValue({
            analyzerValue: analyzerValues?.get(item.itemId),
            npc: npcPrices?.get(item.itemId) ?? null,
            auction: this.auctionPrices.get(item.itemId),
          })
        : null;
      const rule = item ? findLootColorRule(rules, value) : null;

      if (rule) mark(slot, rule.color);
      else unmark(slot);
    }
  }
}

/** The item a slot shows, by the slot's place, as the game itself finds it. */
function findItem(inventory: GameInventory, slot: HTMLElement): GameItem | null {
  const { pack, satchel, equip } = slot.dataset;

  if (pack !== undefined) return inventory.slots?.[Number(pack)] ?? null;
  if (satchel !== undefined) return inventory.satchel?.[Number(satchel)] ?? null;
  if (equip) return inventory.equipment?.[equip] ?? null;

  return null;
}

// Writes only on a change: the observer sees attribute and style changes.
function mark(slot: HTMLElement, color: string): void {
  if (!slot.hasAttribute(MARK_ATTRIBUTE)) slot.setAttribute(MARK_ATTRIBUTE, '');
  if (slot.style.getPropertyValue(COLOR_PROPERTY) !== color) {
    slot.style.setProperty(COLOR_PROPERTY, color);
  }
}

function unmark(slot: HTMLElement): void {
  if (!slot.hasAttribute(MARK_ATTRIBUTE)) return;

  slot.removeAttribute(MARK_ATTRIBUTE);
  slot.style.removeProperty(COLOR_PROPERTY);
}
