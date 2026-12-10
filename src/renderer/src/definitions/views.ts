import BookOpen from '@lucide/svelte/icons/book-open';
import ChartColumn from '@lucide/svelte/icons/chart-column';
import Clock from '@lucide/svelte/icons/clock';
import Crosshair from '@lucide/svelte/icons/crosshair';
import Gamepad2 from '@lucide/svelte/icons/gamepad-2';
import Gem from '@lucide/svelte/icons/gem';
import ListChecks from '@lucide/svelte/icons/list-checks';
import Scale from '@lucide/svelte/icons/scale';
import Shield from '@lucide/svelte/icons/shield';
import Skull from '@lucide/svelte/icons/skull';
import Swords from '@lucide/svelte/icons/swords';
import Users from '@lucide/svelte/icons/users';
import type { CharacterMode } from '@renderer/types/character';
import type { ViewDefinition, ViewGroup } from '@renderer/types/view';

export const GAME_PAGE_VIEW_ID = 'game';

export const FIRST_MINIMAL_SCREEN_ID = 'hunt';

const BOTH_MODES: CharacterMode[] = ['regular', 'minimal'];

/** Stand-in for the feature manifests of docs/features.md: the rail is built from this list. */
export const VIEWS: ViewDefinition[] = [
  { id: 'session', label: 'Session', icon: Clock, group: 'insight', modes: BOTH_MODES },
  { id: 'drops', label: 'Drops', icon: Gem, group: 'insight', modes: BOTH_MODES },
  { id: 'analysis', label: 'Analysis', icon: ChartColumn, group: 'insight', modes: BOTH_MODES },
  {
    id: 'loot-presets',
    label: 'Loot presets',
    icon: ListChecks,
    group: 'insight',
    modes: BOTH_MODES,
  },
  { id: GAME_PAGE_VIEW_ID, label: 'Game', icon: Gamepad2, group: 'game', modes: ['regular'] },
  { id: 'hunt', label: 'Hunt', icon: Swords, group: 'game', modes: ['minimal'] },
  { id: 'prey', label: 'Prey', icon: Crosshair, group: 'game', modes: ['minimal'] },
  { id: 'guild', label: 'Guild', icon: Shield, group: 'game', modes: ['minimal'] },
  { id: 'bestiary', label: 'Bestiary', icon: Skull, group: 'game', modes: ['minimal'] },
  { id: 'cyclopedia', label: 'Cyclopedia', icon: BookOpen, group: 'game', modes: ['minimal'] },
  { id: 'market', label: 'Market', icon: Scale, group: 'game', modes: ['minimal'] },
  { id: 'social', label: 'Social', icon: Users, group: 'game', modes: ['minimal'] },
];

/** Every view in a group, whatever the mode: the rail keeps them all so it never changes size. */
export function getViewsIn(group: ViewGroup): ViewDefinition[] {
  return VIEWS.filter((view) => view.group === group);
}

export function isViewAvailable(view: ViewDefinition, mode: CharacterMode): boolean {
  return view.modes.includes(mode);
}

export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);

  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}

/** The view a character lands on after switching modes: Insight views carry over, game views don't. */
export function getViewAfterModeSwitch(viewId: string, mode: CharacterMode): string {
  const view = getView(viewId);

  if (view.modes.includes(mode)) return viewId;

  return mode === 'regular' ? GAME_PAGE_VIEW_ID : FIRST_MINIMAL_SCREEN_ID;
}
