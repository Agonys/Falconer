import type { WindowSpots } from '@features/windowPositions/shared';
import type { FalconerGameApi, WindowSpotSave } from '@shared/ipc/gamePageChannels';

declare global {
  interface Window {
    /** From the game view's preload (preload/game.ts). */
    falconerGame?: FalconerGameApi;
  }
}

/** The window spots every game view shares: from main, and saved through the preload. */
export class PageWindowSpots {
  private spots: WindowSpots = {};

  get current(): WindowSpots {
    return this.spots;
  }

  apply(spots: WindowSpots): void {
    this.spots = spots;
  }

  /** Kept here at once; main saves it and sends it to the other game views. */
  save(save: WindowSpotSave): void {
    this.spots = { ...this.spots, [save.name]: save.spot };
    window.falconerGame?.saveWindowSpot(save);
  }
}

export const pageWindowSpots = new PageWindowSpots();
