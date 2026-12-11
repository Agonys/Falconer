import type { GameViewPlacement, ViewBounds } from '@shared/views/GameViewPlacement';

/** At most one per slot, and never more than the four slots. */
const MAX_PLACEMENTS = 4;

function isBounds(value: unknown): value is ViewBounds {
  if (typeof value !== 'object' || value === null) return false;

  const { x, y, width, height } = value as Record<string, unknown>;

  return [x, y, width, height].every((part) => typeof part === 'number' && Number.isFinite(part));
}

function isPlacement(value: unknown): value is GameViewPlacement {
  if (typeof value !== 'object' || value === null) return false;

  const { slotId, bounds } = value as Record<string, unknown>;

  return typeof slotId === 'string' && (bounds === null || isBounds(bounds));
}

export function isGameViewPlacements(value: unknown): value is GameViewPlacement[] {
  if (!Array.isArray(value) || value.length > MAX_PLACEMENTS) return false;

  const slotIds = new Set(value.map((placement) => (placement as GameViewPlacement)?.slotId));

  return value.every(isPlacement) && slotIds.size === value.length;
}
