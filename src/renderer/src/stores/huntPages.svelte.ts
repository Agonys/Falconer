import { adventurePages } from './adventurePages.svelte';
import { cyclopedia } from './cyclopedia.svelte';

/**
 * Which hunt each character's Hunt screen shows in detail, and where its list was scrolled to,
 * kept while the app runs.
 */
class HuntPages {
  private openHunts = $state<Record<string, string>>({});
  private readonly listScrolls: Record<string, number> = {};

  reset(characterId: string): void {
    this.close(characterId);
    delete this.listScrolls[characterId];
  }

  openHunt(characterId: string): string | null {
    return this.openHunts[characterId] ?? null;
  }

  /** The player's click on a hunt, here or in another view. */
  open(characterId: string, slotId: string, huntId: string): void {
    adventurePages.showHunts(characterId);
    this.openHunts[characterId] = huntId;
    cyclopedia.request(slotId);
  }

  /** The page put back by Back or Forward: nothing is asked here. */
  restore(characterId: string, huntId: string | null): void {
    if (huntId) this.openHunts[characterId] = huntId;
    else this.close(characterId);
  }

  close(characterId: string): void {
    delete this.openHunts[characterId];
  }

  listScroll(characterId: string): number {
    return this.listScrolls[characterId] ?? 0;
  }

  keepListScroll(characterId: string, scrollTop: number): void {
    this.listScrolls[characterId] = scrollTop;
  }
}

export const huntPages = new HuntPages();
