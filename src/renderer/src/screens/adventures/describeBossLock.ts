import type { DailyBoss } from '@shared/views/DailyBosses';

/** Why a boss's door is shut, in the game's words. */
export function describeBossLock(boss: DailyBoss): string {
  const { locked, key, killsRequired, kills, species } = boss;
  if (locked === 'cooldown') return 'You have already faced him today.';
  if (locked === 'closed') return 'This door is closed right now.';
  if (locked === 'level') return `He does not fight anyone under level ${boss.minLevel}.`;
  if (locked === 'bosses') return `Defeat ${boss.bossesMissing.join(', ')} first.`;
  if (locked === 'key' && key) return describeKey(key);
  if (locked !== 'kills') return 'You cannot pass that door yet.';

  const required = killsRequired.toLocaleString('en-US');
  const missing = species.filter((entry) => entry.kills < killsRequired);
  if (boss.isKillTotal || missing.length === 0)
    return `Kill ${required} first. You are at ${kills.toLocaleString('en-US')}.`;

  const list = missing
    .map((entry) => `${entry.name} ${entry.kills.toLocaleString('en-US')}/${required}`)
    .join(', ');

  return `Kill ${required} of each first. Still missing: ${list}.`;
}

function describeKey({ name, trophy }: NonNullable<DailyBoss['key']>): string {
  if (trophy === null) return `Bring a ${name}: his door asks one per entry.`;

  return `Bring a ${name}, or use ${trophy} once and his room is yours for good.`;
}
