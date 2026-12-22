import { Logger } from '@renderer/utils/Logger';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import type { DispatchDestination, SellRules } from '@shared/views/DispatchLoot';

/** The "Dispatch loot" window and the hunt's loot preset: their clicks, one message each. */
class DispatchLoot {
  openCharacterId = $state<string | null>(null);

  open(characterId: string): void {
    this.openCharacterId = characterId;
  }

  close(): void {
    this.openCharacterId = null;
  }

  mark(slotId: string, itemId: number, destination: DispatchDestination | null): void {
    window.falconer
      .invoke('game-views:dispatch-mark', { slotId, itemId, destination })
      .catch((error: unknown) => Logger.error('dispatch mark not sent', error));
  }

  take(slotId: string, itemIds: number[], isTaken: boolean): void {
    window.falconer
      .invoke('game-views:loot-take', { slotId, itemIds, isTaken })
      .catch((error: unknown) => Logger.error('loot choice not sent', error));
  }

  markAll(
    slotId: string,
    itemIds: number[],
    destination: DispatchDestination,
    listedCount: number,
  ): void {
    window.falconer
      .invoke('game-views:loot-mark-all', { slotId, itemIds, destination, listedCount })
      .catch((error: unknown) => Logger.error('loot marks not sent', error));
  }

  importCode(slotId: string, entries: LootCodeEntry[], listedCount: number): void {
    window.falconer
      .invoke('game-views:loot-import', { slotId, entries, listedCount })
      .catch((error: unknown) => Logger.error('loot code not sent', error));
  }

  dispatch(slotId: string): void {
    window.falconer
      .invoke('game-views:dispatch-loot', { slotId })
      .catch((error: unknown) => Logger.error('loot not dispatched', error));
  }

  skip(slotId: string): void {
    window.falconer
      .invoke('game-views:dispatch-skip', { slotId })
      .catch((error: unknown) => Logger.error('coming sale not skipped', error));
  }

  setRules(slotId: string, rules: SellRules): void {
    window.falconer
      .invoke('game-views:dispatch-rules', { slotId, rules })
      .catch((error: unknown) => Logger.error('sell rules not sent', error));
  }
}

export const dispatchLoot = new DispatchLoot();
