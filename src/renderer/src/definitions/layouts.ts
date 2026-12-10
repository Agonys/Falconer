import type { LayoutDefinition, LayoutId } from '@renderer/types/layout';

export const LAYOUTS: LayoutDefinition[] = [
  { id: 'single', label: 'One pane', paneCount: 1 },
  { id: 'columns', label: 'Two panes, side by side', paneCount: 2 },
  { id: 'grid', label: 'Four panes', paneCount: 4 },
];

export function getLayout(layoutId: LayoutId): LayoutDefinition {
  const layout = LAYOUTS.find((candidate) => candidate.id === layoutId);

  if (!layout) throw new Error(`Unknown layout ${layoutId}`);

  return layout;
}
