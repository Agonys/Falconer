import { Logger } from '@renderer/utils/Logger';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import type { DispatchDestination, SellRules } from '@shared/views/DispatchLoot';

/** Whether the click's message went: false when it couldn't, or the call failed. */
function sendLootClick(sent: Promise<boolean>, failure: string): Promise<boolean> {
  return sent.catch((error: unknown) => {
    Logger.error(failure, error);

    return false;
  });
}

/** The "Dispatch loot" window and the hunt's loot preset: their clicks, one message each. */
class DispatchLoot {
  openCharacterId = $state<string | null>(null);

  open(characterId: string): void {
    this.openCharacterId = characterId;
  }

  close(): void {
    this.openCharacterId = null;
  }

  mark(slotId: string, itemId: number, destination: DispatchDestination | null): Promise<boolean> {
    return sendLootClick(
      window.falconer.invoke('game-views:dispatch-mark', { slotId, itemId, destination }),
      'dispatch mark not sent',
    );
  }

  take(slotId: string, itemIds: number[], isTaken: boolean): Promise<boolean> {
    return sendLootClick(
      window.falconer.invoke('game-views:loot-take', { slotId, itemIds, isTaken }),
      'loot choice not sent',
    );
  }

  markAll(
    slotId: string,
    itemIds: number[],
    destination: DispatchDestination,
    listedCount: number,
  ): Promise<boolean> {
    return sendLootClick(
      window.falconer.invoke('game-views:loot-mark-all', {
        slotId,
        itemIds,
        destination,
        listedCount,
      }),
      'loot marks not sent',
    );
  }

  importCode(slotId: string, entries: LootCodeEntry[], listedCount: number): Promise<boolean> {
    return sendLootClick(
      window.falconer.invoke('game-views:loot-import', { slotId, entries, listedCount }),
      'loot code not sent',
    );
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
