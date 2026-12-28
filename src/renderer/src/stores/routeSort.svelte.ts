import { Logger } from '@renderer/utils/Logger';
import { DEFAULT_ROUTE_SORT, type RouteSortSettings } from '@shared/settings/routeSort';

/** How the Route page's table is sorted, as main keeps it. Only this window changes it. */
class RouteSort {
  private read = $state.raw<RouteSortSettings>(DEFAULT_ROUTE_SORT);

  get current(): RouteSortSettings {
    return this.read;
  }

  load(): void {
    window.falconer
      .invoke('shell:route-sort', null)
      .then((sort) => {
        this.read = sort;
      })
      .catch((error: unknown) => Logger.error('route sort not read', error));
  }

  change(changes: Partial<RouteSortSettings>): void {
    const next = { ...this.read, ...changes };
    this.read = next;
    window.falconer
      .invoke('shell:save-route-sort', next)
      .catch((error: unknown) => Logger.error('route sort not saved', error));
  }
}

export const routeSort = new RouteSort();
