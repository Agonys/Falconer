import type { BattleClick, BattleSettings } from '@shared/views/Hunting';

/** The game's own names, in its order; following a party member is listed apart. */
export const TARGET_LABELS: Record<string, string> = {
  nearest: 'Nearest',
  boss: 'Boss',
  'lowest-health': 'Lowest life',
  'highest-health': 'Highest life',
  'lowest-health-percent': 'Lowest % life',
  'highest-health-percent': 'Highest % life',
};

const FOLLOW_PREFIX = 'follow-';

export function toFollowValue(playerId: number): string {
  return `${FOLLOW_PREFIX}${playerId}`;
}

/** The dropdown's value for the settings: following the leader is shown as following them. */
export function toTargetValue(settings: BattleSettings, leaderId: number | null): string {
  const { targetStrategy, followPlayerId } = settings;
  if (targetStrategy === 'follow-party-leader' && leaderId !== null) return toFollowValue(leaderId);
  if (targetStrategy === 'follow-party-member' && followPlayerId !== undefined) {
    return toFollowValue(followPlayerId);
  }

  return targetStrategy;
}

export function toTargetClick(value: string): BattleClick {
  if (!value.startsWith(FOLLOW_PREFIX)) return { kind: 'target', targetStrategy: value };

  const followPlayerId = Number(value.slice(FOLLOW_PREFIX.length));

  return { kind: 'target', targetStrategy: 'follow-party-member', followPlayerId };
}
