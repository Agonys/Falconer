import type { Cooldown, Cooldowns } from '@core/actionBar/ActionBar';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

/**
 * One key's cooldown after a message said how long is left. Its whole length isn't said: it is
 * the longest left seen since it started, which is how the game's page counts it.
 */
function follow(previous: Cooldown | undefined, remainingMs: number, now: number): Cooldown {
  const isRunning = previous !== undefined && previous.endsAt > now;

  return {
    endsAt: now + remainingMs,
    totalMs: isRunning ? Math.max(previous.totalMs, remainingMs) : remainingMs,
  };
}

/** The keys a message named replace what was known of them; the rest stays until it ends. */
function followAll(
  previous: Record<string, Cooldown>,
  said: [string, unknown][],
  now: number,
): Record<string, Cooldown> {
  const next = Object.fromEntries(
    Object.entries(previous).filter(([, cooldown]) => cooldown.endsAt > now),
  );
  for (const [key, remainingMs] of said) {
    if (!isFiniteNumber(remainingMs)) continue;

    if (remainingMs > 0) next[key] = follow(previous[key], remainingMs, now);
    else delete next[key];
  }

  return next;
}

function isEmpty({ groups, actions }: Cooldowns): boolean {
  return Object.keys(groups).length === 0 && Object.keys(actions).length === 0;
}

/**
 * A message's `cooldowns` (`player-vitals`, `player-stats`): ms left of the four groups, and of
 * each spell or rune in `spells`. The same object comes back when nothing was or is running.
 */
export function readCooldowns(previous: Cooldowns, message: unknown, now: number): Cooldowns {
  if (!isRecord(message)) return previous;

  const { spells, ...groups } = message;
  const next = {
    groups: followAll(previous.groups, Object.entries(groups), now),
    actions: followAll(previous.actions, isRecord(spells) ? Object.entries(spells) : [], now),
  };

  return isEmpty(previous) && isEmpty(next) ? previous : next;
}
