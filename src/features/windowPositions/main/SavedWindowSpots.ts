import type { WindowSpots } from '@features/windowPositions/shared';
import { Logger } from '@main/logging/Logger';
import type { WindowSpotSave } from '@shared/ipc/gamePageChannels';

/** What `SavedWindowSpots` needs from its file. */
export interface WindowSpotsFile {
  load(): WindowSpots;
  save(spots: WindowSpots): void;
}

type SpotsListener = (spots: WindowSpots) => void;

/** Where the game windows were left, shared by every game view, while the app runs. */
export class SavedWindowSpots {
  private spots: WindowSpots;

  private readonly listeners: SpotsListener[] = [];

  constructor(private readonly file: WindowSpotsFile) {
    this.spots = file.load();
  }

  get current(): WindowSpots {
    return this.spots;
  }

  onChange(listener: SpotsListener): void {
    this.listeners.push(listener);
  }

  /** Every game view gets it at once, then it's saved; a save error goes to the caller. */
  save({ name, spot }: WindowSpotSave): void {
    this.spots = { ...this.spots, [name]: spot };
    Logger.info(`window spot saved: ${name}`, spot);
    for (const listener of this.listeners) listener(this.spots);
    this.file.save(this.spots);
  }
}
