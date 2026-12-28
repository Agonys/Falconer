/** Every shortcut that can be rebound, in the order Settings → Keyboard lists them. */
export const SHORTCUTS = [
  { id: 'focus-tile-1', group: 'Tiles', label: 'Focus tile 1' },
  { id: 'focus-tile-2', group: 'Tiles', label: 'Focus tile 2' },
  { id: 'focus-tile-3', group: 'Tiles', label: 'Focus tile 3' },
  { id: 'focus-tile-4', group: 'Tiles', label: 'Focus tile 4' },
  { id: 'next-character', group: 'Tiles', label: 'Next character' },
  { id: 'previous-character', group: 'Tiles', label: 'Previous character' },
  { id: 'full-size-1', group: 'Full size', label: 'Tile 1 full size' },
  { id: 'full-size-2', group: 'Full size', label: 'Tile 2 full size' },
  { id: 'full-size-3', group: 'Full size', label: 'Tile 3 full size' },
  { id: 'full-size-4', group: 'Full size', label: 'Tile 4 full size' },
  { id: 'back-to-layout', group: 'Full size', label: 'Back to the layout' },
  { id: 'back-to-layout-other', group: 'Full size', label: 'Back to the layout, second key' },
  { id: 'reload', group: 'Screens', label: "Reload the selected tile's game page" },
  {
    id: 'hunt-search',
    group: 'Screens',
    label: 'Go to the search field (minimal mode and Insight)',
  },
  { id: 'map-follow', group: 'Screens', label: 'Map follows your character again' },
] as const;

export type ShortcutId = (typeof SHORTCUTS)[number]['id'];
