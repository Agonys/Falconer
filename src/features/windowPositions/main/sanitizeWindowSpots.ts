import { REMEMBERED_WINDOWS, type WindowSpots } from '@features/windowPositions/shared';
import { isWindowSpot } from './isWindowSpotSave';

/** The valid spots of the known windows; anything else is left out. */
export function sanitizeWindowSpots(stored: unknown): WindowSpots {
  const record = Object(stored) as Record<string, unknown>;
  const spots: WindowSpots = {};
  for (const name of REMEMBERED_WINDOWS) {
    const spot = record[name];
    if (isWindowSpot(spot)) spots[name] = spot;
  }

  return spots;
}
