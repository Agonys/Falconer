import { randomUUID } from 'node:crypto';
import type { BackedUpJsonFile } from '@main/stores/BackedUpJsonFile';
import { isSameSavedAction } from '@shared/actionBar/isSameSavedAction';
import type { ActionChange, SavedAction } from '@shared/views/ActionBar';

/** Far more than anyone assembles bars from; keeps the file bounded. */
const MAX_SAVED_ACTIONS = 500;

/** The actions the player saved in the skill window, app-wide. Each change is written at once. */
export class SavedActions {
  private saved: SavedAction[] | null = null;

  constructor(private readonly file: BackedUpJsonFile<SavedAction[]>) {}

  list(): SavedAction[] {
    this.saved ??= this.file.load();

    return this.saved;
  }

  /** A copy of the action; one already saved exactly so is not added twice. */
  add({ action, conditions, isEnabled, excludedMonsters }: ActionChange): SavedAction[] {
    const saved = this.list();
    const added = { action, conditions, isEnabled, excludedMonsters };
    if (saved.length >= MAX_SAVED_ACTIONS) return saved;
    if (saved.some((other) => isSameSavedAction(other, added))) return saved;

    return this.write([...saved, { key: randomUUID(), ...added }]);
  }

  remove(key: string): SavedAction[] {
    return this.write(this.list().filter((saved) => saved.key !== key));
  }

  /** Kept only once written: a failed write throws and changes nothing. */
  private write(saved: SavedAction[]): SavedAction[] {
    this.file.save(saved);
    this.saved = saved;

    return saved;
  }
}
