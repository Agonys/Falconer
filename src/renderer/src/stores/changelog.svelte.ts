import { Logger } from '@renderer/utils/Logger';

/** Whether "What's new" is up after an update, over the whole window (the overlay draws it). */
class ChangelogStore {
  isOpen = $state(false);

  /** Run from an effect: asks main once, and hears when the player closes it. */
  follow(): () => void {
    const stop = window.falconer.subscribe('shell:changelog-closed', () => {
      this.isOpen = false;
      Logger.info('changelog closed');
    });
    window.falconer
      .invoke('shell:changelog-pending', null)
      .then((isPending) => {
        this.isOpen = isPending;
      })
      .catch((error: unknown) => Logger.error('the changelog could not be asked for', error));

    return stop;
  }
}

export const changelogStore = new ChangelogStore();
