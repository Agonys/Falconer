export type HuntView = 'list' | 'analysis' | 'route';
export type HuntMode = 'solo' | 'party';

interface HuntAnalysis {
  view: HuntView;
  mode: HuntMode;
  selectedId: string | null;
}

const INITIAL: HuntAnalysis = { view: 'list', mode: 'solo', selectedId: null };

/**
 * Each character's chosen Hunt view and, in Analysis, its solo/party switch,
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
    this.states[characterId] = { ...this.get(characterId), ...changes };
  }

  scroll(characterId: string): number {
    return this.scrolls[characterId] ?? 0;
  }

  keepScroll(characterId: string, scrollTop: number): void {
    this.scrolls[characterId] = scrollTop;
  }
}

export const huntAnalyses = new HuntAnalyses();
