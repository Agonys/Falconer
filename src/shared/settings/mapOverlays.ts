/**
 * What minimal mode's Map draws on top of the map, chosen in its "Visibility" chooser. One setting
 * for the whole app. A new element is a key here, its default and its label.
 */
export const MAP_OVERLAY_LABELS = {
  skillDock: 'Skill dock',
  dispatchLoot: 'Dispatch loot',
} as const;

export type MapOverlay = keyof typeof MAP_OVERLAY_LABELS;

export type MapOverlaySettings = Record<MapOverlay, boolean>;

export const DEFAULT_MAP_OVERLAYS: MapOverlaySettings = { skillDock: true, dispatchLoot: true };

export const MAP_OVERLAYS = Object.keys(MAP_OVERLAY_LABELS) as MapOverlay[];

export function isMapOverlaySettings(value: unknown): value is MapOverlaySettings {
  if (typeof value !== 'object' || value === null) return false;

  return MAP_OVERLAYS.every((key) => typeof (value as MapOverlaySettings)[key] === 'boolean');
}

/** Each element that is missing or wrong gets its default. */
export function sanitizeMapOverlaySettings(stored: unknown): MapOverlaySettings {
  const record = Object(stored) as Record<string, unknown>;

  return Object.fromEntries(
    MAP_OVERLAYS.map((key) => {
      const value = record[key];

      return [key, typeof value === 'boolean' ? value : DEFAULT_MAP_OVERLAYS[key]];
    }),
  ) as MapOverlaySettings;
}
