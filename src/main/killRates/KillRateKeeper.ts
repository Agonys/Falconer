import type { SessionState } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import type { BackedUpJsonFile } from '@main/stores/BackedUpJsonFile';
import type { HuntKillRate, HuntKillRates } from '@shared/views/HuntKillRates';
import { type CountedLap, LapCounter } from './LapCounter';
import type { StoredKillRates } from './parseKillRates';

/** Counted in steps: a message comes many times a second. */
export const COUNT_STEP_MS = 5000;
/** Silence longer than this isn't counted as time in the hunt: we weren't hearing it. */
export const MAX_GAP_MS = 60_000;
/** Past this much time in a hunt, the older kills weigh less: the character gets stronger. */
export const MAX_KEPT_MS = 2 * 60 * 60_000;
/** Past this many laps of a hunt, the older ones weigh less. */
export const MAX_KEPT_LAPS = 20;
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
  return { ...rate, countedMs: countedMs * scale, kills: scaleKills(kills, scale) };
}

function scaleKills(kills: Record<string, number>, scale: number): Record<string, number> {
  return Object.fromEntries(
    Object.entries(kills).map(([species, count]) => [species, count * scale]),
  );
}

/** `rate` with one more lap. Laps of another difficulty are dropped: they aren't comparable. */
function addLap(rate: HuntKillRate, lap: CountedLap): HuntKillRate {
  const kept = rate.laps?.tier === lap.tier ? rate.laps : null;
  const count = (kept?.count ?? 0) + 1;
  const scale = Math.min(1, MAX_KEPT_LAPS / count);
  const kills = { ...kept?.kills };
  for (const [species, killed] of Object.entries(lap.kills)) {
    kills[species] = (kills[species] ?? 0) + killed;
  }
  const laps = {
    tier: lap.tier,
    count: count * scale,
    ms: ((kept?.ms ?? 0) + lap.ms) * scale,
    kills: scaleKills(kills, scale),
  };

  return { ...rate, laps };
}

/**
 * How fast each character kills in each hunt, from its own hunts heard by this app: the bestiary
 * counts that rose over the time spent there, and, on a hunt route, over each whole lap. Kept in
 * `kill-rates.json`; it sends nothing.
 */
export class KillRateKeeper {
  private rates: StoredKillRates = {};
  private readonly marks = new Map<string, Mark>();
  private readonly laps = new LapCounter();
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

  /** Every change of a session. */
  hear(state: SessionState): void {
    const { name } = state.player;
    if (!name) return;

    const lap = this.laps.hear(name, state);
    if (lap) this.change(name, lap.huntId, (rate) => addLap(rate, lap));
    this.hearTime(name, state);
  }

  /** Adds what happened since the last step in the same hunt. */
  private hearTime(name: string, state: SessionState): void {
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

    this.change(name, running.huntId, (rate) =>
      addStep(rate, now - mark.at, mark.kills, running.kills),
    );
  }

  private change(name: string, huntId: string, add: (rate: HuntKillRate) => HuntKillRate): void {
    this.rates[name] ??= {};
    const hunts = this.rates[name];
    hunts[huntId] = add(hunts[huntId] ?? { countedMs: 0, kills: {} });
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
