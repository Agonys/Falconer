import { isBounds, SLOT_ID } from '@main/views/isGameViewPlacements';
import type { TwitchPlayerPlacement } from '@shared/views/TwitchPlayerState';

/** At most one per slot. */
const MAX_PLACEMENTS = 4;

function isPlacement(value: unknown): value is TwitchPlayerPlacement {
  if (typeof value !== 'object' || value === null) return false;

  const { slotId, bounds } = value as Record<string, unknown>;

  return (
    typeof slotId === 'string' && SLOT_ID.test(slotId) && (bounds === null || isBounds(bounds))
  );
}

export function isTwitchPlayerPlacements(value: unknown): value is TwitchPlayerPlacement[] {
  if (!Array.isArray(value) || value.length > MAX_PLACEMENTS) return false;

  const slotIds = new Set(value.map((placement) => (placement as TwitchPlayerPlacement)?.slotId));

  return value.every(isPlacement) && slotIds.size === value.length;
}
