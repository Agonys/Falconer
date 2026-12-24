import { Logger } from '@renderer/utils/Logger';
import { cyclopedia } from './cyclopedia.svelte';

export type BestiaryTab = 'bestiary' | 'bosstiary';

interface BestiaryPage {
  tab: BestiaryTab;
  query: string;
  /** A class of monsters (`Undead`); null: all. */
  category: string | null;
  /** The monster shown in detail; null: the tiles. */
  monsterId: string | null;
}

const INITIAL: BestiaryPage = { tab: 'bestiary', query: '', category: null, monsterId: null };

/** The game answers in some 200 ms; past this the screen offers to ask again. */
const ANSWER_WAIT_MS = 5000;

/** The last "Unlock" clicked in a slot. */
export interface PendingUnlock {
  monsterId: string;
  /** The answers that had come before the click: a later one is its answer. */
  answersBefore: number;
  /** Why no answer is coming; null while one may. */
  failure: string | null;
}

/**
 * What each character's Bestiary screen shows and where its tiles were scrolled to, kept while the
 * app runs, and the screen's clicks that may send a message.
 */
class BestiaryPages {
  private unlocks = $state<Record<string, PendingUnlock>>({});
  private pages = $state<Record<string, BestiaryPage>>({});
  private askedForBosses = $state<Record<string, boolean>>({});
  private readonly tileScrolls: Record<string, number> = {};

  reset(characterId: string): void {
    delete this.pages[characterId];
    delete this.tileScrolls[characterId];
  }

  get(characterId: string): BestiaryPage {
    return this.pages[characterId] ?? INITIAL;
  }

  change(characterId: string, changes: Partial<BestiaryPage>): void {
    this.pages[characterId] = { ...this.get(characterId), ...changes };
  }

  tileScroll(characterId: string): number {
    return this.tileScrolls[characterId] ?? 0;
  }

  keepTileScroll(characterId: string, scrollTop: number): void {
    this.tileScrolls[characterId] = scrollTop;
  }

  unlockOf(slotId: string): PendingUnlock | null {
    return this.unlocks[slotId] ?? null;
  }

  /** The player's click on "Unlock": one `bestiary-unlock`. */
  unlockStage(slotId: string, monsterId: string, answersBefore: number): void {
    this.unlocks[slotId] = { monsterId, answersBefore, failure: null };
    const unlock = this.unlocks[slotId];
    // A later click replaces the entry, so a late failure lands on the one it belongs to.
    const fail = (failure: string) => (unlock.failure = failure);

    setTimeout(() => fail('No answer from the game.'), ANSWER_WAIT_MS);
    window.falconer
      .invoke('game-views:bestiary-unlock', { slotId, monsterId })
      .then((isSent) => {
        if (!isSent) fail('Not sent: the character isn’t ready for it.');
      })
      .catch((error: unknown) => {
        Logger.error('bestiary stage not unlocked', error);
        fail('Not sent.');
      });
  }

  /** The player's click that opens the screen: at most one `cyclopedia-request`. */
  loadMonsters(slotId: string): void {
    cyclopedia.request(slotId);
  }

  /** The bosses were asked for a moment ago. */
  isAskedForBosses(slotId: string): boolean {
    return this.askedForBosses[slotId] ?? false;
  }

  /** The player's click on "Bosstiary": one `bosstiary-request`, for counts as they are now. */
  loadBosses(slotId: string): void {
    this.askedForBosses[slotId] = true;
    setTimeout(() => (this.askedForBosses[slotId] = false), ANSWER_WAIT_MS);
    window.falconer
      .invoke('game-views:bosstiary-open', { slotId })
      .catch((error: unknown) => Logger.error('bosstiary not asked', error));
  }

  /** The player's choice in a boss's "Default": one `bosstiary-pattern`. */
  setBossDefault(slotId: string, bossId: string, stars: number): void {
    window.falconer
      .invoke('game-views:boss-default', { slotId, bossId, stars })
      .catch((error: unknown) => Logger.error('boss default not sent', error));
  }
}

export const bestiaryPages = new BestiaryPages();
