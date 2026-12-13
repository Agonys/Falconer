/** Windows that get our minimize button, by class: the game gives them none on a desktop. */
export const MINIMIZABLE_WINDOWS = [
  'chat-panel',
  'loot-window',
  'party-window',
  'minimap-window',
  'prey-tracker',
  'expedition-tracker',
  'equipment-tracker',
  'imbuement-tracker',
  'bestiary-tracker',
  'boss-route-tracker',
  'twitch-window',
] as const;

export type MinimizableWindow = (typeof MINIMIZABLE_WINDOWS)[number];

export function isMinimizableWindow(value: unknown): value is MinimizableWindow {
  return MINIMIZABLE_WINDOWS.some((name) => name === value);
}

/** The minimized windows in what was stored, ignoring anything else. */
export function parseMinimizedWindows(stored: string | null): Set<MinimizableWindow> {
  if (!stored) return new Set();

  try {
    const value: unknown = JSON.parse(stored);
    return new Set(Array.isArray(value) ? value.filter(isMinimizableWindow) : []);
  } catch {
    return new Set();
  }
}
