import type { GameViewPlacement, ViewBounds } from '@shared/views/GameViewPlacement';

/** At most one per slot, and never more than the four slots. */
const MAX_PLACEMENTS = 4;

/** Chromium's own limits for a page's zoom factor. */
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5;

/** A slot's id names its saved partition, so only the four slots' ids are let through. */
export const SLOT_ID = /^slot-[1-4]$/;

export function isBounds(value: unknown): value is ViewBounds {
  if (typeof value !== 'object' || value === null) return false;

  const { x, y, width, height } = value as Record<string, unknown>;

  return [x, y, width, height].every((part) => typeof part === 'number' && Number.isFinite(part));
}

function isPlacement(value: unknown): value is GameViewPlacement {
  if (typeof value !== 'object' || value === null) return false;

  const { slotId, bounds, zoom } = value as Record<string, unknown>;
  const isSlotId = typeof slotId === 'string' && SLOT_ID.test(slotId);
  const isZoom = typeof zoom === 'number' && zoom >= MIN_ZOOM && zoom <= MAX_ZOOM;

  return isSlotId && (bounds === null || isBounds(bounds)) && isZoom;
}

export function isGameViewPlacements(value: unknown): value is GameViewPlacement[] {
  if (!Array.isArray(value) || value.length > MAX_PLACEMENTS) return false;

  const slotIds = new Set(value.map((placement) => (placement as GameViewPlacement)?.slotId));

  return value.every(isPlacement) && slotIds.size === value.length;
}
