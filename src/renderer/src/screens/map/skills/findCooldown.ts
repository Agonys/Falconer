import type { ActionCatalog, ActionRule, Cooldown, Cooldowns } from '@shared/views/ActionBar';
import { getCooldownGroups } from './getCooldownGroups';

export interface RunningCooldown {
  remainingMs: number;
  /** The part of the wait already over, 0 to 1. */
  elapsed: number;
}

/**
 * What a slot still waits for: the longest of its action's own cooldown and its groups'. null
 * once it can be used, and for a turned-off rule.
 */
export function findCooldown(
  rule: ActionRule,
  catalog: ActionCatalog | null,
  cooldowns: Cooldowns | null,
  now: number,
): RunningCooldown | null {
  if (!cooldowns || rule.enabled === false) return null;

  const ownId = rule.potionId === undefined ? (rule.runeId ?? rule.spellId) : undefined;
  const running = [
    ownId === undefined ? undefined : cooldowns.actions[ownId],
    ...getCooldownGroups(rule, catalog).map((group) => cooldowns.groups[group]),
  ].filter((cooldown): cooldown is Cooldown => cooldown !== undefined && cooldown.endsAt > now);
  if (running.length === 0) return null;

  const remainingMs = Math.max(...running.map((cooldown) => cooldown.endsAt - now));
  const totalMs = Math.max(remainingMs, ...running.map((cooldown) => cooldown.totalMs));

  return { remainingMs, elapsed: 1 - remainingMs / totalMs };
}
