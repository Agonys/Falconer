import type { ScreenLocation } from './ScreenLocation';

const MAX_STEPS = 50;

interface CharacterHistory {
  /** The slot's next character starts over, under the same id. */
  name: string;
  current: ScreenLocation;
  back: ScreenLocation[];
  forward: ScreenLocation[];
}

/** What each character looked at in minimal mode, for Back and Forward, for this run only. */
export class ScreenHistory {
  private readonly histories: Record<string, CharacterHistory> = {};

  reset(characterId: string): void {
    delete this.histories[characterId];
  }

  /** Where the character is now. A new place is a new step, and drops what was ahead. */
  record(characterId: string, name: string, location: ScreenLocation): void {
    const history = this.histories[characterId];
    if (history?.name !== name) {
      this.histories[characterId] = { name, current: location, back: [], forward: [] };
      return;
    }
    if (JSON.stringify(history.current) === JSON.stringify(location)) return;

    history.back.push(history.current);
    if (history.back.length > MAX_STEPS) history.back.shift();
    history.current = location;
    history.forward = [];
  }

  /** The player closed a popup that is a step: a step back, when `to` is where it came from. */
  leave(characterId: string, to: ScreenLocation): void {
    const history = this.histories[characterId];
    if (!history || JSON.stringify(history.back.at(-1)) !== JSON.stringify(to)) return;

    history.back.pop();
    history.current = to;
    history.forward = [];
  }

  /** The place to show, one step back (-1) or forward (1); null: there is none. */
  step(characterId: string, direction: -1 | 1): ScreenLocation | null {
    const history = this.histories[characterId];
    if (!history) return null;

    const [from, to] =
      direction === -1 ? [history.back, history.forward] : [history.forward, history.back];
    const location = from.pop();
    if (!location) return null;

    to.push(history.current);
    history.current = location;

    return location;
  }
}

export const screenHistory = new ScreenHistory();
