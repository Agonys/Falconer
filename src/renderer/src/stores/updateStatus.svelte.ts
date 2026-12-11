import { log } from '@renderer/utils/log';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';

/** An update found while the app runs, as main sends it; the tile row's badge shows it. */
class UpdateStatusStore {
  status = $state<AppUpdateStatus>({ kind: 'none' });

  /** Asks main once, then follows its changes. */
  follow(): void {
    let hasChanged = false;
    window.falconer.subscribe('app:update-status-changed', (status) => {
      hasChanged = true;
      this.status = status;
      log.info('update status changed', status);
    });

    window.falconer
      .invoke('app:update-status', null)
      .then((status) => {
        // A change that came in meanwhile is newer.
        if (!hasChanged) this.status = status;
      })
      .catch((error: unknown) => log.error('update status could not be loaded', error));
  }

  /** Main asks the player to confirm first. */
  restart(): void {
    log.info('restart to update clicked');
    window.falconer
      .invoke('app:restart-to-update', null)
      .catch((error: unknown) => log.error('restart to update failed', error));
  }
}

export const updateStatus = new UpdateStatusStore();
