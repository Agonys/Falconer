import { Logger } from '@renderer/utils/Logger';

export type AdventureTab = 'hunts' | 'bosses';

/** The game answers in some 300 ms; past this the screen offers to ask again. */
const ANSWER_WAIT_MS = 5000;

/** Which sub-tab each character's Adventures screen shows, kept while the app runs. */
class AdventurePages {
  private tabs = $state<Record<string, AdventureTab>>({});
  private askedForBosses = $state<Record<string, boolean>>({});

  tab(characterId: string): AdventureTab {
    return this.tabs[characterId] ?? 'hunts';
  }

  showHunts(characterId: string): void {
    this.tabs[characterId] = 'hunts';
  }

  /** The player's click on the "Bosses" sub-tab: one `daily-boss-open`. */
  showBosses(characterId: string, slotId: string): void {
    this.tabs[characterId] = 'bosses';
    this.loadBosses(slotId);
  }

  /** The bosses were asked for a moment ago. */
  isAskedForBosses(slotId: string): boolean {
    return this.askedForBosses[slotId] ?? false;
  }

  /** The player's click that shows the bosses: one `daily-boss-open`, for them as they are now. */
  loadBosses(slotId: string): void {
    this.askedForBosses[slotId] = true;
    setTimeout(() => (this.askedForBosses[slotId] = false), ANSWER_WAIT_MS);
    window.falconer
      .invoke('game-views:daily-bosses-open', { slotId })
      .catch((error: unknown) => Logger.error('daily bosses not asked', error));
  }
}

export const adventurePages = new AdventurePages();
