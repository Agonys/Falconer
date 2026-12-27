import type { SessionState } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import type { BackedUpJsonFile } from '@main/stores/BackedUpJsonFile';
import type { HuntKillRate, HuntKillRates } from '@shared/views/HuntKillRates';
import type { StoredKillRates } from './parseKillRates';

/** Counted in steps: a message comes many times a second. */
export const COUNT_STEP_MS = 5000;
/** Silence longer than this isn't counted as time in the hunt: we weren't hearing it. */
export const MAX_GAP_MS = 60_000;
/** Past this much time in a hunt, the older kills weigh less: the character gets stronger. */
export const MAX_KEPT_MS = 2 * 60 * 60_000;
export const SAVE_DELAY_MS = 30_000;

/** Where a character's count stands: the hunt, when it was last read and its tally then. */
interface Mark {
  key: string;
  at: number;
  kills: Record<string, number>;
}

/** The hunt the character is in, while its tally runs; null anywhere else. */
function runningHunt({ hunt, scenarioId, huntNames }: SessionState) {
  if (!hunt || hunt.endedAt !== null) return null;
  if (!scenarioId || !Object.hasOwn(huntNames, scenarioId)) return null;

  return { huntId: scenarioId, startedAt: hunt.serverStartedAt, kills: hunt.killsBySpecies };
}

/** `rate` with what one step added, kept within `MAX_KEPT_MS`. */
function addStep(
  rate: HuntKillRate,
  elapsedMs: number,
  before: Record<string, number>,
  now: Record<string, number>,
): HuntKillRate {
  const countedMs = rate.countedMs + elapsedMs;
  const scale = Math.min(1, MAX_KEPT_MS / countedMs);
  const kills = { ...rate.kills };
  for (const [species, count] of Object.entries(now)) {
    kills[species] = (kills[species] ?? 0) + Math.max(0, count - (before[species] ?? 0));
  }
  const scaled = Object.entries(kills).map(([species, count]) => [species, count * scale]);

  return { countedMs: countedMs * scale, kills: Object.fromEntries(scaled) };
}

/**
 * How fast each character kills in each hunt, from its own hunts heard by this app: the bestiary
 * counts that rose over the time spent there. Kept in `kill-rates.json`; it sends nothing.
 */
export class KillRateKeeper {
  private rates: StoredKillRates = {};
  private readonly marks = new Map<string, Mark>();
  private file: BackedUpJsonFile<StoredKillRates> | null = null;
  private saveTimer: NodeJS.Timeout | null = null;

  /** At the app's start: what was kept, and where to keep it. */
  use(file: BackedUpJsonFile<StoredKillRates>): void {
    this.file = file;
    this.rates = file.load();
  }

  view(character: string): HuntKillRates {
    return this.rates[character] ?? {};
  }

  /** Every change of a session: adds what happened since the last step in the same hunt. */
  hear(state: SessionState): void {
    const { name } = state.player;
    if (!name) return;

    const running = runningHunt(state);
    if (!running) {
      this.marks.delete(name);

      return;
    }

    const now = Date.now();
    const key = `${running.startedAt}:${running.huntId}`;
    const mark = this.marks.get(name);
    const isGoingOn = mark?.key === key && now - mark.at <= MAX_GAP_MS;
    if (isGoingOn && now - mark.at < COUNT_STEP_MS) return;

    this.marks.set(name, { key, at: now, kills: { ...running.kills } });
    if (!isGoingOn) return;

    this.rates[name] ??= {};
    const hunts = this.rates[name];
    const rate = hunts[running.huntId] ?? { countedMs: 0, kills: {} };
    hunts[running.huntId] = addStep(rate, now - mark.at, mark.kills, running.kills);
    if (this.file) this.saveTimer ??= setTimeout(() => this.flush(), SAVE_DELAY_MS);
  }

  /** Writes what is waiting, now. */
  flush(): void {
    if (!this.saveTimer) return;

    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    try {
      this.file?.save(this.rates);
    } catch (error) {
      Logger.error('kill rates not saved', error);
    }
  }
}

export const killRates = new KillRateKeeper();
