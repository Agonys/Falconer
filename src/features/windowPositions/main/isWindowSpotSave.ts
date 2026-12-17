import {
  type EdgeOffset,
  isRememberedWindow,
  type WindowSpot,
} from '@features/windowPositions/shared';
import type { WindowSpotSave } from '@shared/ipc/gamePageChannels';

/** Further than any screen: a value past it is not a spot. */
const MAX_OFFSET_PX = 100_000;

function isEdgeOffset(value: unknown): value is EdgeOffset {
  const { edge, offsetPx } = Object(value) as Record<string, unknown>;

  return (
    (edge === 'start' || edge === 'end') &&
    Number.isInteger(offsetPx) &&
    Math.abs(offsetPx as number) <= MAX_OFFSET_PX
  );
}

export function isWindowSpot(value: unknown): value is WindowSpot {
  const { x, y } = Object(value) as Record<string, unknown>;

  return isEdgeOffset(x) && isEdgeOffset(y);
}

/** What a game page sends is web content: only a known window with a valid spot passes. */
export function isWindowSpotSave(value: unknown): value is WindowSpotSave {
  const { name, spot } = Object(value) as Record<string, unknown>;

  return isRememberedWindow(name) && isWindowSpot(spot);
}
