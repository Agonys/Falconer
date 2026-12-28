import type { HuntRouteStop } from '@shared/views/HuntRoute';

/** Each character's changes to its running route, not saved yet, kept while the app runs. */
class HuntRouteDrafts {
  private drafts = $state.raw<Record<string, HuntRouteStop[]>>({});

  get(characterId: string): HuntRouteStop[] | null {
    return this.drafts[characterId] ?? null;
  }

  set(characterId: string, stops: HuntRouteStop[]): void {
    this.drafts = { ...this.drafts, [characterId]: stops };
  }

  reset(characterId: string): void {
    if (!this.drafts[characterId]) return;

    const { [characterId]: _dropped, ...others } = this.drafts;
    this.drafts = others;
  }
}

export const huntRouteDrafts = new HuntRouteDrafts();
