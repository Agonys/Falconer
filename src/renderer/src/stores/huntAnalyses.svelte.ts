export type HuntView = 'list' | 'analysis' | 'route';
export type HuntMode = 'solo' | 'party';

interface HuntAnalysis {
  view: HuntView;
  /** The player’s Solo/Party click; null while the party decides (`readHuntMode`). */
  mode: HuntMode | null;
  selectedId: string | null;
}

const INITIAL: HuntAnalysis = { view: 'list', mode: null, selectedId: null };

/**
 * Each character's chosen Hunt view and, in Analysis, its solo/party click,
 * selection and scroll, kept while the app runs.
 */
class HuntAnalyses {
  private states = $state<Record<string, HuntAnalysis>>({});
  private readonly scrolls: Record<string, number> = {};

  reset(characterId: string): void {
    delete this.states[characterId];
    delete this.scrolls[characterId];
  }

  get(characterId: string): HuntAnalysis {
    return this.states[characterId] ?? INITIAL;
  }

  change(characterId: string, changes: Partial<HuntAnalysis>): void {
    const state = this.get(characterId);
    // Another view is another visit: the Solo/Party click does not come along.
    const isLeaving = changes.view !== undefined && changes.view !== state.view;
    this.states[characterId] = { ...state, ...(isLeaving && { mode: null }), ...changes };
  }

  /** The analysis was left: the next visit follows the party again. */
  forgetMode(characterId: string): void {
    if (this.get(characterId).mode !== null) this.change(characterId, { mode: null });
  }

  scroll(characterId: string): number {
    return this.scrolls[characterId] ?? 0;
  }

  keepScroll(characterId: string, scrollTop: number): void {
    this.scrolls[characterId] = scrollTop;
  }
}

export const huntAnalyses = new HuntAnalyses();
